# Testowa baza wydajnościowa (`SklepDbPerf`)

Odseparowana instancja SQL Server na porcie **1435** wypełniona kilkudziesięcioma
milionami rekordów o realistycznym rozkładzie. Główna baza `SklepDb` na porcie 1433
pozostaje nietknięta — przełączanie odbywa się profilem uruchomieniowym, nie edycją
plików współdzielonych.

## Wymagania wstępne

| Wymaganie | Uwaga |
|---|---|
| Wolne miejsce na dysku Dockera | ~80 GB dla profilu `large` |
| Pamięć dla WSL2 | `%UserProfile%\.wslconfig` → `memory=12GB` (kontener dostaje limit 8 GB) |
| Zmienna `MSSQL_PERF_SA_PASSWORD` | w pliku `.env` (wzór w `.env.example`) |

Bez podniesionego limitu pamięci WSL2 limit 8 GB dla kontenera nie ma z czego być
spełniony i wyniki pomiarów będą bezwartościowe.

## 1. Postawienie kontenera

```powershell
docker compose -f docker-compose.perf.yml up -d
docker compose -f docker-compose.perf.yml ps
```

Kontener nazywa się `sklep-sqlserver-perf` i trzyma dane w wolumenie
`sklep-kursy_sklep-sqlserver-perf-data`. Zatrzymanie bez utraty danych:
`docker compose -f docker-compose.perf.yml stop`.

## 2. Utworzenie bazy i zastosowanie migracji

```powershell
docker exec sklep-sqlserver-perf /opt/mssql-tools18/bin/sqlcmd `
  -S localhost -U sa -P "LocalPerf123!" -C `
  -Q "IF DB_ID('SklepDbPerf') IS NULL CREATE DATABASE [SklepDbPerf];"

$env:ConnectionStrings__SklepDBContext = "Server=localhost,1435;Database=SklepDbPerf;User Id=sa;Password=LocalPerf123!;Encrypt=True;TrustServerCertificate=True;MultipleActiveResultSets=true"
dotnet ef database update --project Sklep.Data --startup-project Sklep.Intranet
```

Generator **nie** stosuje migracji sam — tylko sprawdza, że tabela
`__EFMigrationsHistory` nie ma zaległości, i przerywa, jeśli ma. To celowe:
migracja na bazie z 35 mln wierszy potrafi trwać godzinami i nie powinna startować
przypadkiem razem z generowaniem danych.

## 3. Wygenerowanie danych

Najpierw **zawsze** profil `smoke` — wykrywa naruszenia kluczy obcych i indeksów
unikalnych w kilkadziesiąt sekund, zamiast po godzinie ładowania:

```powershell
dotnet run --project Sklep.DataGenerator -c Release -- --scale smoke --seed 20260826
```

Dopiero potem pełny zestaw:

```powershell
dotnet run --project Sklep.DataGenerator -c Release -- --scale large --seed 20260826 --backup
```

Generator wymaga pustej bazy (przydziela klucze główne od 1). Ponowne uruchomienie
wymaga odtworzenia bazy:

```powershell
docker exec sklep-sqlserver-perf /opt/mssql-tools18/bin/sqlcmd `
  -S localhost -U sa -P "LocalPerf123!" -C `
  -Q "ALTER DATABASE [SklepDbPerf] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE [SklepDbPerf]; CREATE DATABASE [SklepDbPerf];"
```

### Profile liczebności

| Profil | Skala | Wiersze (ok.) | Czas (ok.) | Zastosowanie |
|---|---|---|---|---|
| `smoke` | 0,04% | 100 tys. | < 1 min | weryfikacja poprawności |
| `medium` | 5% | 1,7 mln | kilka minut | codzienna praca z dużymi danymi |
| `large` | 100% | ~35 mln | ~1 godzina | docelowy test wydajności |
| `xl` | 300% | ~105 mln | kilka godzin | test skrajny (wymaga ~200 GB) |

### Najważniejsze opcje

| Opcja | Znaczenie |
|---|---|
| `--seed <n>` | ziarno losowości; ten sam seed daje ten sam zestaw danych |
| `--batch-size <n>` | rozmiar paczki `SqlBulkCopy` (domyślnie 50 000) |
| `--pre-grow-mb <n>` | docelowy rozmiar pliku danych przed ładowaniem |
| `--skip-index-tuning` | nie wyłączaj i nie odbudowuj indeksów nieklastrowych |
| `--skip-maintenance` | pomiń `UPDATE STATISTICS` i `DBCC CHECKIDENT` |
| `--backup` | zrób kopię `.bak` po zakończeniu (`/var/opt/mssql/backup/SklepDbPerf.bak`) |
| `--force` | pozwól pisać do niepustej bazy (spodziewaj się konfliktów kluczy) |

## 4. Uruchomienie aplikacji na bazie perf

W Visual Studio wybierz profil **Perf** dla `Sklep.Intranet` lub `Sklep.PortalWWW`.
Z wiersza poleceń:

```powershell
dotnet run --project Sklep.Intranet --launch-profile Perf
```

Profil `Perf` ustawia trzy rzeczy:

- `ConnectionStrings__SklepDBContext` na port 1435 (zmienne środowiskowe mają wyższy
  priorytet niż user-secrets, więc konfiguracja głównej bazy zostaje bez zmian),
- `SEED_DEMO_DATA=false` — bez tego `SeedData.Initialize` przy każdym starcie
  wczytałby wszystkie 350 tys. profili studenckich do pamięci i wykonał po kilka
  zapytań na każdą z 60 tys. grup kursowych,
- `BACKGROUND_JOBS=false` — `CourseMeetingsCompletionHostedService` co minutę
  wykonuje `UPDATE` na całej tabeli `CourseMeetings`, co obciążałoby bazę w trakcie
  pomiarów i nadpisywało wygenerowany rozkład statusów.

Konta testowe (login = e-mail z `@`): `perfstudent0000001@perf.local` … `perfstudentNNNNNNN@perf.local`,
`perfcustomerNNNNNNN@perf.local`, `perfworkerNNNNNNN@perf.local`. Hasło dla wszystkich: **`Perf1234`**.
Specjalne: `anna.harmonogram@perf.local` / `Perf1234`.

## 5. Pomiary

```powershell
Get-Content perf/top-queries.sql | docker exec -i sklep-sqlserver-perf `
  /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P "LocalPerf123!" -C -d SklepDbPerf -i /dev/stdin
```

`perf/top-queries.sql` pokazuje:

1. najdroższe zapytania po całkowitym czasie,
2. zapytania z największą liczbą odczytów logicznych (najlepszy wskaźnik brakującego
   indeksu albo braku paginacji),
3. brakujące indeksy proponowane przez optymalizator,
4. rozmiary tabel z podziałem na dane i indeksy,
5. indeksy nieklastrowe, które nigdy nie były czytane, a są aktualizowane przy zapisie,
6. zapytania wykonywane w tej chwili (przydatne, gdy endpoint „wisi").

MiniProfiler jest już włączony w `Development` w `Sklep.Intranet`, więc czasy per
endpoint widać bez dodatkowej konfiguracji.

`perf/maintenance.sql` zawiera ręczne odpowiedniki kroków, które generator wykonuje
automatycznie (tryb `SIMPLE`, pre-grow plików, wyłączanie i odbudowa indeksów,
`DBCC CHECKIDENT`, `UPDATE STATISTICS`, backup i restore).

## Kształt wygenerowanych danych

Masa wierszy trafia w tabele iloczynowe, bo to one decydują o kosztach `JOIN`
i głębokości indeksów w prawdziwej aplikacji. Tabele słownikowe zostają małe —
i to też jest realizm.

| Obszar | Tabela | Wiersze (`large`) |
|---|---|---|
| Ludzie | `AspNetUsers` | 418 000 |
| | `StudentProfiles` | 350 000 |
| | `BuyerProfiles` | 60 000 |
| Katalog | `Courses` | 30 000 |
| | `CourseDeliveries` | 75 000 |
| | `CourseSyllabusSections` | 300 000 |
| Grupy | `CourseGroups` | 60 000 |
| | `CourseGroupMembers` | 3 000 000 |
| | `Enrollments` | 2 500 000 |
| Spotkania | `CourseMeetings` | 2 025 000 |
| | `CourseMeetingAttendances` | 10 125 000 |
| Oceny | `CourseGradeEntries` | 2 000 000 |
| | `CourseFinalGrades` | 1 500 000 |
| | `CourseTaskSubmissions` | 1 200 000 |
| Sprzedaż | `Orders` | 400 000 |
| | `OrderItems` | 800 000 |
| Czesne | `StudentCharges` | 3 600 000 |
| Portal | `PortalNotifications` | 2 000 000 |
| | `PortalAnnouncementReads` | 1 500 000 |
| Dzienniki | `AuditLogs` | 2 000 000 |
| | `SecurityLogs` | 1 000 000 |

### Świadome decyzje projektowe

**Obecności są pełne dla podzbioru spotkań, a nie rzadkie dla wszystkich.**
Iloczyn wszystkich spotkań i wszystkich członków grup dałby ~60 mln wierszy
i ~150 GB. Zamiast tego co dziesiąte spotkanie dostaje **pełną** listę 50 obecności.
Zapytanie „pokaż obecności dla spotkania X" zwraca wtedy realistyczne 50 wierszy
zamiast sztucznie małych 3, a tabela nadal ma 10 mln wierszy i realną głębokość
indeksu. Rozrzedzenie obecności po wszystkich spotkaniach psułoby kształt zapytań,
które faktycznie testujemy.

**Wprowadzony skos.** Dane równomierne sprawiają, że optymalizator wygląda znacznie
lepiej niż na produkcji, dlatego generator celowo psuje równomierność:

- daty zagęszczone w ostatnich 2 latach z ogonem do 10 lat wstecz,
- ~2% kursów „gorących" z wielokrotnie większą liczbą zapisów,
- ~1% studentów z bardzo długą historią zapisów — to oni ujawnią zapytania bez paginacji,
- rozkłady statusów zgodne z czasem (spotkanie w przyszłości nie jest zakończone,
  naliczenie z przyszłości nie jest przeterminowane),
- ~2-3% wierszy z `IsDeleted = true`, żeby globalne filtry soft-delete i indeksy
  filtrowane były testowane realnie,
- zmienne długości tekstów — stałe krótkie napisy zaniżałyby rozmiar strony danych
  i liczbę odczytów I/O.

**`CourseGroupMember.EnrollmentId` zostaje puste.** Indeks unikalny dopuszcza jednego
członka na zapis, a przy 3 mln członków i 2,5 mln zapisów nie da się utrzymać
jednocześnie spójności użytkownika i kursu bez dodatkowego przebiegu po danych.
Członkowie mają `Source = StudentGroup`, co odpowiada importowi z grupy dziekańskiej.

**Klucze główne są przydzielane wzorami, nie odczytami z bazy.** Każdy identyfikator
i każdy klucz obcy da się policzyć z indeksu wiersza (`Support/DataLayout.cs`),
dzięki czemu generator nie trzyma w pamięci żadnych słowników przełożeń — to warunek
konieczny, żeby zapisać 10 mln obecności przy stałym zużyciu RAM.

## Ryzyka i czego się spodziewać

- **Zapytania bez paginacji spowodują `OutOfMemoryException` w API, nie tylko wolne
  odpowiedzi.** To jest oczekiwany wynik testu — warto się nie zdziwić.
- Domyślny `CommandTimeout` to 30 s. Przy tych danych część zapytań będzie się w niego
  nie mieścić i zamaskuje prawdziwe wąskie gardła. Rozważ podniesienie timeoutu
  i `EnableRetryOnFailure` w rejestracji `AddDbContext` tylko dla profilu `Perf`.
- `SqlBulkCopy` domyślnie **nie sprawdza** ograniczeń `CHECK` ani kluczy obcych.
  Indeksy unikalne są sprawdzane zawsze i dlatego generator wyłącza na czas ładowania
  wyłącznie indeksy nieunikalne — to jedyna automatyczna kontrola poprawności
  generowanych danych.

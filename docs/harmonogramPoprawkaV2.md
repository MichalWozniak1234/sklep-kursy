# Harmonogram - poprawki V2: semestr, zakresy siatek i dziedziczenie TimeGrid

Dokument opisuje kolejną zmianę koncepcji po etapie 10 z `docs/harmonogramPoprawka.md`.
Obecne `TimeGrid` nie może być traktowane tylko jako filtr spotkań albo prosty wzorzec dni tygodnia.
Docelowo harmonogram ma działać tak, że główną osią jest wybrany semestr, a siatki czasowe opisują zakresy dat i dozwolone dni obowiązujące w tym semestrze.

To jest plan zmian do wdrożenia, nie opis aktualnego stanu kodu.

## 1. Problem do rozwiązania

Aktualnie filtr po siatce czasowej w harmonogramie głównym działa na spotkaniach przypisanych do `TimeGridId`, ale sama siatka widoku nadal jest tygodniowa.

Przykład problemu:

```text
Semestr: 2026/2027 Zimowy
Filtr siatki: Tylko srody cwiczeniowe
Dozwolone dni siatki: tylko sroda
```

Oczekiwany efekt:

Harmonogram nie powinien pokazywać zwykłego tygodnia od poniedziałku do niedzieli.
Powinien zbudować widok z samych śród ćwiczeniowych w wybranym semestrze.

Czyli główna siatka nie jest już "jednym tygodniem kalendarza".
Główną siatką jest wybrany semestr, a filtr po siatce czasowej wyznacza, które dni semestru mają być kolumnami widoku.

## 2. Nowa definicja głównej siatki harmonogramu

Główny harmonogram zawsze działa w kontekście:

```text
SemesterId
```

Semestr wyznacza pełny zakres dat:

```text
Semester.StartDate - Semester.EndDate
```

Widok siatki powinien umieć prezentować:

- zwykły tydzień kalendarzowy, gdy użytkownik nie wybierze siatki czasowej,
- dni semestru pasujące do wybranej siatki czasowej, gdy filtr `TimeGrid` jest aktywny,
- zakresy dat wynikające z bazowej siatki semestralnej.

Decyzja projektowa:

`weekStart` nie może być jedyną osią głównego widoku. Dla widoku filtrowanego po siatce potrzebny jest zakres i lista kolumn zbudowana z dat semestru.

## 3. Docelowy model siatek czasowych

Obecne `TimeGrid` trzeba rozdzielić pojęciowo na:

1. Siatkę bazową.
2. Siatkę pochodną.
3. Zakresy obowiązywania siatki w semestrze.

### 3.1. Siatka bazowa

Siatka bazowa opisuje większy wzorzec czasu.

Przykład:

```text
SiatkaTydzienWykladowyStacjonarni
```

Taka siatka definiuje:

- nazwę,
- dozwolone dni tygodnia,
- preferowane godziny,
- preferowane i dozwolone formy realizacji,
- grupę odbiorców,
- typ tygodnia,
- priorytet,
- aktywność.

Przykład:

```text
Nazwa: SiatkaTydzienWykladowyStacjonarni
Dozwolone dni: poniedzialek, wtorek, sroda, czwartek, piatek
Preferowane godziny: 08:00-20:00
Formy preferowane: wyklad, projekt, repetytorium
Odbiorcy: Stacjonarnie
```

### 3.2. Zakresy obowiązywania siatki

Sama definicja dni tygodnia nie wystarcza.
Trzeba wskazać, kiedy dana siatka obowiązuje w semestrze.

Przykład dla semestru `2026/2027 Zimowy`:

```text
SiatkaTydzienWykladowyStacjonarni

Zakresy:
01.10.2026 - 11.10.2026
19.10.2026 - 25.10.2026
02.11.2026 - 08.11.2026
...
do końca semestru
```

Uwaga:

Zakres z przykładu użytkownika `19.10.2026 - 25.10.2025` należy traktować jako literówkę.
Poprawny zakres musi mieć koniec po początku, więc powinien być:

```text
19.10.2026 - 25.10.2026
```

### 3.3. Siatka pochodna

Siatka pochodna dziedziczy z siatki bazowej, ale zawęża jej zakres.

Przykład:

```text
SiatkaTydzienWykladowyStacjonarniA
```

Dziedziczy z:

```text
SiatkaTydzienWykladowyStacjonarni
```

i może zawęzić zakres do:

```text
01.10.2026 - 11.10.2026
```

Inny przykład:

```text
Tylko czwartki wykladowe
```

Dziedziczy z:

```text
SiatkaTydzienWykladowyStacjonarni
```

i zawęża dozwolone dni do:

```text
czwartek
```

Efekt:

Po wybraniu filtra `Tylko czwartki wykladowe` harmonogram pokazuje tylko czwartki z zakresów obowiązywania siatki bazowej.

## 4. Proponowane zmiany w modelu danych

Obecne `TimeGrid` powinno zostać rozszerzone albo zastąpione strukturą z relacjami.
Najbezpieczniejszy wariant to ewolucja obecnej encji, bez kasowania aktualnych danych.

### 4.1. TimeGrid

Dodać pola:

```text
ParentTimeGridId nullable
ScopeType
Description nullable
```

Znaczenie:

- `ParentTimeGridId` - wskazuje siatkę bazową, z której dziedziczy siatka pochodna.
- `ScopeType` - rozróżnia typ siatki, np. `Base`, `Derived`, `DayFilter`.
- `Description` - opis biznesowy dla administratora.

Relacja:

```text
TimeGrid.ParentTimeGridId -> TimeGrid.Id
```

Reguły:

- siatka bazowa ma `ParentTimeGridId = null`,
- siatka pochodna ma `ParentTimeGridId` ustawiony,
- dziedziczenie nie może tworzyć cyklu,
- soft delete siatki bazowej powinien być zablokowany, jeżeli istnieją aktywne siatki pochodne.

### 4.2. TimeGridSemesterRange

Dodać nową encję:

```text
TimeGridSemesterRange
```

Pola:

```text
Id
TimeGridId
SemesterId
StartDate
EndDate
Name nullable
Priority
IsActive
Audyt i soft delete
```

Znaczenie:

Zakres mówi, kiedy dana siatka obowiązuje w konkretnym semestrze.

Przykład:

```text
TimeGridId: SiatkaTydzienWykladowyStacjonarni
SemesterId: 2026/2027 Zimowy
StartDate: 2026-10-01
EndDate: 2026-10-11
```

Reguły:

- zakres musi należeć do jednego semestru,
- `EndDate >= StartDate`,
- zakres powinien mieścić się w granicach semestru,
- zakresy jednej siatki mogą być rozłączne,
- nakładanie zakresów dla tej samej siatki powinno być co najmniej ostrzeżeniem, a docelowo blokadą.

### 4.3. Efektywne dni siatki

Dla siatki pochodnej trzeba umieć wyliczyć efektywną definicję:

```text
EffectiveAllowedDays
EffectivePreferredStartTime
EffectivePreferredEndTime
EffectivePreferredCourseDeliveryForms
EffectiveAllowedCourseDeliveryForms
EffectiveAudienceGroup
EffectiveRanges
```

Zasada:

Siatka pochodna dziedziczy wartości z rodzica, ale może zawęzić:

- dni,
- zakresy dat,
- formy realizacji,
- godziny.

Na pierwszym etapie dziedziczenie powinno być proste:

- jeżeli pole pochodne jest puste, użyj wartości rodzica,
- jeżeli pole pochodne jest uzupełnione, użyj wartości pochodnej,
- dla dni tygodnia preferowane jest przecięcie dni rodzica i dziecka.

Przykład:

```text
Rodzic: poniedzialek, wtorek, sroda, czwartek, piatek
Dziecko: czwartek
Efekt: czwartek
```

## 5. Zachowanie głównego widoku harmonogramu

### 5.1. Bez filtra TimeGrid

Gdy użytkownik nie wybierze siatki czasowej:

- widok działa jak obecnie,
- pokazuje tydzień kalendarzowy,
- nawigacja poprzedni/następny tydzień zostaje.

### 5.2. Z filtrem TimeGrid

Gdy użytkownik wybierze jedną siatkę czasową:

1. Backend albo frontend pobiera efektywne daty siatki w wybranym semestrze.
2. Widok buduje kolumny tylko z dat pasujących do:

```text
Semester range
TimeGridSemesterRange
AllowedDays
```

3. Spotkania są pobierane dla całego zakresu dat widocznych w tej siatce.
4. Kolumny reprezentują konkretne daty, a nie stałe dni tygodnia jednego tygodnia.

Przykład:

```text
Semestr: 2026/2027 Zimowy
Siatka: Tylko srody cwiczeniowe
AllowedDays: sroda
Zakresy bazowe: cały zestaw tygodni ćwiczeniowych w semestrze
```

Widok:

```text
07.10.2026 sr
21.10.2026 sr
04.11.2026 sr
18.11.2026 sr
...
```

Nie pokazujemy poniedziałku, wtorku, czwartku, piątku, soboty ani niedzieli.

### 5.3. Wiele siatek naraz

Na pierwszym etapie V2 należy ograniczyć widok siatkowy do jednej wybranej siatki czasowej.

Powód:

Kilka siatek może mieć różne zakresy, różne dni i różne godziny.
Łączenie ich w jednej osi kolumn może być nieczytelne.

Decyzja:

- filtr `TimeGrid` w widoku listy może nadal obsługiwać wiele wartości,
- filtr `TimeGrid` w widoku siatki semestralnej powinien wymagać jednej wartości,
- jeżeli wybrano wiele siatek, UI powinno przełączyć się na listę albo pokazać komunikat o wyborze jednej siatki.

## 6. Zmiany w API

### 6.1. Endpoint do efektywnego kalendarza siatki

Dodać endpoint:

```text
GET /api/timegrids/{timeGridId}/semesters/{semesterId}/calendar
```

Zwraca:

```text
timeGridId
timeGridName
semesterId
semesterName
columns[]
effectiveRules
```

Przykład `columns[]`:

```text
[
  {
    "date": "2026-10-07",
    "dayOfWeek": 3,
    "label": "sr 07.10",
    "rangeId": 10,
    "rangeName": "Tydzien cwiczeniowy 1"
  }
]
```

### 6.2. Pobieranie spotkań po zakresie dat

Obecne pobieranie tygodnia:

```text
GET /api/schedule/weeks
```

jest za wąskie dla siatki semestralnej.

Dodać endpoint albo rozszerzyć istniejący mechanizm:

```text
GET /api/schedule/range
```

Parametry:

```text
semesterId
dateFrom
dateTo
timeGridId nullable
courseIds[]
courseGroupIds[]
lecturerIds[]
roomIds[]
statuses[]
```

Wariant alternatywny:

`GET /api/schedule/weeks` zostaje dla klasycznego tygodnia, a nowy endpoint obsługuje widok siatki semestralnej.

## 7. Zmiany w frontendzie

### 7.1. Nowy model kolumn siatki

`ScheduleGridView` nie powinien zakładać na stałe siedmiu dni tygodnia.

Wprowadzić model:

```text
ScheduleGridColumn
```

Pola:

```text
key
date
label
rangeName nullable
dayOfWeek
```

Dla klasycznego tygodnia kolumny nadal będą:

```text
poniedzialek - niedziela
```

Dla filtra TimeGrid kolumny będą konkretnymi datami pasującymi do siatki.

### 7.2. Tryby zakresu widoku

Dodać pojęcie:

```text
ScheduleGridRangeMode
```

Wartości:

```text
Week
TimeGridSemester
```

`Week`:

- działa jak obecnie,
- używa `weekStart`.

`TimeGridSemester`:

- używa `semesterId`,
- używa jednej wybranej siatki,
- pobiera kolumny z endpointu kalendarza siatki,
- pokazuje spotkania z całego efektywnego zakresu.

### 7.3. Nawigacja widoku

Dla klasycznego tygodnia zostają przyciski:

```text
Poprzedni tydzien
Biezacy tydzien
Nastepny tydzien
```

Dla widoku siatki semestralnej przyciski tygodniowe nie mają sensu.
Zamiast nich należy pokazać:

```text
Zakres siatki: Semestr 2026/2027 Zimowy
Kolumny: 12 dni
```

Opcjonalnie później można dodać stronicowanie kolumn:

```text
Poprzednie dni
Następne dni
```

## 8. Zmiany w generatorze

Generator powinien korzystać z efektywnego kalendarza siatek.

Docelowy przepływ:

1. Generator rozpoznaje formę realizacji kursu.
2. Dobiera pasującą aktywną siatkę bazową albo pochodną.
3. Pobiera efektywne daty siatki dla semestru.
4. Szuka slotów tylko w tych datach i godzinach.
5. Zapisuje `TimeGridId` przy wygenerowanym spotkaniu.

Przykład:

```text
Forma: cwiczenia
Tryb: Stacjonarnie
Pasująca siatka: Tylko srody cwiczeniowe
Daty: wszystkie środy ćwiczeniowe w semestrze
```

Generator nie powinien planować ćwiczeń poza tymi datami, chyba że nie ma pasującej siatki i używa jawnie opisanego fallbacku.

## 9. Walidacja

Dodać walidację zgodności spotkania z siatką.

### 9.1. Konflikty blokujące

Blokować:

- `TimeGridId` wskazuje nieaktywną albo usuniętą siatkę,
- spotkanie przypisane do siatki jest poza zakresem semestru,
- spotkanie przypisane do siatki nie mieści się w żadnym aktywnym zakresie `TimeGridSemesterRange`,
- siatka pochodna wskazuje nieaktywną albo usuniętą siatkę bazową,
- dziedziczenie siatek tworzy cykl.

### 9.2. Ostrzeżenia

Na pierwszym etapie można ostrzegać, a nie blokować:

- spotkanie jest w dniu niezgodnym z `AllowedDays`,
- spotkanie jest poza preferowanymi godzinami,
- forma realizacji nie należy do preferowanych form, ale mieści się w dozwolonych formach.

Docelowo część tych ostrzeżeń może stać się konfliktem blokującym, jeżeli biznes tak zdecyduje.

## 10. Etapy wdrażania

### Etap 1: doprecyzowanie modelu domenowego

Cel:

Ustalić, że semestr jest główną osią harmonogramu, a `TimeGrid` jest wzorcem obowiązującym w zakresach semestru.

Zakres:

1. Dodać dokumentację decyzji.
2. Ustalić nazwy typów siatek:

```text
Base
Derived
DayFilter
```

3. Ustalić reguły dziedziczenia.
4. Ustalić, że widok siatki po aktywnym filtrze TimeGrid może mieć kolumny inne niż dni jednego tygodnia.

Efekt:

Zespół nie traktuje już TimeGrid jako zwykłego słownika do filtrowania spotkań.

### Etap 2: migracje bazy danych

Cel:

Dodać strukturę zakresów i dziedziczenia.

Zakres:

1. Rozszerzyć `TimeGrids` o:

```text
ParentTimeGridId
ScopeType
Description
```

2. Dodać tabelę:

```text
TimeGridSemesterRanges
```

3. Dodać indeksy:

```text
IX_TimeGrids_ParentTimeGridId
IX_TimeGridSemesterRanges_TimeGridId_SemesterId
IX_TimeGridSemesterRanges_SemesterId_StartDate_EndDate
```

4. Dodać soft delete query filter dla nowej encji.
5. Dodać seed przykładowych zakresów dla `Semestr 2026/2027 Zimowy`, jeżeli taki semestr istnieje w danych testowych.

Efekt:

Baza potrafi zapisać, w jakich zakresach semestru obowiązuje dana siatka.

### Etap 3: backend TimeGrid - zakresy i dziedziczenie

Cel:

Udostępnić API do zarządzania relacjami siatek.

Zakres:

1. Rozszerzyć DTO i requesty `TimeGrid`.
2. Dodać DTO i requesty `TimeGridSemesterRange`.
3. Dodać repozytorium/serwis dla zakresów.
4. Dodać walidację:

- brak cyklu dziedziczenia,
- rodzic musi istnieć i być aktywny,
- zakres musi mieścić się w semestrze,
- `EndDate >= StartDate`.

5. Zablokować usunięcie siatki bazowej używanej przez aktywne siatki pochodne albo aktywne zakresy.

Efekt:

Backend rozumie siatki bazowe, pochodne i zakresy semestralne.

### Etap 4: endpoint efektywnego kalendarza siatki

Cel:

Dać frontendowi gotową listę kolumn do wyświetlenia.

Zakres:

1. Dodać endpoint:

```text
GET /api/timegrids/{timeGridId}/semesters/{semesterId}/calendar
```

2. Wyliczyć efektywne reguły siatki.
3. Zebrać aktywne zakresy dla semestru.
4. Rozwinąć zakresy do konkretnych dat.
5. Przefiltrować daty po `AllowedDays`.
6. Posortować daty rosnąco.

Efekt:

Frontend nie musi samodzielnie implementować logiki dziedziczenia i zakresów.

### Etap 5: pobieranie spotkań po zakresie

Cel:

Obsłużyć harmonogram, który obejmuje wybrane dni z całego semestru, a nie tylko tydzień.

Zakres:

1. Dodać endpoint `GET /api/schedule/range` albo rozszerzyć repozytorium harmonogramu.
2. Parametryzować zapytanie przez `dateFrom` i `dateTo`.
3. Dla `timeGridId` filtrować spotkania:

- po przypisanym `TimeGridId`,
- oraz opcjonalnie po datach z efektywnego kalendarza.

4. Zachować istniejące filtry sali, prowadzącego, grupy kursu i statusu.

Efekt:

Backend może zwrócić spotkania dla wszystkich śród ćwiczeniowych w semestrze.

### Etap 6: frontend - elastyczne kolumny `ScheduleGridView`

Cel:

Przestać zakładać, że siatka zawsze ma siedem kolumn jednego tygodnia.

Zakres:

1. Wprowadzić `ScheduleGridColumn`.
2. Przerobić `ScheduleGridView`, żeby renderował kolumny przekazane z hooka.
3. Dla trybu tygodniowego generować klasyczne siedem kolumn.
4. Dla trybu TimeGrid generować kolumny z endpointu kalendarza siatki.
5. Dopasować pozycjonowanie kafelków do daty kolumny.

Efekt:

Ten sam komponent pokazuje zwykły tydzień albo same dni pasujące do siatki.

### Etap 7: frontend - zachowanie filtra TimeGrid

Cel:

Po wybraniu siatki czasowej zmienić strukturę widoku, a nie tylko listę spotkań.

Zakres:

1. W trybie `Siatka`, jeżeli wybrano dokładnie jedną siatkę:

- przełączyć zakres na `TimeGridSemester`,
- pobrać kalendarz siatki,
- pobrać spotkania dla zakresu,
- pokazać tylko kolumny pasujące do siatki.

2. Jeżeli nie wybrano siatki:

- działa zwykły widok tygodniowy.

3. Jeżeli wybrano wiele siatek:

- pokazać komunikat o konieczności wyboru jednej siatki dla widoku siatkowego,
- albo automatycznie przełączyć na tryb `Lista`.

Efekt:

Wybranie `Tylko srody cwiczeniowe` pokazuje siatkę samych śród ćwiczeniowych w semestrze.

### Etap 8: UI zarządzania zakresami siatek

Cel:

Administrator może ustawić, kiedy siatka obowiązuje w semestrze.

Zakres:

1. W trybie `Siatki czasowe` dodać sekcję `Zakresy w semestrach`.
2. Administrator wybiera semestr.
3. Dodaje zakres:

```text
StartDate
EndDate
Nazwa opcjonalna
Priorytet
Aktywna
```

4. Pokazać listę zakresów dla siatki.
5. Dodać usuwanie i edycję zakresu.

Efekt:

Można skonfigurować np. tygodnie wykładowe i ćwiczeniowe w semestrze zimowym 2026/2027.

### Etap 9: generator oparty o efektywne siatki

Cel:

Generator ma planować w datach wynikających z siatek.

Zakres:

1. Dobrać siatkę po:

- trybie realizacji,
- formie realizacji,
- typie tygodnia,
- grupie odbiorców,
- priorytecie.

2. Pobrać efektywny kalendarz siatki.
3. Szukać slotów tylko w datach z kalendarza.
4. Zapisywać `TimeGridId` w propozycjach generatora.
5. Dodać konflikty, gdy brak pasującej siatki albo brak dat.

Efekt:

Generator przestaje zgadywać tygodnie wykładowe i ćwiczeniowe wyłącznie po regułach w kodzie.

### Etap 10: walidacja zgodności spotkania z siatką

Cel:

Zabezpieczyć ręczne zmiany i drag and drop.

Zakres:

1. Walidować `TimeGridId`.
2. Walidować zakres dat spotkania względem efektywnych zakresów siatki.
3. Walidować dzień tygodnia względem efektywnego `AllowedDays`.
4. Walidować godziny względem preferowanego okna.
5. Pokazywać konflikty i ostrzeżenia w istniejącym `ScheduleConflictPanel`.

Efekt:

Użytkownik może ręcznie zmieniać plan, ale system informuje, kiedy wychodzi poza reguły siatki.

### Etap 11: migracja istniejących danych i zgodność wsteczna

Cel:

Nie zepsuć istniejących spotkań i siatek.

Zakres:

1. Istniejące `TimeGrid` zostają aktywne.
2. Dla istniejących siatek utworzyć domyślny `ScopeType`.
3. `ParentTimeGridId` zostawić `null`.
4. Dla spotkań z `TimeGridId = null` nie wymuszać zgodności z siatką.
5. Stary endpoint tygodniowy zostawić dla klasycznego widoku.

Efekt:

Nowy model można wdrożyć etapami bez jednorazowego przepisywania całego harmonogramu.

### Etap 12: testy ręczne na przykładzie semestru 2026/2027 Zimowy

Cel:

Potwierdzić zachowanie na konkretnym scenariuszu biznesowym.

Scenariusze:

1. Utworzyć `SiatkaTydzienWykladowyStacjonarni`.
2. Dodać zakresy:

```text
01.10.2026 - 11.10.2026
19.10.2026 - 25.10.2026
02.11.2026 - 08.11.2026
```

3. Utworzyć `Tylko czwartki wykladowe` jako siatkę pochodną.
4. Ustawić jej dni na `czwartek`.
5. Wybrać filtr `Tylko czwartki wykladowe` w harmonogramie głównym.
6. Sprawdzić, że widok pokazuje tylko czwartki z zakresów siatki bazowej.
7. Utworzyć `Tylko srody cwiczeniowe`.
8. Wybrać filtr `Tylko srody cwiczeniowe`.
9. Sprawdzić, że widok pokazuje tylko środy ćwiczeniowe w semestrze.
10. Uruchomić generator i sprawdzić, że przypisuje `TimeGridId`.

Efekt:

Wdrożenie jest potwierdzone na przykładzie zgodnym z oczekiwaniem użytkownika.

## 11. Najważniejsze decyzje V2

1. Główną siatką harmonogramu jest wybrany semestr.
2. Tydzień kalendarzowy jest tylko jednym z trybów prezentacji.
3. TimeGrid musi mieć zakresy obowiązywania w semestrach.
4. TimeGrid może dziedziczyć po innej siatce.
5. Filtr TimeGrid w trybie siatki zmienia strukturę kolumn widoku.
6. `Tylko srody cwiczeniowe` oznacza kolumny z samych śród pasujących do tej siatki, a nie zwykły tydzień z odfiltrowanymi spotkaniami.
7. Generator docelowo ma korzystać z efektywnego kalendarza siatek.

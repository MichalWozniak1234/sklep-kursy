# Harmonogram - poprawki po uwagach projektowych

Dokument opisuje docelowe poprawki do modułu harmonogramu po uwagach od szefa projektu.
To nie jest opis obecnego stanu kodu, tylko zakres zmian do zaprojektowania i wdrożenia.

## 1. Główna zmiana koncepcji

Moduł harmonogramu ma zostać przerobiony na jeden główny page:

```text
Harmonogram
```

Na tym page użytkownik ma wybierać tryb pracy, zamiast przechodzić między osobnymi stronami:

- harmonogram główny,
- harmonogram kursów,
- lista spotkań,
- docelowo siatki czasowe.

Obecne osobne wejścia typu:

```text
schedule-main
schedule-courses
```

powinny zostać zastąpione jednym widokiem harmonogramu z przełączanymi trybami.

## 2. Tryby na stronie Harmonogram

Na stronie `Harmonogram` powinien być przełącznik trybu widoku.

Minimalne tryby:

- `Siatka` - domyślny tryb harmonogramu głównego,
- `Lista` - widok listowy spotkań,
- `Kursy` - widok harmonogramu kursu,
- `Siatki czasowe` - docelowo osobna zakładka/tryb do definiowania wzorców czasu.

Decyzja projektowa:

Tryby najlepiej zrobić jako zakładki albo segmentowany przełącznik w górnej części strony.
Nie powinny to być osobne strony z osobnym routingiem, bo użytkownik ma pracować w jednym kontekście harmonogramu.

## 3. Domyślny tryb - siatka harmonogramu głównego

Domyślnym widokiem po wejściu w `Harmonogram` ma być siatka harmonogramu głównego.

Siatka powinna prezentować spotkania w układzie czasowym, a nie jako zwykłą tabelę.

Wymagania:

- po lewej stronie mają być bloki godzinowe,
- godziny mają być pokazane co 1 godzinę,
- zakres godzin: od `01:00` do `23:00`,
- spotkania mają być widoczne jako kafelki na siatce,
- kafelki powinny zajmować wysokość zgodną z czasem trwania spotkania,
- spotkania powinny układać się względem czasu rozpoczęcia i zakończenia.

Decyzja projektowa:

Siatkę warto oprzeć o minuty dnia, a nie o ręcznie ustawiane pozycje.
Przykład:

```text
top = liczba minut od 01:00
height = czas trwania spotkania w minutach
```

Dzięki temu spotkania 90, 135 albo 180 minut będą poprawnie widoczne na osi czasu.

## 4. Dynamiczne przestawianie kafelków

W trybie siatki użytkownik ma móc przestawiać kafelki spotkań.

Wymagania:

- kafelek spotkania można przeciągnąć w inne wolne miejsce,
- można przeciągać spotkania w "dziury" w harmonogramie,
- po przesunięciu zmienia się termin spotkania,
- zmiana powinna być lokalna do momentu kliknięcia `Zapisz`,
- walidacja konfliktów powinna działać tak jak przy ręcznej edycji spotkania.

Przykład:

Użytkownik przeciąga spotkanie z:

```text
08:00-10:15
```

na:

```text
11:00-13:15
```

System powinien zaktualizować `StartAt` i `EndAt`, ale zapisać zmianę do bazy dopiero po kliknięciu `Zapisz`.

Decyzja projektowa:

Przestawianie kafelków powinno działać na tym samym mechanizmie `draftRows`, który już obsługuje lokalne zmiany przed zapisem.
Nie należy zapisywać przesunięcia od razu do bazy.

## 5. Filtrowanie harmonogramu głównego

Tryb siatki harmonogramu głównego ma mieć filtry.

Filtry wymagane:

- sala,
- prowadzący,
- grupa kursu.

Filtry mają działać łącznie, czyli narzucać się na siebie.

Przykład:

Jeżeli użytkownik wybierze:

```text
sala = Sala 101
prowadzący = Jan Kowalski
grupa kursu = Java weekendowa
```

to harmonogram pokazuje tylko spotkania spełniające wszystkie te warunki.

Decyzja projektowa:

Filtrowanie powinno być wykonane w jednym miejscu jako wspólny model filtrów, a nie osobno dla każdego widoku.
Docelowo ten sam model filtrów może obsługiwać tryb siatki i tryb listy.

## 6. Kolory i rozróżnianie spotkań

Na siatce spotkania powinny być czytelnie rozróżnione kolorami.

Możliwe warianty kolorowania:

- kolor po sali,
- kolor po prowadzącym,
- kolor po grupie kursu,
- kolor po statusie spotkania,
- kolor po formie realizacji.

Decyzja projektowa:

Najbezpieczniej zacząć od koloru po statusie i dodatkowego oznaczenia formy realizacji.
Kolor po sali/prowadzącym/grupie powinien być opcją konfiguracji widoku, bo różni użytkownicy mogą potrzebować innego kontekstu.

## 7. Tryb listy

Obecny widok listowy jest wstępnie poprawny, ale ma być trybem na stronie `Harmonogram`, a nie osobną stroną.

Wymagania:

- użytkownik przełącza się z siatki na listę bez wychodzenia z modułu,
- lista korzysta z tego samego semestru i filtrów,
- lista powinna być sortowana po dacie,
- lista powinna mieć stronicowanie,
- lista ma służyć do szybkiego przeglądania i edycji spotkań.

Decyzja projektowa:

Tryb listy powinien być traktowany jako alternatywna prezentacja tych samych danych, które widać na siatce.
Nie powinien mieć osobnego stanu semestru ani osobnego źródła prawdy.

## 8. Harmonogram kursu jako tryb

Harmonogram kursu również powinien być trybem w ramach strony `Harmonogram`.

Wymagania:

- użytkownik wybiera tryb `Kursy`,
- wybiera kurs z listy,
- widzi spotkania kursu,
- może generować spotkania kursu,
- może dodawać pojedyncze spotkania przez generator,
- może zapisywać zmiany dopiero po kliknięciu `Zapisz`.

Decyzja projektowa:

Obecna logika lokalnego planu kursu i generatora może zostać wykorzystana.
Trzeba tylko przenieść ją pod jeden wspólny page i uporządkować jako tryb, a nie osobną stronę.

## 9. Siatki czasowe

Docelowo ma powstać osobna zakładka/tryb:

```text
Siatki czasowe
```

Siatka czasowa oznacza nazwany wzorzec planowania.

Przykład:

```text
tydzieńWykładowyAdlaZaocznych
```

Siatka czasowa może definiować:

- typ tygodnia,
- dozwolone dni,
- preferowane godziny,
- rodzaj zajęć pasujących do siatki,
- grupę odbiorców, np. zaoczni,
- priorytet użycia przez generator.

Przykładowe siatki:

- `Tydzień wykładowy A dla zaocznych`,
- `Tydzień ćwiczeniowy A dla zaocznych`,
- `Tydzień wykładowy B dla stacjonarnych`,
- `Tydzień laboratoryjny`.

Decyzja projektowa:

Siatki czasowe warto traktować jako słownik biznesowy, a nie tylko frontendowy filtr.
Docelowo generator powinien korzystać z tych siatek zamiast mieć część reguł wpisanych na sztywno w kodzie.

## 10. Filtrowanie po siatkach czasowych

W harmonogramie głównym użytkownik ma móc filtrować spotkania po siatkach czasowych.

Wymagania:

- użytkownik wybiera jedną albo więcej siatek czasowych,
- harmonogram pokazuje spotkania przypisane do tych siatek,
- filtr siatek czasowych łączy się z innymi filtrami, np. salą i prowadzącym.

Przykład:

```text
siatka = Tydzień wykładowy A dla zaocznych
prowadzący = Jan Kowalski
```

System pokazuje tylko spotkania z tej siatki prowadzone przez wybranego prowadzącego.

## 11. Zapis zmian

Wszystkie zmiany wykonywane na harmonogramie powinny być lokalne do momentu kliknięcia `Zapisz`.

Dotyczy to:

- przesuwania kafelków,
- dodawania spotkań,
- zmiany sali,
- zmiany prowadzącego,
- zmiany formy realizacji,
- zmiany terminu,
- odwoływania spotkania,
- przekładania spotkania.

Decyzja projektowa:

Należy utrzymać jeden mechanizm roboczy:

```text
draftRows
```

Zmiany w UI modyfikują `draftRows`, a baza jest aktualizowana dopiero przez obecny mechanizm zapisu batchowego.

## 12. Przyjęte decyzje projektowe

Poniższe ustalenia traktujemy jako obowiązujący kierunek wdrożenia.
Nie są to już pytania do rozstrzygnięcia.

### Decyzja 1: tryb `Kursy` nie korzysta w pełni z filtrów harmonogramu głównego

Tryb `Kursy` korzysta z:

- semestru,
- wyszukiwarki kursu,
- wyboru konkretnego kursu,
- filtrów form realizacji wewnątrz kursu.

Filtry typu:

- sala,
- prowadzący,
- grupa kursu,
- siatka czasowa,

są głównie dla trybu `Siatka` i trybu `Lista`.

### Decyzja 2: kafelki mają być przeciągane pionowo i między kolumnami

Kafelki spotkań w trybie `Siatka` mają być możliwe do przeciągania:

- pionowo po godzinach,
- poziomo między dniami,
- docelowo także między kolumnami reprezentującymi salę, prowadzącego albo grupę.

Na pierwszym etapie wystarczy:

```text
kolumny = dni tygodnia
wiersze = godziny
```

czyli przeciąganie między dniami i godzinami.

### Decyzja 3: pierwsza wersja siatki głównej ma kolumny dni tygodnia

Pierwszy docelowy układ siatki:

```text
kolumny = dni tygodnia
wiersze = godziny 01:00-23:00
```

Po wdrożeniu bazowego układu można dodać przełącznik grupowania:

```text
Grupuj po: dzień / sala / prowadzący / grupa kursu
```

Nie należy zaczynać od wszystkich sposobów grupowania naraz, bo utrudni to wdrożenie drag and drop.

### Decyzja 4: siatki czasowe mają filtrować i docelowo sterować generatorem

Siatki czasowe nie mają być tylko elementem UI.

Docelowo powinny:

- filtrować spotkania w harmonogramie głównym,
- opisywać biznesowe wzorce czasu,
- sterować generatorem,
- pomagać rozróżniać tygodnie wykładowe i ćwiczeniowe.

Przykład:

```text
Tydzień wykładowy A dla zaocznych -> wykłady, projekty, repetytoria
Tydzień ćwiczeniowy A dla zaocznych -> ćwiczenia, laboratoria, warsztaty
```

### Decyzja 5: spotkanie powinno mieć powiązanie z siatką czasową

Docelowo `CourseMeeting` powinno dostać powiązanie z siatką czasową, np.:

```text
TimeGridId
```

Dzięki temu:

- filtrowanie po siatce będzie jednoznaczne,
- generator będzie wiedział, do jakiego wzorca przypisał spotkanie,
- UI nie będzie musiał zgadywać siatki po samej dacie.

### Decyzja 6: wyjście poza reguły siatki jest walidowane, ale nie zapisywane automatycznie

Przeciągnięcie kafelka poza preferowaną siatkę nie może automatycznie zapisywać zmian.

Zmiana trafia do lokalnego planu, a system pokazuje walidację:

- kolizje sali/prowadzącego/studentów - blokada,
- weekend dla stacjonarnych - blokada,
- niedozwolony termin online - blokada,
- wyjście poza preferowaną siatkę czasową - ostrzeżenie na pierwszym etapie.

## 13. Etapy wdrożenia do aplikacji

Wdrożenie powinno być robione etapami, żeby nie rozbić obecnie działającego harmonogramu i generatora.

### Etap 1: uporządkowanie jednego page `Harmonogram` ✅

Cel:

Zastąpić osobne wejścia `schedule-main` i `schedule-courses` jednym ekranem `Harmonogram`.

Status:

Wdrożone. Strona `SchedulePage` ma cztery tryby (`grid`, `list`, `courses`, `time-grids`) i jeden kontekst semestru. Stare hashe `#schedule-main` / `#schedule-courses` zostały wycięte z `App.tsx` i `SchedulePage`.

Poprawki dorobione przy okazji Etapu 2 w `ScheduleMeetingModal`:

- Zlikwidowane synchroniczne `setState` w `useEffect` zgłaszane przez `react-hooks/set-state-in-effect` (React 19): reset stanu kursu i pickera sali przeniesiony do wzorca "adjust state during render".
- Stan `isLoadingRoomMeetings` jest teraz pochodną z porównania `desiredLoadKey` i `loadedForKey`, dzięki czemu rozpoczęcie żądania nie wymaga `setState` w body efektu.
- `displayRoomLoadError` i `effectiveWeekMeetings` są wyprowadzane z propsów i klucza żądania - przy nieprawidłowym semestrze stara lista spotkań nie wycieka do UI.
- Uzupełnione zależności `useEffect` (eliminacja warninga `react-hooks/exhaustive-deps` dla `row`).

Zakres:

1. Zostawić jeden główny route/moduł `schedule`.
2. Usunąć traktowanie `schedule-main` i `schedule-courses` jako osobnych stron docelowych.
3. Wewnątrz `SchedulePage` wprowadzić tryby:

```text
grid
list
courses
time-grids
```

4. Semestr ma być wspólnym kontekstem dla wszystkich trybów.
5. Wybrany tryb można trzymać lokalnie w stanie strony albo w hash/query, ale nie jako osobną stronę aplikacji.

Efekt końcowy:

Użytkownik wchodzi w `Harmonogram` i widzi domyślnie tryb `Siatka`.

### Etap 2: wspólny stan harmonogramu ✅

Cel:

Ujednolicić dane, filtry i lokalne zmiany.

Status:

Wdrożone. `useSchedulePage` posiada teraz jeden `mode`, jeden `draftRows`, wspólne filtry dla trybu `Siatka` i `Lista`, oraz pochodne `hasPendingChanges`, `filteredCourseMeetingRows`, `missingDeliveryHours`. Pomocnicze `ScheduleViewPhase` i `phase` zostały usunięte. Tylko `handleSave` i `handlePreview` rozmawiają z API zapisu/walidacji; pozostałe akcje mutują wyłącznie stan lokalny.

Zakres:

1. Utrzymać jeden mechanizm lokalnych zmian:

```text
draftRows
```

2. Wspólne dane dla trybów `Siatka` i `Lista`:

- semestr,
- tydzień,
- spotkania,
- filtry,
- walidacja,
- tryb edycji.

3. Tryb `Kursy` może mieć dodatkowy stan wybranego kursu, ale nadal korzysta z tego samego mechanizmu zapisu batchowego.
4. Nie wolno zapisywać zmian do bazy po pojedynczej akcji UI.

Efekt końcowy:

Zmiana w siatce, liście albo kursie jest lokalna do kliknięcia `Zapisz`.

### Etap 3: tryby `Siatka`, `Lista`, `Kursy` ✅

Cel:

Przenieść obecne widoki do jednego page jako tryby.

Status:

Wdrożone. Tryb `Siatka` jest domyślny (`useState<ScheduleMode>("grid")` w `useSchedulePage`). Tryb `Kursy` korzysta z istniejącej logiki harmonogramu kursu. Przełączanie trybów nie resetuje semestru ani `selectedCourseId`; przejście z trybu głównego do `Kursy`/`Siatki czasowe` pyta o porzucenie niezapisanych zmian poprzez `confirmDiscardChangesIfNeeded`. Tryb `Lista` ma własny komponent `ScheduleListView` z sortowaniem po dacie/kursie/sali/prowadzącym/statusie (domyślnie data ASC, klikalne nagłówki przez `useSortableList`) i frontendową paginacją z `pageSize = 50` (`Pagination` ukrywa się dopóki spotkań jest mniej niż strona).

Decyzje:

- Zakres trybu Lista jest tygodniowy - to ten sam zbiór `mainRowsForDisplay`, który widzi Siatka.
- Paginacja jest frontendowa; reset strony wykonujemy wzorcem "adjust state during render" (`effectivePage = min(max(page, 1), totalPages)`), bez `setState` w `useEffect`.
- Lista pokazuje kolumny: `Data`, `Godziny`, `Kurs`, `Forma`, `Sala`, `Prowadzący`, `Status`, oraz `Akcje` w trybie edycji. Akcje wpinają się w te same handlery co Siatka i tryb Kursy.

Zakres:

1. Tryb `Siatka` staje się domyślny.
2. Tryb `Lista` pokazuje listę spotkań z sortowaniem po dacie i stronicowaniem.
3. Tryb `Kursy` przejmuje obecną logikę harmonogramu kursu.
4. Przełączanie trybów nie resetuje semestru.
5. Przełączanie trybów nie powinno gubić niezapisanych zmian bez potwierdzenia.

Efekt końcowy:

Użytkownik pracuje na jednym ekranie, ale może zmieniać sposób prezentacji danych.

### Etap 4: siatka godzinowa `00:00-24:00` ✅

Status: Wdrożone. Wprowadzone elementy:

- Nowy komponent `Frontend/Sklep.Intranet.Frontend/src/features/schedule/components/ScheduleGridView.tsx` rysuje siatkę z osią godzin 00:00–24:00 (24 sloty po jednej godzinie) oraz siedmioma kolumnami dni (poniedziałek–niedziela) liczonymi z `weekStart` z `useSchedulePage`. Etykiety renderowane są w slotach flexowych (a nie poprzez `position: absolute` z translacją), więc etykieta `23:00` i ostatnie minuty doby nie są już przycinane na dolnej krawędzi siatki.
- Pozycjonowanie kafelków odbywa się absolutnie wewnątrz kolumny dnia: `top = (minuty od 00:00) * PX_PER_MINUTE`, `height = (czas trwania w minutach) * PX_PER_MINUTE`. Przyjęto `PX_PER_MINUTE = 1` (1 godzina = 60 px, cała siatka = 1440 px). Wprowadzono również `MIN_CARD_HEIGHT = 26 px`, żeby krótkie spotkania pozostawały klikalne i czytelne.
- Spotkania wykraczające poza widoczny zakres są przycinane do osi; spotkania całkowicie poza zakresem (np. przekraczające granicę doby) nie są rysowane.
- Algorytm obsługi konfliktów: funkcja `placeIntoLanes` w `Frontend/Sklep.Intranet.Frontend/src/features/schedule/utils/scheduleGridLayout.ts` używa heurystyki *first-fit* w obrębie pojedynczego dnia. Spotkania sortowane są po `startAt` i przydzielane do pierwszego wolnego pasa (lane). Liczba pasów jest liczona lokalnie w grupie wzajemnie nakładających się spotkań (`totalLanes`), więc pojedyncza kolizja w dniu nie zwęża wszystkich pozostałych kafelków.
- Kafelek prezentuje wymagane minimum: zakres godzin (`HH:MM - HH:MM`), kod i tytuł kursu, formę realizacji, salę, prowadzącego oraz status. Reużyte są klasy stanu znane z poprzedniego widoku kart (`is-scheduled`, `is-cancelled`, `is-completed`, `is-rescheduled`).
- Klikalność kafelka jest zależna od trybu: w `editMode` kafelek staje się przyciskiem (`role="button"`, obsługa klawiatury Enter/Spacja) wywołującym `onEditRow(row.key)`; w trybie podglądu kafelek pozostaje statyczny i nie reaguje na klik.
- `Frontend/Sklep.Intranet.Frontend/src/pages/SchedulePage.tsx` w gałęzi głównego harmonogramu używa teraz `ScheduleGridView` dla `mode = "grid"` oraz `ScheduleListView` dla `mode = "list"`. Stary widok kart (`ScheduleMeetingTable variant="table"`) został usunięty.
- `Frontend/Sklep.Intranet.Frontend/src/features/schedule/components/ScheduleMeetingTable.tsx` został uproszczony: usunięto propy `variant` i `weekStart` oraz całą gałąź `board`/`schedule-day-column`. Komponent obsługuje wyłącznie widok tabelaryczny kursu, więc pełni teraz pojedynczą, jasną rolę w widoku „Kursy”.
- W `Frontend/Sklep.Intranet.Frontend/src/styles/main.css` dodano sekcję `schedule-grid*` (kontener, oś godzin, kolumny dni, kafelki, warianty statusów, hover/focus dla wersji klikalnej w `editMode`).
- Responsywność kafelków: kafelek ma `container-type: size`, `container-name: schedulecard` oraz `font-size: clamp(10px, 0.75vw, 12px)`. Reguły `@container` ukrywają najmniej istotne elementy w bardzo płaskich (`max-height: 44px`) lub bardzo wąskich (`max-width: 120px`) kafelkach (badge statusu, dolne wiersze meta), a tytuł przycinany jest do 1–2 linii (`-webkit-line-clamp`). Wszystkie pola meta używają `text-overflow: ellipsis`, więc długie nazwy kursów/prowadzących nie rozpychają układu. Minimalna szerokość kolumny dnia została zmniejszona z 160 px do 120 px, więc cały tydzień mieści się na panelach o szerokości ~900 px bez poziomego paska.

Decyzje projektowe:

- Zakres `00:00–24:00` zamiast `01:00–23:00`: prosi się o niego sam fakt, że spotkania zaczynające się po 23:00 były wcześniej obcinane, a etykieta `23:00` była przycinana o pół wysokości tekstu (efekt `transform: translateY(-50%)`). Pełna doba upraszcza też matematykę pozycji (`top = minuty od 00:00`).
- `PX_PER_MINUTE = 1` daje czytelny, ale zwarty widok 1440 px wysokości (24 godziny × 60 px); użytkownik widzi całą dobę po przewinięciu pionowym, a górne i dolne etykiety pozostają w pełni widoczne dzięki układowi flex z 60-pikselowymi slotami.
- *First-fit* zamiast pełnego algorytmu interwałowego (interval graph coloring) wystarcza dla typowych liczebności (kilka–kilkanaście spotkań dziennie) i jest deterministyczny po posortowaniu po `startAt`. Lokalna szerokość pasów eliminuje „karę” za sporadyczne nakładania w dniu.
- Container queries zamiast warunkowego renderowania w JSX: cała logika „co pokazać przy danej wielkości kafelka” pozostaje w CSS, kafelek nie musi znać własnej wysokości w pikselach na poziomie JS.
- Klikalność tylko w `editMode` chroni przed przypadkowymi modyfikacjami w trybie przeglądania i jest spójna z zachowaniem tabeli kursowej.

Cel:

Zbudować właściwy widok siatki harmonogramu głównego.

Zakres:

1. Po lewej stronie oś godzin:

```text
01:00
02:00
03:00
...
23:00
```

2. Kolumny na pierwszym etapie:

```text
poniedziałek - niedziela
```

3. Kafelek spotkania liczony na podstawie czasu:

```text
top = startAt - 01:00
height = endAt - startAt
```

4. Spotkania nakładające się czasowo powinny być pokazane obok siebie albo z przesunięciem, żeby użytkownik widział konflikt.
5. Kafelek musi pokazywać minimum:

- godziny,
- kurs,
- formę realizacji,
- salę,
- prowadzącego,
- status.

Efekt końcowy:

Harmonogram główny wygląda jak realna siatka czasu, a nie lista kart.

### Etap 5: filtry siatki i listy

Cel:

Dodać filtry działające wspólnie dla trybu `Siatka` i `Lista`.

Zakres:

1. Filtr po sali.
2. Filtr po prowadzącym.
3. Filtr po grupie kursu.
4. Docelowo filtr po siatce czasowej.
5. Filtry łączą się warunkiem `AND`.

Przykład:

```text
sala = Sala 101
prowadzący = Jan Kowalski
grupa kursu = Java zaoczni
```

Pokazywane są tylko spotkania spełniające wszystkie warunki.

Efekt końcowy:

Użytkownik może zawęzić harmonogram do konkretnego kontekstu pracy.

### Etap 6: kolory i czytelność kafelków

Cel:

Ułatwić szybkie czytanie siatki.

Zakres:

1. Kolor bazowy po statusie spotkania.
2. Dodatkowe oznaczenie formy realizacji.
3. Czytelne stany:

- zaplanowane,
- odwołane,
- zakończone,
- przełożone,
- nowe lokalne,
- zmienione lokalnie.

4. Nie robić zbyt wielu kolorów naraz.
5. Konflikty i ostrzeżenia powinny mieć osobne oznaczenie wizualne.

Efekt końcowy:

Użytkownik widzi status i rodzaj spotkania bez otwierania szczegółów.

### Etap 7: drag and drop kafelków

Cel:

Pozwolić użytkownikowi przesuwać spotkania w wolne miejsca.

Zakres:

1. Przeciąganie kafelka po osi czasu.
2. Przeciąganie między dniami tygodnia.
3. Snap do sensownych przedziałów czasu.
4. Po upuszczeniu zmienia się `startAt` i `endAt`.
5. Czas trwania spotkania zostaje zachowany.
6. Zmiana trafia tylko do `draftRows`.
7. Po zmianie można uruchomić walidację konfliktów.

Decyzja techniczna:

Na start najlepiej użyć sprawdzonej biblioteki drag and drop dla Reacta, zamiast pisać całą obsługę ręcznie.

Efekt końcowy:

Użytkownik może układać plan wizualnie, bez ręcznego wpisywania daty i godziny.

### Etap 8: walidacja po przesunięciach

Cel:

Podłączyć istniejącą walidację harmonogramu do zmian z siatki.

Zakres:

1. Po przesunięciu kafelka aktualizowany jest lokalny wiersz.
2. Użytkownik może kliknąć `Sprawdź konflikty`.
3. Przy zapisie backend wykonuje pełną walidację.
4. Konflikty blokujące uniemożliwiają zapis.
5. Ostrzeżenia pokazują się użytkownikowi, ale nie zawsze blokują zapis.

Efekt końcowy:

Drag and drop nie omija reguł biznesowych.

### Etap 9: tryb `Siatki czasowe`

Cel:

Dodać słownik/widok do zarządzania siatkami czasowymi.

Zakres:

1. Lista siatek czasowych.
2. Formularz dodawania i edycji siatki.
3. Pola minimalne:

- nazwa,
- opis,
- typ siatki,
- dni tygodnia,
- godziny od-do,
- typy form realizacji,
- czy aktywna.

4. Przykładowe rekordy:

- `Tydzień wykładowy A dla zaocznych`,
- `Tydzień ćwiczeniowy A dla zaocznych`.

Efekt końcowy:

Reguły czasu zaczynają być danymi biznesowymi, a nie tylko kodem generatora.

### Etap 10: powiązanie spotkań z siatkami czasowymi

Cel:

Umożliwić jednoznaczne filtrowanie i analizę spotkań po siatkach.

Zakres:

1. Dodać powiązanie spotkania z siatką czasową, np. `TimeGridId`.
2. Rozszerzyć DTO spotkań.
3. Rozszerzyć zapis spotkań.
4. Rozszerzyć listę i siatkę o filtr po siatce czasowej.
5. Dla istniejących spotkań można na początku zostawić `TimeGridId = null`.

Efekt końcowy:

Spotkanie może być jawnie przypisane do wzorca czasu.

### Etap 11: generator oparty o siatki czasowe

Cel:

Przenieść część reguł generatora do danych konfigurowalnych.

Zakres:

1. Generator wybiera siatkę czasową pasującą do kursu i formy realizacji.
2. Wykłady/projekty/repetytoria trafiają do tygodni wykładowych.
3. Ćwiczenia/laby/warsztaty trafiają do tygodni ćwiczeniowych.
4. Generator zapisuje proponowane `TimeGridId`.
5. Jeżeli brak pasującej siatki, generator zwraca konflikt albo używa fallbacku.

Efekt końcowy:

Planowanie jest sterowane konfiguracją biznesową, a nie tylko sztywnymi regułami w kodzie.

### Etap 12: stabilizacja UX i testy

Cel:

Doprowadzić moduł do stanu używalnego produkcyjnie.

Zakres:

1. Testy ręczne scenariuszy:

- wejście w harmonogram,
- zmiana trybu,
- filtrowanie,
- przeciąganie spotkania,
- dodanie spotkania,
- generowanie kursu,
- zapis,
- konflikt przy zapisie.

2. Testy backendu walidacji.
3. Testy generatora dla siatek czasowych.
4. Sprawdzenie responsywności.
5. Sprawdzenie czy niezapisane zmiany nie giną przypadkowo.

Efekt końcowy:

Nowy harmonogram jest gotowy do realnej pracy użytkownika.

## 14. Najważniejsza zasada UX

Użytkownik ma pracować na jednym ekranie `Harmonogram`.

Zmienia tylko tryb widoku:

```text
Siatka -> Lista -> Kursy -> Siatki czasowe
```

Nie powinien mieć wrażenia, że przechodzi do osobnych modułów.
Semestr, filtry i niezapisane zmiany powinny być zachowane w ramach tej samej pracy.


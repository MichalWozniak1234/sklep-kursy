# Harmonogram - zależności biznesowe zaimplementowane w kodzie

Dokument opisuje reguły biznesowe harmonogramu, które są już widoczne w aktualnym kodzie backendu i frontendu. Nie jest to lista życzeń ani architektura docelowa, tylko stan zaimplementowany.

## 1. Dostęp i zakres modułu

Moduł harmonogramu w intranecie jest dostępny tylko dla użytkownika z rolą `Admin`.

Backend chroni endpointy harmonogramu atrybutem:

```text
[Authorize(Roles = RoleNames.Admin)]
```

Harmonogram działa na wspólnych danych `CourseMeeting`. Oznacza to, że harmonogram główny i harmonogram kursu pracują na tych samych spotkaniach.

## 2. Główne widoki harmonogramu

W kodzie frontendu istnieją trzy fazy widoku:

```text
hub
main
course
```

Znaczenie faz:

- `hub` - ekran wejściowy do modułu harmonogramu.
- `main` - harmonogram główny dla wybranego semestru i tygodnia.
- `course` - harmonogram jednego wybranego kursu.

Widok wymaga wybranego semestru. Bez semestru operacje pobierania i generowania nie są wykonywane.

## 3. Semestr jako główny kontekst harmonogramu

Większość operacji harmonogramu działa w kontekście semestru.

Backend sprawdza, czy semestr istnieje:

- przy pobieraniu spotkań tygodnia,
- przy pobieraniu kursów semestru,
- przy walidacji zapisu,
- przy generowaniu spotkań kursu,
- przy sugestii przełożenia.

Jeżeli semestr nie istnieje, endpoint zwraca `404` albo walidacja zwraca konflikt.

Generator korzysta z zakresu dat semestru:

- `Semester.StartDate`,
- `Semester.EndDate`.

Dodatkowo ostatnie 14 dni semestru są traktowane jako okres egzaminacyjny. Generator nie planuje nowych zajęć w tym okresie.

```text
examPeriodStart = semesterEnd.Date.AddDays(-14)
```

## 4. Kurs jako kontekst spotkań

Spotkanie musi należeć do kursu, a kurs musi należeć do wybranego semestru.

Backend blokuje zapis, jeżeli:

- kurs nie istnieje w wybranym semestrze,
- spotkanie usuwane lub edytowane nie należy do wybranego semestru,
- forma realizacji nie należy do kursu.

Generator kursu pobiera kontekst kursu tylko wtedy, gdy kurs należy do wybranego semestru.

## 5. Forma realizacji kursu

Spotkanie jest przypięte do `CourseDelivery`.

`CourseDelivery` określa:

- formę realizacji, np. wykład, projekt, ćwiczenia, laboratorium,
- liczbę minut do zrealizowania,
- prowadzących przypisanych do tej formy,
- informację, czy wymagana jest sala komputerowa.

Backend blokuje zapis, gdy:

- `CourseDeliveryId` nie należy do danego kursu,
- prowadzący nie jest przypisany do wybranej formy realizacji.

Generator traktuje każdą formę realizacji osobno. Przykładowo wykład i projekt są liczone i generowane oddzielnie.

## 6. Prowadzący

Spotkanie musi mieć prowadzącego.

Backend sprawdza:

- czy prowadzący istnieje,
- czy prowadzący jest przypisany do `CourseDelivery`.

Generator wybiera prowadzących z listy przypisanej do danej formy realizacji. Jeżeli forma nie ma prowadzących, generator dodaje konflikt:

```text
GeneratorLecturer
```

Prowadzący są dobierani naprzemiennie według kolejności `SortOrder`.

## 7. Sale

Spotkanie musi mieć aktywną salę.

Backend blokuje zapis, jeżeli sala nie istnieje albo nie jest aktywna.

Sala posiada biznesowe cechy używane w harmonogramie:

- `Capacity` - pojemność sali,
- `IsOnline` - sala online,
- `IsComputerRoom` - sala komputerowa,
- `AllowsConcurrentMeetings` - czy sala może mieć wiele spotkań jednocześnie,
- `IsActive` - czy sala jest dostępna do użycia,
- `SortOrder` - kolejność wyboru.

## 8. Sale online

Dla kursów online generator używa sal online.

Rozpoznanie kursu online odbywa się po nazwie domyślnego trybu realizacji kursu. Tryb jest uznawany za online, jeżeli nazwa zawiera:

- `online`,
- `zdal`,
- `cloud`,
- `konferenc`.

Dla online generator wybiera:

- dla wykładów salę zawierającą w nazwie `clouda`,
- dla innych form salę zawierającą w nazwie `konferencja`.

Sale online mogą pozwalać na równoległe spotkania przez `AllowsConcurrentMeetings = true`. Wtedy nie blokuje ich kolizja sali. Nadal blokują kolizje prowadzącego, kursu i studentów.

## 9. Sale komputerowe

Jeżeli forma realizacji wymaga sali komputerowej, generator stacjonarny dobiera tylko sale z:

```text
IsComputerRoom = true
```

Jeżeli forma nie wymaga sali komputerowej, generator może użyć zwykłych sal stacjonarnych.

## 10. Pojemność sal

Pojemność sali jest porównywana z liczbą aktywnych uczestników kursu.

Liczba wymagana jest liczona jako największa liczba aktywnych członków w grupie kursowej danego kursu.

Jeżeli `Room.Capacity` jest mniejsze niż wymagana liczba miejsc, standardowo jest to konflikt blokujący:

```text
RoomCapacity
```

W generatorze kursu istnieje wyjątek z potwierdzeniem użytkownika:

1. Generator najpierw próbuje znaleźć salę o wystarczającej pojemności.
2. Jeżeli nie ma takiej sali, ale istnieje mniejsza sala danego typu, zwraca konflikt:

```text
GeneratorRoomCapacity
```

3. Frontend pokazuje komunikat z wyborem `OK` albo `Anuluj`.
4. Po `OK` generator uruchamia się ponownie z flagą `AllowSmallerRooms`.
5. W tym trybie dobierana jest największa dostępna sala pasująca do typu zajęć.
6. Przy zapisie pojemność jest wtedy ostrzeżeniem, a nie konfliktem blokującym.
7. Po `Anuluj` generowanie jest przerywane.

## 11. Tryb realizacji

Spotkanie musi mieć `DeliveryModeId`.

Backend blokuje zapis, jeżeli wskazany tryb realizacji nie istnieje.

Kurs ma domyślny tryb realizacji. Generator korzysta z domyślnego trybu kursu, żeby:

- rozpoznać kurs online,
- dobrać sale online albo stacjonarne,
- dobrać preferowane dni tygodnia.

Jeżeli kurs nie ma domyślnego trybu realizacji, generator zwraca konflikt:

```text
GeneratorDeliveryMode
```

## 12. Statusy spotkań

W kodzie używane są statusy:

```text
Scheduled = 0
Cancelled = 1
Completed = 2
Rescheduled = 3
```

Znaczenie:

- `Scheduled` - spotkanie zaplanowane i aktywne.
- `Cancelled` - spotkanie odwołane.
- `Completed` - spotkanie zakończone.
- `Rescheduled` - spotkanie przełożone, zostawione jako historia.

Spotkania `Cancelled` i `Rescheduled` nie biorą udziału w aktywnych kolizjach.

Status `Completed` jest ustawiany automatycznie przez backend. Frontend ani użytkownik nie powinni ustawiać go ręcznie dla nowego spotkania.

## 13. Automatyczne ustawianie `Completed`

W tle działa `CourseMeetingsCompletionHostedService`.

Co minutę wyszukuje spotkania:

```text
Status == Scheduled
EndAt < DateTime.Now
```

i ustawia im status:

```text
Completed
```

Jeżeli wystąpi błąd, jest zapisywany w logach, a usługa działa dalej.

## 14. Zakres czasu spotkania

Każde spotkanie musi mieć poprawny zakres czasu.

Backend blokuje zapis, jeżeli:

```text
EndAt <= StartAt
```

Komunikat biznesowy: godzina zakończenia musi być późniejsza niż godzina rozpoczęcia.

## 15. Standardowe bloki godzinowe

Generator używa następujących preferowanych godzin startu:

```text
08:00
10:30
13:30
16:00
18:30
```

Standardowy blok trwa 135 minut, więc odpowiada to zakresom:

```text
08:00-10:15
10:30-12:45
13:30-15:45
16:00-18:15
18:30-20:45
```

Ręczne spotkania mogą mieć inny czas, ale walidator dodaje wtedy ostrzeżenie:

```text
PreferredBlock
```

## 16. Podział brakujących minut w generatorze

Generator tworzy tylko brakujące spotkania.

Dla każdej formy realizacji liczy:

```text
brakujące minuty = CourseDelivery.DurationMinutes - suma zaplanowanych lub zakończonych minut tej formy
```

Do sumy zaliczane są spotkania ze statusem:

- `Scheduled`,
- `Completed`.

Nie są zaliczane:

- `Cancelled`,
- `Rescheduled`.

Zasady podziału brakujących minut:

- podstawowy blok ma maksymalnie 135 minut,
- jeżeli zostaje mniej niż 90 minut i istnieje poprzedni blok, końcówka jest dokładana do poprzedniego bloku,
- jeżeli zostaje 90 minut lub więcej, powstaje osobny blok,
- jeżeli całość mieści się w 135 minutach, powstaje jeden blok.

## 17. Zakres dat generatora kursu

Generator kursu szuka terminów tylko w zakresie:

```text
max(początek semestru, początek kursu, dzisiejsza data)
do
min(koniec kursu + 1 dzień, początek ostatnich 14 dni semestru)
```

W praktyce oznacza to, że generator kursu:

- nie generuje zajęć przed datą obecną,
- nie generuje zajęć przed początkiem kursu,
- nie generuje zajęć przed początkiem semestru,
- nie generuje zajęć po końcu kursu,
- nie generuje zajęć w ostatnich dwóch tygodniach semestru.

Jeżeli zakres jest pusty, generator zwraca konflikt:

```text
GeneratorRange
```

## 18. Dni wolne

Generator pobiera aktywne dni wolne z `ScheduleHoliday`.

Generator zawsze omija dni wolne.

Ręczny zapis spotkania w dzień wolny nie jest blokowany, ale walidator dodaje ostrzeżenie:

```text
Holiday
```

## 19. Reguły dni dla kursów online

Dla kursów online generator preferuje weekend.

Aktualna kolejność biznesowa:

1. Sobota.
2. Niedziela.
3. Piątek dopiero wtedy, gdy generator nie może znaleźć miejsca w weekend.

Piątek jest dozwolony tylko od godziny 16:00.

Backend blokuje zapis spotkania online w niedozwolonym terminie przez konflikt:

```text
RemoteAllowedTime
```

Dozwolone terminy online:

- sobota,
- niedziela,
- piątek od 16:00.

Jeżeli spotkanie online przypada w piątek od 16:00, walidator dodaje ostrzeżenie:

```text
FridayOnline
```

## 20. Reguły dni dla kursów stacjonarnych

Dla kursów stacjonarnych generator preferuje dni:

```text
poniedziałek - piątek
```

Weekend dla kursu stacjonarnego jest blokowany także przy ręcznym zapisie.
Walidator zwraca wtedy konflikt blokujący:

```text
WeekendStationary
```

## 21. Kolejność generowania form realizacji

Generator rozpoznaje typ formy po nazwie.

Kolejność generowania:

1. Wykład.
2. Projekt.
3. Repetytorium.
4. Ćwiczenia.
5. Warsztat.
6. Laboratorium.
7. Inne.

Rozpoznawanie działa po fragmentach nazw, np.:

- `wyk` dla wykładu,
- `projekt` dla projektu,
- `repetyt` dla repetytorium,
- `cwic` lub `ćwic` dla ćwiczeń,
- `warsztat` dla warsztatu,
- `lab` dla laboratorium.

## 22. Zależność ćwiczeń, warsztatów i laboratoriów od wykładu

Ćwiczenia, warsztaty i laboratoria są traktowane jako formy drugiego tygodnia.

Jeżeli dla danego indeksu bloku istnieje wykład, to forma drugiego tygodnia może być generowana dopiero po wygenerowaniu odpowiadającego wykładu.

Jeżeli generator nie ma jeszcze wykładu, zwraca konflikt:

```text
GeneratorSequence
```

## 23. Zakaz dwóch spotkań tej samej formy kursu jednego dnia

Generator nie tworzy drugiego spotkania tej samej formy realizacji kursu w tym samym dniu.

Sprawdzane są:

- istniejące spotkania kursu,
- spotkania już zaakceptowane w bieżącym przebiegu generatora.

Uwzględniane statusy:

- `Scheduled`,
- `Completed`.

## 24. Limit sprawdzania slotów generatora

Dla jednego bloku generator sprawdza maksymalnie:

```text
1200 slotów
```

Jeżeli przekroczy limit, zwraca brak kandydata dla danego bloku.

## 25. Kolizje czasu

Dwa spotkania kolidują czasowo, jeżeli:

```text
a.StartAt < b.EndAt && b.StartAt < a.EndAt
```

Kolizje są sprawdzane tylko dla aktywnych spotkań:

- `Scheduled`,
- `Completed`.

Pomijane są:

- `Cancelled`,
- `Rescheduled`.

## 26. Kolizja sali

Kolizja sali blokuje zapis, jeżeli:

- dwa aktywne spotkania nachodzą na siebie czasowo,
- mają tę samą salę,
- sala nie pozwala na równoległe spotkania.

Jeżeli sala ma:

```text
AllowsConcurrentMeetings = true
```

kolizja sali nie blokuje zapisu.

## 27. Kolizja prowadzącego

Prowadzący nie może prowadzić dwóch aktywnych spotkań w tym samym czasie.

Kolizja prowadzącego blokuje zapis także dla spotkań online.

Rodzaj konfliktu:

```text
Lecturer
```

## 28. Kolizja kursu

Ten sam kurs nie może mieć dwóch aktywnych spotkań w tym samym czasie.

Rodzaj konfliktu:

```text
Course
```

## 29. Kolizja studentów

Backend pobiera aktywnych członków grup kursowych przez `CourseGroupMember`.

Jeżeli dwa różne kursy mają aktywnych studentów z tym samym `UserId` i spotkania nachodzą na siebie czasowo, zapis jest blokowany.

Rodzaj konfliktu:

```text
Student
```

Puste `UserId` są pomijane.

## 30. Grupy kursowe i liczba miejsc

Dane grup kursowych są używane w dwóch miejscach:

- do wykrywania kolizji studentów,
- do wyliczania wymaganej pojemności sali.

Do obu mechanizmów brani są tylko aktywni członkowie grup:

```text
CourseGroupMember.IsActive = true
```

Wymagana pojemność sali jest liczona jako największa liczba aktywnych członków w pojedynczej grupie kursowej danego kursu.

## 31. Walidacja zapisu

Przed zapisem backend wykonuje walidację.

Blokujące reguły podstawowe:

- semestr musi istnieć,
- semestr musi mieć zakres dat,
- usuwane spotkanie musi istnieć,
- usuwane spotkanie musi należeć do wybranego semestru,
- kurs musi należeć do semestru,
- forma realizacji musi należeć do kursu,
- sala musi być aktywna,
- prowadzący musi istnieć,
- prowadzący musi być przypisany do formy realizacji,
- tryb realizacji musi istnieć,
- użytkownik nie może żądać statusu `Completed` dla normalnego zapisu.

Jeżeli te reguły przejdą, backend symuluje cały wynikowy harmonogram i dopiero wtedy sprawdza kolizje.

## 32. Podgląd konfliktów

Endpoint:

```text
POST /api/schedule/conflicts/preview
```

wykonuje tę samą walidację co zapis, ale nic nie zapisuje.

Frontend używa tego do pokazania konfliktów i ostrzeżeń przed zapisaniem zmian.

## 33. Zapis batchowy

Zapis harmonogramu jest batchowy.

Frontend wysyła tylko:

- nowe spotkania,
- zmienione spotkania,
- identyfikatory spotkań do usunięcia.

Niezmienione spotkania nie są wysyłane.

Backend zapisuje batch w transakcji. Jeżeli zapis nie powiedzie się, całość operacji jest wycofana.

## 34. Usuwanie spotkań

Usuwanie spotkania w repozytorium oznacza ustawienie:

```text
IsDeleted = true
```

Spotkanie usuwane musi należeć do wybranego semestru.

Nie można jednocześnie usunąć i zaktualizować tego samego spotkania w jednym żądaniu.

## 35. Odwołanie spotkania

Spotkanie może zostać oznaczone jako:

```text
Cancelled
```

Przy odwołaniu zapisywany jest:

```text
CancellationReason
```

Odwołane spotkanie nie bierze udziału w kolizjach.

Odwołanego spotkania nie można przywrócić zwykłą operacją edycji.

## 36. Przełożenie spotkania

Przełożenie tworzy historię zamiast nadpisywać stare spotkanie.

Jeżeli istniejące spotkanie `Scheduled` ma zmieniony:

- czas startu,
- czas końca,
- salę,
- prowadzącego,
- formę realizacji,

to backend:

1. Ustawia stare spotkanie jako `Rescheduled`.
2. Wpisuje powód w `ChangeReason`.
3. Tworzy nowe spotkanie `Scheduled`.
4. Ustawia w nowym spotkaniu `RescheduledFromMeetingId` na identyfikator starego spotkania.

Przełożenie wymaga podania powodu zmiany.

Frontend też sprawdza, czy powód został podany, zanim wyśle zapis.

## 37. Następca przełożonego spotkania

Jeżeli spotkanie jest oznaczone jako `Rescheduled`, musi mieć dodane spotkanie następne.

Następca:

- musi być nowym spotkaniem,
- musi mieć status `Scheduled`,
- musi wskazywać `RescheduledFromMeetingId`,
- musi należeć do tego samego kursu,
- musi mieć inny termin niż spotkanie źródłowe.

## 38. Sugestia przełożenia

Endpoint:

```text
POST /api/schedule/meetings/{meetingId}/reschedule-suggestion
```

szuka najbliższego wolnego terminu dla następcy przełożonego spotkania.

Zasady sugestii:

- źródłowe spotkanie musi istnieć,
- kurs spotkania musi należeć do wybranego semestru,
- spotkanie nie może być `Cancelled` ani `Rescheduled`,
- czas trwania musi być dodatni,
- szukanie zaczyna się 14 dni po pierwotnym terminie,
- szukanie kończy się przed ostatnimi 14 dniami semestru,
- preferowana jest ta sama sala,
- jeżeli ta sama sala nie działa, sprawdzane są inne aktywne sale,
- sprawdzane są konflikty tak jak przy normalnym zapisie.

## 39. Ostrzeżenia nieblokujące

Walidator może zwrócić ostrzeżenia, które nie blokują zapisu.

Aktualne ostrzeżenia:

- `Holiday` - spotkanie przypada w dzień wolny,
- `FridayOnline` - spotkanie online jest w piątek od 16:00,
- `PreferredBlock` - spotkanie nie pokrywa się z preferowanym blokiem 135 minut,
- `RoomCapacity` - tylko gdy użytkownik potwierdził użycie mniejszej sali.

## 40. Konflikty blokujące

Aktualne konflikty blokujące obejmują:

- brak semestru,
- brak zakresu dat semestru,
- nieznane usuwane spotkanie,
- usuwane spotkanie spoza semestru,
- kurs spoza semestru,
- forma realizacji spoza kursu,
- brak aktywnej sali,
- brak prowadzącego,
- prowadzący nieprzypisany do formy realizacji,
- brak trybu realizacji,
- niedozwolony status w żądaniu,
- niepoprawny zakres czasu,
- duplikat spotkania w żądaniu,
- jednoczesne usuwanie i aktualizacja spotkania,
- edycja spotkania `Rescheduled`,
- przywracanie spotkania `Cancelled`,
- przełożenie bez następcy,
- następca bez oznaczonego źródła,
- następca z tym samym terminem,
- zmiana kursu spotkania,
- kolizja sali,
- kolizja prowadzącego,
- kolizja kursu,
- kolizja studentów,
- zbyt mała sala bez potwierdzenia,
- niedozwolony termin dla online,
- stacjonarne spotkanie w weekend,
- błędy generatora: zakres, brak trybu, brak prowadzącego, brak sali, brak sekwencji, brak wolnego slotu.

## 41. Generator kursu

Endpoint:

```text
POST /api/schedule/courses/{courseId}/generate-preview
```

Generator kursu tworzy podgląd spotkań. Nie zapisuje ich od razu do bazy.

Frontend po wygenerowaniu dodaje spotkania do lokalnego draftu. Administrator musi kliknąć `Zapisz`, żeby utrwalić je w bazie.

Generator:

1. Sprawdza semestr.
2. Sprawdza kurs w semestrze.
3. Sprawdza zakres semestru.
4. Sprawdza domyślny tryb realizacji kursu.
5. Wylicza zakres generowania.
6. Pobiera dni wolne.
7. Pobiera aktywne sale.
8. Pobiera istniejące spotkania kursu.
9. Pobiera snapshot spotkań semestru.
10. Pobiera aktywnych studentów i pojemności grup.
11. Liczy brakujące minuty każdej formy realizacji.
12. Dzieli brakujące minuty na bloki.
13. Dobiera prowadzących.
14. Dobiera sale.
15. Szuka wolnego terminu.
16. Waliduje każdy kandydat.
17. Zwraca wygenerowane spotkania, ostrzeżenia i konflikty.

## 42. Generator nie niszczy istniejącego planu

Generator kursu nie przebudowuje całego harmonogramu.

Liczy tylko brakujące minuty na podstawie istniejących spotkań `Scheduled` i `Completed`.

Ręczne lub wcześniej zapisane spotkania zostają uwzględnione jako istniejące obciążenie.

## 43. Frontend: lokalny tryb edycji

Frontend ma tryb edycji.

Po wejściu w edycję tworzony jest lokalny draft spotkań. Zmiany nie zapisują się automatycznie.

Użytkownik może:

- dodać spotkanie,
- edytować spotkanie,
- usunąć spotkanie,
- przełożyć spotkanie z następcą,
- uruchomić generator kursu,
- wykonać podgląd konfliktów,
- zapisać batch.

Przy anulowaniu edycji frontend pyta o odrzucenie niezapisanych zmian.

## 44. Frontend: kompletność draftu

Frontend nie pozwala wysłać zapisu, jeżeli któryś wiersz nie ma:

- formy realizacji,
- sali,
- prowadzącego,
- trybu realizacji.

Frontend blokuje też zapis przełożenia bez powodu zmiany.

## 45. Endpointy harmonogramu

Aktualne endpointy backendu:

```text
GET  /api/schedule/weeks
GET  /api/schedule/courses
GET  /api/schedule/courses/{courseId}
POST /api/schedule/meetings/{meetingId}/reschedule-suggestion
POST /api/schedule/courses/{courseId}/generate-preview
POST /api/schedule/conflicts/preview
POST /api/schedule/save
```

## 46. Filtry harmonogramu głównego

Pobieranie tygodnia obsługuje filtry:

- `semesterId`,
- `weekStartUtc`,
- `courseIds`,
- `lecturerIds`,
- `roomIds`,
- `statuses`.

Zakres tygodnia to:

```text
weekStartUtc
weekStartUtc + 7 dni
```

Spotkanie jest w tygodniu, jeżeli nachodzi na ten zakres:

```text
StartAt < weekEndUtc && EndAt > weekStartUtc
```

## 47. Dane zwracane dla spotkania

DTO spotkania zawiera między innymi:

- identyfikator spotkania,
- kurs,
- kod kursu,
- tytuł kursu,
- formę realizacji,
- salę,
- prowadzącego,
- tryb realizacji,
- czas startu i końca,
- status,
- powód odwołania,
- powód przełożenia,
- identyfikator spotkania źródłowego,
- temat,
- notatki.

Panel harmonogramu administracyjnego nie edytuje tematu i notatek.

## 48. Najważniejsze zależności między encjami

Harmonogram zależy biznesowo od:

- `Semester` - wyznacza zakres dat i kontekst kursów.
- `Course` - grupuje spotkania i określa domyślny tryb realizacji.
- `CourseDelivery` - określa formę i liczbę minut do zrealizowania.
- `CourseDeliveryLecturer` - określa dozwolonych prowadzących dla formy.
- `Lecturer` - uczestniczy w kolizjach prowadzącego.
- `Room` - określa pojemność, typ sali i możliwość równoległych spotkań.
- `DeliveryMode` - określa tryb realizacji i reguły online/stacjonarne.
- `ScheduleHoliday` - określa dni wolne.
- `CourseGroup` - wiąże studentów z kursem.
- `CourseGroupMember` - służy do kolizji studentów i pojemności sal.
- `CourseMeeting` - zapisuje konkretne spotkanie w harmonogramie.

## 49. Co jest celowo traktowane jako ostrzeżenie

Nie wszystko blokuje zapis.

System pozwala administratorowi świadomie zapisać:

- spotkanie w dzień wolny,
- online w piątek od 16:00,
- spotkanie poza standardowym blokiem,
- spotkanie w za małej sali, ale tylko po potwierdzeniu w generatorze i wysłaniu flagi zgody.

## 50. Co jest bezwzględnie blokowane

System bezwzględnie blokuje konflikty, które naruszają spójność planu:

- ten sam prowadzący w dwóch miejscach,
- ten sam kurs w dwóch miejscach,
- ten sam student na dwóch kursach w tym samym czasie,
- ta sama nierównoległa sala w tym samym czasie,
- brak wymaganych relacji domenowych,
- błędny zakres czasu,
- niepoprawna historia przełożenia,
- stacjonarne spotkanie w weekend,
- ręczne ustawianie `Completed`.

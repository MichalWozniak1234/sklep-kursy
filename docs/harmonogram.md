# Harmonogram - architektura docelowa

## Cel

Moduł Harmonogramu ma umożliwiać administratorowi planowanie spotkań kursów w semestrze, ręczną edycję planu na kalendarzu oraz automatyczne wygenerowanie brakujących spotkań. Harmonogram główny i harmonogram pojedynczego kursu korzystają z tych samych danych `CourseMeeting`, więc każda zmiana w jednym widoku jest widoczna w drugim.

Moduł jest dostępny tylko dla roli `Admin`.

## Widoki

### Wejście w nawigacji

Nowa pozycja `Harmonogram` trafia do grupy `Program`.

Po wejściu w moduł użytkownik widzi dwa kafelki:

- `Harmonogram główny` - główny, kafelkowy widok spotkań dla wybranego semestru.
- `Harmonogram kursów` - najpierw lista kursów, potem harmonogram jednego wybranego kursu.

### Harmonogram główny

Widok pokazuje bieżący tydzień w wybranym semestrze. Wybór semestru jest wymagany przed załadowaniem kalendarza.

Widok obsługuje:

- dynamiczne kafelki spotkań,
- tryb podglądu,
- tryb edycji włączany jawnie przez administratora,
- lokalne zmiany w UI,
- zapis zmian dopiero po kliknięciu `Zapisz`,
- generowanie brakujących spotkań dla wybranych kursów,
- filtrowanie po semestrze, kursie, prowadzącym, sali, statusie i trybie realizacji,
- filtrowanie/widok po salach,
- filtrowanie/widok po prowadzących.

### Harmonogram kursu

Widok zaczyna się od listy kursów. Po wyborze kursu pokazuje tylko spotkania tego kursu. Edycja działa tak samo jak w harmonogramie głównym i zapisuje te same rekordy `CourseMeeting`.

### Portal WWW

Portal WWW docelowo pokazuje harmonogram zalogowanemu studentowi. Harmonogram jest inny dla każdego studenta, bo wynika z kursów i grup, do których student należy.

Portal pokazuje zapisane/opublikowane spotkania, w tym spotkania `Cancelled` i `Rescheduled` jako historię zmian. Harmonogram nie jest publiczny bez logowania.

## Reguły czasu

Standardowy blok zajęć trwa 135 minut.

Domyślne bloki:

- 08:00-10:15
- 10:30-12:45
- 13:30-15:45
- 16:00-18:15
- 18:30-20:45

Przerwy:

- 10:15-10:30
- 12:45-13:30
- 15:45-16:00
- 18:15-18:30

Spotkanie może mieć dowolną długość po ręcznej edycji. Generator domyślnie używa bloków 135 minut, ale może utworzyć dłuższe spotkanie, jeśli jest to potrzebne dla końcówki rozliczenia czasu. Jeśli po podziale zostaje co najmniej 90 minut, generator tworzy osobne spotkanie. Jeśli zostaje mniej niż 90 minut, końcówka jest doklejana do poprzedniego spotkania.

Kafelki w kalendarzu mają precyzję minutową. Zmiany nie zapisują się automatycznie po przesunięciu kafelka; administrator zapisuje je batchowo przyciskiem `Zapisz`.

Godziny pracy kalendarza obejmują pełny zakres 00:00-24:00, mimo że generator preferuje standardowe bloki.

## Reguły dni tygodnia

Kursy z domyślnym trybem online są generowane głównie w soboty i niedziele oraz domyślnie używają sal `Clouda` i `Konferencja`.

Kursy stacjonarne są generowane od poniedziałku do piątku.

Administrator może ręcznie złamać regułę dni tygodnia. Backend powinien zwrócić ostrzeżenie, ale nie blokować zapisu z tego powodu. Kolizje sal, prowadzących, kursów i studentów pozostają blokujące.

## Dane domenowe

### DeliveryMode

Obecne tekstowe pola trybu realizacji są zastępowane relacją do słownika `DeliveryMode`.

Docelowo:

- `Course.DefaultDeliveryModeId`
- `Course.DefaultDeliveryMode`
- `CourseMeeting.DeliveryModeId`
- `CourseMeeting.DeliveryMode`

Usuwamy tekstowe:

- `Course.DefaultDeliveryMode`
- `CourseMeeting.DeliveryMode`

`OrderItem.DeliveryModeSnapshot` zostaje tekstowy, bo jest snapshotem zamówienia.

### Room

Dodajemy słownik sal zarządzany przez administratora.

Proponowany model:

```csharp
public class Room : Rekord
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public int Capacity { get; set; }
    public bool IsOnline { get; set; }
    public bool IsComputerRoom { get; set; }
    public bool AllowsConcurrentMeetings { get; set; }
    public bool IsActive { get; set; } = true;
    public int SortOrder { get; set; }
}
```

Początkowe sale:

- `C001`-`C030`
- `Clouda`
- `Konferencja`

Sale komputerowe na start:

- `C005`
- `C007`
- `C017`
- `C025`

`Clouda` i `Konferencja`:

- `IsOnline = true`
- `AllowsConcurrentMeetings = true`
- ignorują wyłącznie kolizję sali
- nadal obowiązują kolizje prowadzącego, kursu i studentów

Pozostałe sale mają `AllowsConcurrentMeetings = false`, więc w jednej sali może być tylko jedno aktywne spotkanie w danym czasie.

### SubjectDelivery

Dodajemy informację, czy dana forma realizacji wymaga sali komputerowej.

```csharp
public bool RequiresComputerRoom { get; set; }
```

Wymóg sali komputerowej dotyczy doboru sal stacjonarnych. Dla kursów online generator preferuje sale online.

### Course

`Course.StartDate` i `Course.EndDate` są ustawiane z terminu rozpoczęcia i zakończenia semestru.

`Course.TotalDurationMinutes` nadal powinno być sumą `CourseDelivery.DurationMinutes`.

Tryb kursu wynika z `Course.DefaultDeliveryModeId`.

### CourseDelivery

`CourseDelivery` pozostaje źródłem informacji o tym, jaka część kursu ma zostać zrealizowana i ile minut trwa.

Generator tworzy spotkania na podstawie `CourseDelivery.DurationMinutes`, a nie ręcznie wpisanej liczby spotkań.

Spotkania muszą być przypięte do `CourseDelivery`, ponieważ typ spotkania wynika z formy realizacji przedmiotu/kursu.

### CourseMeeting

Docelowy model:

```csharp
public class CourseMeeting : Rekord
{
    public int Id { get; set; }

    public int CourseId { get; set; }
    public Course? Course { get; set; }

    public int CourseDeliveryId { get; set; }
    public CourseDelivery? CourseDelivery { get; set; }

    public int RoomId { get; set; }
    public Room? Room { get; set; }

    public int LecturerId { get; set; }
    public Lecturer? Lecturer { get; set; }

    public int DeliveryModeId { get; set; }
    public DeliveryMode? DeliveryMode { get; set; }

    public DateTime StartAt { get; set; }
    public DateTime EndAt { get; set; }

    public CourseMeetingStatus Status { get; set; } = CourseMeetingStatus.Scheduled;

    public string CancellationReason { get; set; } = string.Empty;
    public string ChangeReason { get; set; } = string.Empty;

    public int? RescheduledFromMeetingId { get; set; }
    public CourseMeeting? RescheduledFromMeeting { get; set; }
    public ICollection<CourseMeeting> RescheduledMeetings { get; set; } = new List<CourseMeeting>();

    public string Topic { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
}
```

Usuwamy albo przestajemy używać:

- `Location` - zastąpione przez `RoomId`
- `MeetingType` - wynika z `CourseDelivery.CourseDeliveryForm`
- tekstowe `DeliveryMode`

`Topic` i `Notes` zostają w modelu, ale panel administratora harmonogramu ich nie edytuje. Docelowo będą obsługiwane przez panel prowadzącego.

Kafelek spotkania dla studentów pokazuje na początku:

- tytuł kursu,
- imię i nazwisko prowadzącego,
- salę.

### CourseMeetingStatus

Docelowe statusy:

```csharp
public enum CourseMeetingStatus
{
    Scheduled = 0,
    Cancelled = 1,
    Completed = 2,
    Rescheduled = 3
}
```

`Completed` ustawia backend. Spotkanie z przeszłości, które zostanie anulowane, ma status `Cancelled`, a nie `Completed`.

`Cancelled` i `Rescheduled` są ignorowane przy walidacji kolizji.

`Cancelled` pozostaje widoczne jako przekreślony kafelek. `Rescheduled` też pozostaje widoczne, ale powinno mieć delikatnie inny styl, np. przekreślenie plus oznaczenie przełożenia.

### Historia przełożeń

Przełożenie spotkania tworzy historię:

1. Stare spotkanie dostaje status `Rescheduled`.
2. Nowe spotkanie dostaje status `Scheduled`.
3. Nowe spotkanie wskazuje `RescheduledFromMeetingId = oldMeeting.Id`.
4. Powód przełożenia trafia do `ChangeReason`.

Przesunięcie kafelka w trybie edycji również tworzy historię po zapisie, jeśli dotyczy już zapisanego spotkania.

## Grupy i studenci

### StudentGroup

`StudentGroup` reprezentuje grupę kierunkową, np. `GRP 159 INF STACJONARNIE`.

Proponowany model:

```csharp
public class StudentGroup : Rekord
{
    public int Id { get; set; }
    public string Code { get; set; } = string.Empty;
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public int? CurrentSemesterNumber { get; set; }
    public string Notes { get; set; } = string.Empty;
}
```

Informacja o trybie kursu nadal wynika z `Course.DefaultDeliveryModeId`, nie z grupy.

### CourseGroup

`CourseGroup` reprezentuje realizację kursu dla jednej lub wielu grup studenckich. Jeden kurs może być współdzielony przez kilka grup, a spotkanie jest wtedy jedno wspólne.

Proponowany model:

```csharp
public class CourseGroup : Rekord
{
    public int Id { get; set; }
    public int CourseId { get; set; }
    public Course? Course { get; set; }
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
}
```

Relacja do grup kierunkowych:

```csharp
public class CourseGroupStudentGroup : Rekord
{
    public int Id { get; set; }
    public int CourseGroupId { get; set; }
    public CourseGroup? CourseGroup { get; set; }
    public int StudentGroupId { get; set; }
    public StudentGroup? StudentGroup { get; set; }
}
```

### CourseGroupMember

`CourseGroupMember` reprezentuje studenta przypisanego do realizacji kursu. Rekordy istnieją już przed zakupami, np. dla studentów, którzy zdali poprzedni semestr. Studenci, którzy dokupią kurs później, mogą zostać dopisani, ale ich późniejsze dołączenie nie zawsze da się uwzględnić w już zaplanowanym harmonogramie.

Proponowany model:

```csharp
public class CourseGroupMember : Rekord
{
    public int Id { get; set; }
    public int CourseGroupId { get; set; }
    public CourseGroup? CourseGroup { get; set; }

    public string UserId { get; set; } = string.Empty;
    public User? User { get; set; }

    public int? EnrollmentId { get; set; }
    public Enrollment? Enrollment { get; set; }

    public bool IsActive { get; set; } = true;
    public bool ImportedFromStudentGroup { get; set; }
}
```

Walidacja konfliktów studentów zawsze korzysta z aktywnych `CourseGroupMember`.

## Walidacja kolizji

Kolizja blokuje zapis, jeśli dotyczy aktywnych spotkań, czyli takich, które nie są `Cancelled` ani `Rescheduled`.

Zakresy czasu nachodzą na siebie, jeśli:

```text
existing.StartAt < new.EndAt && new.StartAt < existing.EndAt
```

Blokujące kolizje:

- sala, jeśli `Room.AllowsConcurrentMeetings = false`,
- prowadzący,
- kurs,
- aktywny student przez `CourseGroupMember`.

Nieblokujące ostrzeżenia:

- spotkanie w dzień wolny,
- złamanie reguły dni tygodnia dla online/stacjonarnych,
- ręczne odstępstwo od preferowanych bloków.

Kolizja pojemności sali blokuje zapis. Jeśli `Room.Capacity` jest mniejsze niż liczba aktywnych `CourseGroupMember` dla `CourseGroup`, backend zwraca komunikat z nazwą sali, pojemnością i wymaganą liczbą miejsc.

Zapis batchowy jest transakcyjny. Jeśli jedna zmiana ma konflikt, backend nic nie zapisuje. Frontend nie usuwa lokalnych zmian, tylko pokazuje listę konfliktów i pozwala administratorowi poprawić plan.

## Dni wolne

Dodajemy słownik dni wolnych zarządzany przez administratora.

Proponowany model:

```csharp
public class ScheduleHoliday : Rekord
{
    public int Id { get; set; }
    public DateOnly Date { get; set; }
    public string Name { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
}
```

Dni wolne dotyczą całej uczelni, online i stacjonarnych tak samo.

Generator zawsze omija dni wolne. Ręczna edycja może zapisać spotkanie w dzień wolny, ale frontend powinien pokazać ostrzeżenie.

## Parametry systemowe

Dodajemy parametry:

```text
schedule.defaultMeetingDurationMinutes = 135
schedule.minimumRemainderMeetingMinutes = 90
schedule.defaultRecurrenceWeeks = 2
```

Bloki godzinowe mogą początkowo być stałą w kodzie generatora. Docelowo można przenieść je do konfiguracji lub słownika.

## Generator

Są dwa generatory:

- generator główny dla wybranych kursów w semestrze,
- generator dla jednego kursu.

Generator działa tylko po wybraniu semestru. Administrator wybiera kursy checkboxami.

Generator tworzy tylko brakujące spotkania. Nie przebudowuje całego planu, żeby nie niszczyć ręcznych zmian administratora.

Jeśli administrator ma niezapisane zmiany lokalne, generator może je jeszcze przesuwać. Po zapisaniu zmian generator nie powinien przesuwać zapisanych spotkań.

Generator:

1. Pobiera kursy z wybranego semestru.
2. Dla każdego kursu pobiera `CourseDelivery`.
3. Dla każdego `CourseDelivery` liczy brakujące minuty.
4. Rozbija brakujące minuty na spotkania.
5. Traktuje każdą formę realizacji osobno, np. wykład osobno, projekt osobno.
6. Tworzy serie co `schedule.defaultRecurrenceWeeks`.
7. Startuje od pierwszego pasującego dnia po `Course.StartDate`.
8. Dobiera prowadzących naprzemiennie z przypisanych `CourseDeliveryLecturers`.
9. Dobiera salę po typie, pojemności i dostępności.
10. Omija dni wolne.
11. Sprawdza kolizje.

Dla kursów online:

- wykłady domyślnie idą do `Clouda`,
- ćwiczenia/projekty domyślnie idą do `Konferencja`,
- generowanie preferuje sobotę i niedzielę.

Dla kursów stacjonarnych:

- generator dobiera zwykłe sale albo sale komputerowe, jeśli `SubjectDelivery.RequiresComputerRoom = true`,
- generowanie preferuje poniedziałek-piątek.

Dobór sal:

- sala musi być aktywna,
- sala musi spełniać wymóg komputerowy, jeśli dotyczy,
- sala musi mieć wystarczającą pojemność,
- sala musi być wolna, chyba że `AllowsConcurrentMeetings = true`.

## API

Proponowane endpointy intranetu:

```text
GET    /api/schedule/weeks?semesterId=...&weekStartUtc=...&courseIds=...&lecturerIds=...&roomIds=...&statuses=...
GET    /api/schedule/courses?semesterId=...
GET    /api/schedule/courses/{courseId}
POST   /api/schedule/save
POST   /api/schedule/generate
POST   /api/schedule/courses/{courseId}/generate
POST   /api/schedule/conflicts/preview
```

Słowniki:

```text
GET    /api/rooms
GET    /api/rooms/{id}
POST   /api/rooms
PUT    /api/rooms/{id}
DELETE /api/rooms/{id}

GET    /api/schedule-holidays
GET    /api/schedule-holidays/{id}
POST   /api/schedule-holidays
PUT    /api/schedule-holidays/{id}
DELETE /api/schedule-holidays/{id}
```

Grupy:

```text
GET    /api/student-groups
GET    /api/course-groups?courseId=...
POST   /api/course-groups
PUT    /api/course-groups/{id}
POST   /api/course-groups/{id}/members/import
POST   /api/course-groups/{id}/members
DELETE /api/course-groups/{id}/members/{memberId}
```

## Frontend

Nowe foldery:

```text
Frontend/Sklep.Intranet.Frontend/src/features/schedule
Frontend/Sklep.Intranet.Frontend/src/features/rooms
Frontend/Sklep.Intranet.Frontend/src/features/schedule-holidays
Frontend/Sklep.Intranet.Frontend/src/features/student-groups
Frontend/Sklep.Intranet.Frontend/src/features/course-groups
```

Nowe strony:

```text
SchedulePage
RoomsPage
ScheduleHolidaysPage
StudentGroupsPage
CourseGroupsPage
```

`SchedulePage`:

- ekran wyboru `Harmonogram główny` / `Harmonogram kursów`,
- wymagany wybór semestru,
- kalendarz tygodniowy,
- dynamiczne kafelki,
- tryb edycji,
- modal edycji spotkania,
- panel filtrów,
- generator,
- zapis batchowy,
- panel konfliktów.

Modal spotkania dla administratora:

- data,
- godzina startu,
- godzina końca,
- sala,
- prowadzący,
- forma realizacji jako informacja wynikająca z `CourseDelivery`,
- status,
- powód anulowania lub przełożenia.

Administrator nie edytuje `Topic` i `Notes`.

## Testy

Wymagane testy backendowe:

- konflikt sali dla zwykłych sal blokuje zapis,
- `Clouda` pozwala na wiele spotkań w tym samym czasie,
- `Konferencja` pozwala na wiele spotkań w tym samym czasie,
- konflikt prowadzącego blokuje zapis również dla spotkań online,
- konflikt kursu blokuje zapis,
- konflikt aktywnego `CourseGroupMember` blokuje zapis,
- `Cancelled` i `Rescheduled` są ignorowane przy kolizjach,
- pojemność sali blokuje zapis,
- generator omija dni wolne,
- generator wybiera salę komputerową dla `RequiresComputerRoom`,
- generator tworzy tylko brakujące spotkania,
- generator nie przesuwa zapisanych zmian administratora,
- zapis batchowy jest transakcyjny,
- przełożenie tworzy historię przez `RescheduledFromMeetingId`,
- backend ustawia `Completed` dla zakończonych spotkań.

## Powiązanie z dziennikiem i ocenami

Harmonogram powinien przygotować model pod przyszły moduł dziennika i ocen.

Oceny będą wystawiane przez prowadzących w osobnym panelu prowadzącego. Prowadzący widzi wszystko w kursie, do którego jest przypisany.

Kierunek docelowy:

- oceny są przypisane do `CourseGroupMember`,
- istnieją oceny cząstkowe,
- istnieje ocena końcowa,
- ECTS jest powiązane z kursem/przedmiotem i trafia do widoku ocen studenta,
- student widzi własne kursy, oceny i liczbę ECTS w osobnej zakładce `Oceny`.

Osobny dokument dla tego modułu można przygotować później jako `DziennikIOceny.md`.

## Etapy wdrożenia

### Etap 1 - fundament danych ✅

- ✅ Migracja `DeliveryMode` ze stringów na FK.
- ✅ Dodanie `Room` z relacją do `CourseMeeting`.
- ✅ Seed sal `C001`-`C030`, `Clouda`, `Konferencja` (z `IsComputerRoom`, `AllowsConcurrentMeetings`).
- ✅ Dodanie `SubjectDelivery.RequiresComputerRoom` (backend + frontend w `SubjectForm`).
- ✅ Zmiana `CourseMeeting`: `RoomId` (wymagane), `CourseDeliveryId` (wymagane), `DeliveryModeId` (wymagane), `ChangeReason`.
- ✅ Usunięcie `CourseMeetingType`, `Location`, tekstowego `DeliveryMode`.
- ✅ Rozszerzenie statusów spotkania (`Scheduled`, `Cancelled`, `Completed`, `Rescheduled`).
- ✅ Dodanie `ScheduleHoliday`.
- ✅ Migracja `20260513074212_AddScheduleFoundationRooms`.

### Etap 2 - grupy ✅

- ✅ Dodanie `StudentGroup`, `StudentGroupMember`.
- ✅ Dodanie `CourseGroup`.
- ✅ Dodanie `CourseGroupStudentGroup`.
- ✅ Dodanie `CourseGroupMember` z `ImportedFromStudentGroup`, `ExcludedFromStudentGroupSync`, `ExcludedFromEnrollmentSync`, `Source`.
- ✅ `StudentGroupsController` + pełne UI (formularz, tabela, filtry, picker członków).
- ✅ `CourseGroupsController` + pełne UI (formularz, tabela, filtry, picker członków, picker grup studenckich).
- ✅ Seed data dla grup studenckich, członków grup, grup kursowych.

### Etap 3 - słowniki ✅

- ✅ `RoomRepository` / `IRoomRepository`, `RoomService` / `IRoomService`, rejestracja DI.
- ✅ `RoomsController`: CRUD (`GET/POST /api/rooms`, `GET/PUT/DELETE /api/rooms/{id}`) oraz `POST /api/rooms/normalize-sort-order`, `POST /api/rooms/{id}/move-sort-up`, `POST /api/rooms/{id}/move-sort-down` (Admin).
- ✅ `RoomDto`, `CreateRoomRequest`, `UpdateRoomRequest` w `Sklep.Models`.
- ✅ Frontend `features/rooms` + `RoomsPage`, nawigacja w grupie `Slowniki` (`#rooms`).
- ✅ Unikalny `SortOrder` przy zapisie (backend + walidacja w formularzu).
- ✅ `ScheduleHolidayRepository` / `IScheduleHolidayRepository`, `ScheduleHolidayService` / `IScheduleHolidayService`, rejestracja DI.
- ✅ `ScheduleHolidaysController`: CRUD pod trasami `api/scheduleholidays` (domyślna konwencja ASP.NET; w `harmonogram.md` sekcja API nadal opisuje docelowy kształt `schedule-holidays`).
- ✅ `ScheduleHolidayDto`, `CreateScheduleHolidayRequest`, `UpdateScheduleHolidayRequest` w `Sklep.Models`.
- ✅ Frontend `features/schedule-holidays` + `ScheduleHolidaysPage`, nawigacja (`#schedule-holidays`).

### Etap 4 - API harmonogramu ✅

- ✅ `IScheduleRepository` / `ScheduleRepository` (tydzień, kursy, snapshot semestru, metadane sal, zapis batchowy z historią przełożeń).
- ✅ `IScheduleService` / `ScheduleService` (walidacja FK, symulacja kolizji, ostrzeżenia).
- ✅ `ScheduleOverlapValidator` (sala, prowadzący, kurs, studenci, pojemność; ignoruje `Cancelled`/`Rescheduled` w symulacji).
- ✅ `ScheduleController` pod `api/schedule`: `GET weeks`, `GET courses`, `GET courses/{id}`, `POST conflicts/preview`, `POST save` (rola `Admin`).
- ✅ `CourseMeetingsCompletionHostedService` — okresowe ustawianie `Completed` dla zakończonych spotkań `Scheduled`.
- ✅ Rejestracja DI w `DependencyInjectionFactory`.

### Etap 5 - UI harmonogramu ✅

- ✅ Pozycja `Harmonogram` w grupie `Program` (`#schedule`, rola `Admin`).
- ✅ Ekran wejścia: wybór semestru, dwa kafelki (główny / kursy).
- ✅ Harmonogram główny: tydzień (pon–niedz. od lokalnego poniedziałku), `GET /schedule/weeks`, filtry API + filtr trybu na widoku.
- ✅ Harmonogram kursu: lista kursów semestru, `GET /schedule/courses/{id}`.
- ✅ Tryb edycji, diff do `POST /schedule/save`, `POST /schedule/conflicts/preview`, obsługa `409`.
- ✅ Modal spotkania (sala, prowadzący, czas, forma z `CourseDelivery`, status, powody).
- ✅ Panel konfliktów / ostrzeżeń z odpowiedzi walidacji.

### Etap 6 - generator ⬅️ NASTĘPNY

- Generator kursu.
- Generator główny dla wybranych kursów.
- Dobór sal.
- Dobór prowadzących naprzemiennie.
- Omijanie dni wolnych.
- Tworzenie tylko brakujących spotkań.

### Etap 7 - portal WWW

- Harmonogram zalogowanego studenta.
- Widok spotkań kursu.
- Widoczność `Cancelled` i `Rescheduled`.

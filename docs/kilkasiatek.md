# Wiele siatek czasowych w harmonogramie (widok semestralny)

Specyfikacja i uzasadnienie scalania jest zgodna z implementacją w:

- [`Frontend/Sklep.Intranet.Frontend/src/features/schedule/utils/mergeTimeGridCalendars.ts`](../Frontend/Sklep.Intranet.Frontend/src/features/schedule/utils/mergeTimeGridCalendars.ts) — unia kolumn po dacie kalendarza i opcjonalne deduplikowanie `meeting.id` przy zlewaniu wielu odpowiedzi.
- [`Frontend/Sklep.Intranet.Frontend/src/features/schedule/hooks/useSchedulePage.ts`](../Frontend/Sklep.Intranet.Frontend/src/features/schedule/hooks/useSchedulePage.ts) — ładowanie wielu kalendarzy i `GET /schedule/range` (w widoku semestralnym **bez** `timeGridIds` w zapytaniu; filtrowanie po siatce tylko w UI).


## Cele

1. **Wspólny widok dla wielu siatek** — użytkownik może zaznaczyć dowolną liczbę aktywnych siatek w filtrze (np. weekend + tylko środy *oraz* zajęcia stacjonarne tego samego dnia tygodnia) i widzieć **jedną** oś czasu oraz **jedno** zbiorcze ustawienie kolumn dni dla semestru.
2. **Brak dublowania kafelków** — jedno zaplanowane spotkanie w bazie (`Meeting.Id`) pojawia się dokładnie raz, nawet gdy zakres kilku siatek pokrywa ten sam dzień i godzinę wizualnie.
3. **Unia kolumn dni** — kolumny to **wszystkie dni nauczania** ze wszystkich wybranych siatek (po złączeniu kalendarzy). Jeśli dwa warianty definiują ten sam konkretny dzień akademicki (ta sama data), w siatce jest **jedna** kolumna na tę datę (np. zbiór pn–so obejmuje pn–pt z jednego wariantu i sobotę z drugiego bez powielania poniedziałku–piątku).
4. **Edycja bez zmiany modelu** — kafelki spotkań zachowują się jak dotąd: modal, przesuwanie DnD, walidacja, zapis. Spotkanie ma nadal przypisaną **jedną** `TimeGridId` w danych; widok scalony tylko agreguje kolumny z wielu siatek **oraz** filtruje listę spotkań „należy do którejkolwiek z wybranych siatek".

## Nie cele (na razie)

- Oddzielne porównanie dwóch wariantów „obok siebie” (split screen) — można dodać później.
- Jedna wizualna siatka z **różnymi** zestawami reguł dla różnych kolumn bez wspólnej osi godzin — obecnie oś godzin pozostaje wspólna (jak przy jednej siatce).

## Dane i API

### Spotkania

- Widok semestralny: `GET /schedule/range` bez `timeGridIds` — filtrowanie po siatce tylko w UI (`rowsWithMainFilters`). Query z `timeGridIds` usuwałby spotkania z `TimeGridId = NULL`; tygodnie / Lista nadal używa `weeks` z `timeGridIds`.
- **Dedup po stronie aplikacji** — jeśli w przyszłości pojawi się łączenie kilku osobnych odpowiedzi API lub kilku źródeł list, przed wyświetleniem stosuje się zbiór unikalnych identyfikatorów **`meeting.id`**.

### Kolumny dni

- Front pobiera osobno kalendarz semestralny każdej wybranej siatki: `GET /timegrids/{id}/semesters/{semesterId}/calendar`.
- Wyniki są **scalane**:

  | Krok | Opis |
  |------|------|
  | Klucz dnia | Ciąg `yyyy-MM-dd` wyciągnięty z pola `column.date`. |
  | Collizja tej samej daty z dwóch siatek | Jedna kolumna; pola `rangeName` (alternatywy zapisów) są łączone (np. ` • `); etykieta nagłówka jest budowania od świeżego formatu dnia + opcjonalny dopisek zakresu. |
  | Kolejność | Sortowanie kolumn według daty rosnąco. |

- Kafelek jest przypisywany do kolumny, gdy **`StartAt`** tworzy ten sam dzień kalendarzowy co pole kolumny — najpierw wg **czasu lokalnego** przeglądarki (`formatDayKey`), a przy braku dopasowania wg **UTC** (`formatUtcCalendarDayKey`), żeby trafić przy rozjazdzie znaczników czasu między API a przeglądarką.

### Tryb bez wybranej siatki

- Gdy żadna siatka nie jest wybrana w filtrze, widok „Siatka” pozostaje **tygodniowy** jak dotąd (nawigacja tydzień ↔ tydzień).

## Reguły produktowe (Krótko)

1. Wybór **co najmniej jednej** siatki w trybie Siatka włącza **widok semestralny** z osią dni zsyntetyzowaną jak wyżej (nie pojedynczy tydzień).
2. Wiele siatek: widok nadal jest **siatką**, nie jest wymuszana lista jak wcześniej.
3. Współdzielenie tej samej **daty–godziny slotu**: dwa **różne** spotkania (różne `id`) nadal są dwoma kafelkami; jedno spotkanie nigdy nie jest duplikowane przy scalaniu.
4. Etykieta nagłówka panelu (`semesterGridSummary`): nazwa zbiorcza dla wielu siatek, np. `Siatki: alpha, beta`.

## Rozszerzenia backendu (opcjonalnie na później)

- Dedykowany endpoint „scalony kalendarz + przycięte spotkania” mógłby przenieść logikę unii dat i filtrowania na serwer dla mniejszego kosztu i powtarzalności. Obecnie wystarcza front + istniejące `range`/`calendar`.

# Aplikacja mobilna BestShop / Sklep Kursy

## Czy Expo + React Native ma sens?

Tak. Aplikacja mobilna w React Native na Expo jest możliwa i pasuje do tego projektu, bo backend portalu już wystawia API HTTP z JWT:

- publiczne kursy: `GET /api/courses/public`
- szczegóły kursu: `GET /api/courses/public/{id}`
- kategorie: `GET /api/categories`
- logowanie portalu: `POST /api/auth/login`
- aktualny użytkownik: `GET /api/auth/me`
- checkout: `POST /api/orders/checkout`
- moje kursy studenta: `GET /api/enrollments/me`
- profil kupującego: `POST /api/buyer-profile/me`

Najlepiej potraktować apkę mobilną jako kolejnego klienta portalu, nie jako kopię intranetu. Intranet zostaje panelem administracyjnym webowym.

## Status

Etapy MVP 0–8 są zrobione. Aplikacja w `Frontend/Sklep.Mobile` jest pełnym klientem portalu: katalog, natywny koszyk, web-login z deep linkiem, checkout demo, LMS studenta, plan zajęć, powiadomienia, aktualności i strefa wykładowcy.

Kolejny krok to informacja architektoniczna pełnej aplikacji, a nie dalsze poszerzanie MVP:

- start zawsze na **Home**,
- **Moje kursy** jako druga zakładka (widoczna dla konta studenta),
- **Koszyk** dostępny tylko w kontekście Sklepu — w dolnym pasku zastępuje zakładkę **Plan**.

Rejestracja, logowanie i intranet nadal zostają w webie. Home zbiera to, co już działa w aplikacji, zamiast chować funkcje tylko w Profilu.

## Założenia MVP

Pierwsza wersja mobilki powinna obsłużyć:

1. Listę kursów.
2. Filtrowanie po kategoriach, promowane i wyszukiwarka.
3. Szczegóły kursu.
4. Natywny koszyk w aplikacji.
5. Przekierowanie do webowego logowania.
6. Powrót z logowania webowego do aplikacji przez deep link.
7. Checkout zalogowanego użytkownika z natywnego koszyka.
8. Przydzielenie widoku w aplikacji na podstawie ról zwróconych przez portal/API.
9. Ekran "Moje kursy" dla konta studenckiego.

Mobilka ma działać także dla kupujących przed zakupem, ale pełny kontekst użytkownika ma zostać ustawiony dopiero po zalogowaniu, na takiej samej zasadzie jak w `Sklep.PortalWWW`: aplikacja pobiera aktualnego użytkownika, role i na tej podstawie pokazuje odpowiedni widok.

Konto `Student` nie jest tylko kontem do oglądania kursów. Student może ze swojego konta dokupić kolejny kurs z natywnego koszyka. Backend checkoutu potrafi rozwiązać kontekst kupującego z profilu studenta, więc aplikacja mobilna nie może blokować zakupu tylko dlatego, że konto ma widok studenta.

Nie zaczynałbym od przenoszenia całego procesu rejestracji, logowania, profilu kupującego i administracji do natywnych ekranów. Rejestracja i logowanie zostają w webie, bo docelowo ma to być gotowe pod Microsoft 365 / Azure AD. Profil kupującego można otwierać w webie albo dodać po MVP.

## Najważniejsza decyzja: webowe logowanie

Samo otwarcie strony `http://localhost:8080/#login` z aplikacji mobilnej nie wystarczy, jeśli aplikacja ma po powrocie wywoływać API jako zalogowany użytkownik.

Obecnie frontend webowy po zalogowaniu zapisuje JWT w `localStorage`. Aplikacja mobilna nie ma dostępu do `localStorage` przeglądarki, więc trzeba dorobić most logowania.

### Rekomendowany wariant

Użyć webowego formularza logowania, ale po sukcesie przekazać do aplikacji jednorazowy kod, a nie JWT w URL.

Proponowany flow:

1. Aplikacja mobilna generuje `state` oraz `codeVerifier`.
2. Aplikacja otwiera web-login:

   ```text
   https://twoja-domena.pl/#login?mobile=1&redirect_uri=sklepkursy://auth/callback&state=LOSOWY_STATE
   ```

3. Użytkownik loguje się w webowym formularzu.
4. Web po zalogowaniu woła nowy endpoint API:

   ```http
   POST /api/auth/mobile-login-ticket
   Authorization: Bearer <jwt-z-web-logowania>
   ```

5. API tworzy jednorazowy, krótko ważny kod, np. ważny 60 sekund.
6. Web robi redirect:

   ```text
   sklepkursy://auth/callback?code=JEDNORAZOWY_KOD&state=LOSOWY_STATE
   ```

7. Aplikacja odbiera deep link, sprawdza `state` i wymienia kod na sesję:

   ```http
   POST /api/auth/mobile-login-exchange
   {
     "code": "JEDNORAZOWY_KOD",
     "codeVerifier": "..."
   }
   ```

8. API zwraca obecny `AuthResponse`:

   ```ts
   {
     token: string;
     expiresAtUtc: string;
     user: CurrentUser;
   }
   ```

9. Aplikacja zapisuje token w `expo-secure-store`.

Ten wariant jest bezpieczniejszy niż przekazywanie JWT bezpośrednio w deep linku, bo deep linki i URL-e potrafią trafić do historii, logów i narzędzi diagnostycznych.

### Wariant prostszy, ale mniej zgodny z wymaganiem

Zrobić natywny ekran logowania w Expo i wołać bezpośrednio:

```http
POST /api/auth/login
```

To jest technicznie najprostsze, ale nie spełnia założenia "rejestracja i logowanie zostają w webie" i gorzej przygotowuje projekt pod Microsoft 365 / Azure AD. Nie traktowałbym tego jako docelowej ścieżki, co najwyżej jako tymczasowe narzędzie developerskie.

## Proponowana struktura katalogów

```text
sklep-kursy/
  Frontend/
    Sklep.Mobile/
      app/
      src/
        api/
        auth/
        cart/
        courses/
        design/
        navigation/
      app.json
      package.json
      tsconfig.json
```

Nie mieszałbym kodu mobilki z istniejącymi frontendami Vite. Można kopiować typy i nazwy endpointów, ale React Native ma inne komponenty, storage, nawigację i obsługę obrazów.

## Stos technologiczny

Rekomendacja dla Expo:

- Expo z TypeScript.
- `expo-router` do nawigacji ekranami.
- `expo-secure-store` do przechowywania tokenu JWT.
- `expo-web-browser` albo `expo-auth-session` do otwierania webowego logowania.
- `axios` albo `fetch` do komunikacji z API.
- `@tanstack/react-query` do cache, loading/error states i odświeżania danych.
- `zustand` albo React Context do natywnego koszyka w aplikacji.
- `react-native-safe-area-context` dla bezpiecznych odstępów na iOS/Android.
- `react-native-reanimated` dopiero jeśli będą potrzebne płynniejsze animacje.

## Start projektu

Proponowana komenda:

```bash
cd /Users/michalwozniak/Proj/sklepKursy/sklep-kursy/Frontend
npx create-expo-app@latest Sklep.Mobile --template
cd Sklep.Mobile
npx expo install expo-secure-store expo-web-browser expo-linking react-native-safe-area-context
npm install axios @tanstack/react-query zustand
```

Potem uruchomienie:

```bash
npm run start
```

Na iOS Simulator backend Dockerowy powinien być dostępny jako:

```text
http://localhost:5128/api
```

Na fizycznym telefonie trzeba użyć adresu IP MacBooka w sieci lokalnej:

```text
http://ADRES_IP_MACBOOKA:5128/api
http://ADRES_IP_MACBOOKA:8080/#login
```

W produkcji API i web-login powinny działać po HTTPS.

## Konfiguracja deep link

W `app.json` mobilki ustawić schemat:

```json
{
  "expo": {
    "scheme": "sklepkursy",
    "ios": {
      "bundleIdentifier": "pl.bestshop.sklepkursy"
    },
    "android": {
      "package": "pl.bestshop.sklepkursy"
    }
  }
}
```

Callback logowania:

```text
sklepkursy://auth/callback
```

Dla Expo Go w dev może być potrzebny osobny redirect generowany przez Expo, dlatego flow logowania powinien mieć konfigurację przez zmienne środowiskowe:

```text
EXPO_PUBLIC_API_URL=http://localhost:5128/api
EXPO_PUBLIC_WEB_URL=http://localhost:8080
EXPO_PUBLIC_AUTH_REDIRECT_URI=sklepkursy://auth/callback
```

## Zmiany wymagane w webowym portalu

Aktualny web używa hash routing, np. `#login`. Trzeba rozszerzyć ekran logowania o tryb mobilny:

```text
#login?mobile=1&redirect_uri=sklepkursy://auth/callback&state=...
```

Po poprawnym logowaniu:

- zwykły użytkownik webowy zostaje w portalu jak teraz,
- użytkownik z parametrem `mobile=1` dostaje redirect do aplikacji,
- redirect powinien używać jednorazowego kodu, nie surowego JWT.

Do dopisania w portalu:

- parsowanie query parametrów z hasha,
- walidacja `redirect_uri`,
- wywołanie endpointu tworzącego jednorazowy ticket,
- komunikat błędu, jeśli aplikacja nie wróci z deep linka.

## Zmiany wymagane w API

Dodać endpointy tylko do portalu `Sklep.PortalWWW`, nie do intranetu:

```http
POST /api/auth/mobile-login-ticket
Authorization: Bearer <jwt>
```

Tworzy ticket dla aktualnego użytkownika. Ticket powinien mieć:

- losową wartość,
- krótki czas życia, np. 60 sekund,
- powiązanie z `userId`,
- powiązanie ze `state` lub challenge,
- flagę `UsedAtUtc`, żeby nie dało się użyć go drugi raz.

```http
POST /api/auth/mobile-login-exchange
Content-Type: application/json

{
  "code": "...",
  "codeVerifier": "..."
}
```

Zwraca ten sam typ co obecne logowanie:

```csharp
AuthResponseDto
```

Na start ticket można trzymać w tabeli SQL Server, bo projekt i tak używa EF Core oraz SQL Server. Cache w pamięci byłby prostszy, ale gubiłby sesje po restarcie API i gorzej skaluje się na kilka instancji.

## Sesja w aplikacji mobilnej

Obecny JWT wygasa po 12 godzinach. W MVP można przyjąć:

- token przechowywany w `expo-secure-store`,
- przy starcie aplikacji odczyt tokenu,
- wywołanie `GET /api/auth/me`,
- jeśli token wygasł albo API zwróci `401`, aplikacja czyści sesję i pokazuje przycisk logowania.

Docelowo warto dorobić refresh tokeny, bo 12 godzin bez odświeżania oznacza częste ponowne logowanie w aplikacji.

## Informacja architektoniczna

Dolny pasek zawsze startuje na **Home**. Czwarta pozycja jest kontekstowa: **Plan** albo **Koszyk**.

Poza Sklepem (student):

- Home
- Moje kursy
- Sklep
- Plan
- Profil

W Sklepie (ścieżki `/shop`, `/cart`, `/course/{id}`):

- Home
- Moje kursy
- Sklep
- Koszyk
- Profil

Gość i kupujący nie widzą Moich kursów ani Planu. Koszyk pojawia się u nich dopiero po wejściu w Sklep. Konto staff bez roli studenta/kupującego nie widzi Koszyka.

Ścieżki LMS (`/my-course/...`, `/tasks`, `/schedule`) nie włączają Koszyka.

Badge liczby sztuk: na zakładce Koszyk, gdy jest widoczna; na zakładce Sklep, gdy Koszyk jest schowany.

Po webowym logowaniu aplikacja wraca na Home, nie na Profil.

## Ekrany aplikacji

### Home

Dashboard zależny od roli, pionowy scroll, bez siatki widgetów z portalu WWW. Ten sam klimat co `#home` w `Sklep.PortalWWW`, ale natywny.

**Gość**

- powitanie i CTA logowania przez web,
- promowane kursy: `GET /api/courses/public?promoted=true`,
- skrót do Sklepu (bez `published-news` — endpoint wymaga auth).

**Kupujący**

- kafelki Sklep i Koszyk (liczba sztuk z natywnego koszyka),
- skróty: Sklep, Koszyk, profil kupującego w webie,
- promowane kursy; aktualności z `GET /api/portal/dashboard-content` po zalogowaniu.

**Student** (wymaga `portalZone === Student` dla endpointów LMS)

- powitanie z imieniem,
- kafelki: moje kursy (`GET /api/enrollments/me/program-courses-count` — kursy z zapisami w bieżącym semestrze akademickim wg dat / `IsCurrent`), zadania do zrobienia (`GET /api/enrollments/me/tasks?tab=pending`), nieprzeczytane powiadomienia (`GET /api/notifications/unread-count`),
- nadchodzące zajęcia z `GET /api/schedule/me/semesters` + `GET /api/schedule/me/range?scope=my`,
- lista 3–5 zadań pending,
- powiadomienia,
- aktualności z `GET /api/portal/dashboard-content`.

**Wykładowca / staff** (wymaga `portalZone === Employee` dla `/lecturer-courses`)

- skróty: kursy wykładowcy, Plan (jeśli przysługuje), Sklep, aktualności.

Home nie kopiuje intranetu i nie wymaga nowych endpointów poza tymi, które portal już wystawia.

### Tabs

- `Home` — zawsze pierwsza, zawsze start,
- `Moje kursy` — druga zakładka, tylko student,
- `Sklep` — katalog publiczny,
- `Plan` albo `Koszyk` — czwarta pozycja, zależnie od kontekstu,
- `Profil`.

### Sklep

Widok listy:

- wyszukiwarka,
- poziome chipy kategorii,
- przełącznik "Promowane",
- karta kursu z tytułem, kategorią, ceną, czasem trwania i miniaturą,
- CTA "Szczegóły".

### Szczegóły kursu

- obraz kursu,
- tytuł,
- kategoria,
- cena,
- daty,
- opis,
- wyróżniki: certyfikat, dofinansowanie, transkrypt,
- CTA "Dodaj do koszyka".

### Koszyk

- lista kursów,
- suma,
- usuwanie pozycji,
- CTA "Zaloguj i kup" dla niezalogowanego,
- CTA "Kupuję" dla zalogowanego.

Koszyk ma być natywny, czyli użytkownik wybiera kursy i widzi podsumowanie w aplikacji. Checkout też powinien startować z aplikacji, ale korzystać z tych samych endpointów portalu. Zakładka Koszyk jest dostępna dopiero w kontekście Sklepu.

### Plan

Tygodniowy / semestralny harmonogram: `GET /api/schedule/me/semesters` + `GET /api/schedule/me/range?scope=my` (opcjonalnie `GET /api/schedule/me/week` jako cienki wrapper). Widoczny jako zakładka poza Sklepem, dla konta studenta albo pracownika.

### Moje kursy

- jeśli brak sesji: ekran z przyciskiem logowania,
- jeśli konto nie jest Student: komunikat zgodny z API,
- jeśli Student: lista kursów z terminami.

### Profil

- dane `CurrentUser`,
- status ról,
- przycisk logowania/wylogowania,
- link do webowego profilu kupującego, jeśli profil nie jest jeszcze natywny,
- wejścia do zadań, ocen, planów studiów, powiadomień, aktualności i strefy wykładowcy.

Poza tabami pozostają ekrany stack: szczegóły kursu sklepowego, LMS kursu studenta (spotkania, zadania, oceny, dziennik), plany studiów, powiadomienia, aktualności, strefa wykładowcy, callback logowania i powrót z płatności.

## Checkout i płatności

Na MVP wystarczy obecny demo-flow, w którym zamówienie może zostać oznaczone jako opłacone przy checkout. Kod mobilki i API warto jednak układać tak, żeby później bez przepisywania ekranów podpiąć operatora płatności, np. Przelewy24 albo Stripe.

Praktycznie oznacza to:

- natywny koszyk i natywny ekran podsumowania zamówienia,
- jeden endpoint checkout dla aplikacji i portalu,
- status zamówienia rozdzielony od statusu płatności,
- miejsce na `paymentProvider`, `paymentSessionId`, `paymentRedirectUrl` i `paymentStatus`,
- możliwość otwarcia zewnętrznej strony płatności w przeglądarce systemowej,
- deep link powrotny do aplikacji po sukcesie/anulowaniu płatności,
- webhook po stronie API do potwierdzania płatności od operatora.

Dzięki temu obecny tryb demo zostaje prosty, ale model nie zamyka drogi do prawdziwych płatności online.

## Kierunek designu

Aplikacja ma być trochę ciemniejsza niż web, ale nie czarna i ciężka. Proponowany klimat: ciemny edukacyjny dashboard z mocnym kontrastem i jednym akcentem.

Paleta:

```text
background:      #101418
surface:         #171D23
surfaceRaised:   #202832
border:          #2C3642
textPrimary:     #F4F7FA
textSecondary:   #A9B4C0
muted:           #748191
accent:          #3DDC97
accentAlt:       #6EA8FE
danger:          #FF6B6B
warning:         #F4C95D
```

Zasady UI:

- dolna nawigacja, bez hamburgera,
- karty maksymalnie `8px` radius,
- dużo czytelnego odstępu, ale listy mają być skanowalne,
- przyciski CTA w kolorze `accent`,
- ceny i statusy kursów jako krótkie etykiety,
- formularze ciemne, z jasną ramką focus,
- obrazy kursów szerokie, nie jako małe dekoracje.

## Plan wdrożenia

1. Utworzyć `Frontend/Sklep.Mobile`.
2. Dodać konfigurację środowiskową `EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_WEB_URL`, `EXPO_PUBLIC_AUTH_REDIRECT_URI`.
3. Zbudować klienta API z obsługą Bearer token.
4. Dodać `AuthProvider`: odczyt/zapis tokenu, `GET /auth/me`, logout.
5. Zbudować listę kursów i szczegóły kursu.
6. Dodać natywny koszyk.
7. Dodać deep link `sklepkursy://auth/callback`.
8. Dopisać w webowym portalu tryb `mobile=1` dla loginu.
9. Dopisać w API ticket login flow.
10. Podpiąć checkout z obecnym demo-flow.
11. Przygotować kontrakt checkout/płatność pod późniejsze Przelewy24 albo Stripe.
12. Dodać ekran "Moje kursy".
13. Dopiero potem rozważyć natywne formularze profilu kupującego. Rejestracja i logowanie zostają w webie.

## Etapy wdrażania

Każdy etap ma być robiony zgodnie z ustalonymi założeniami z tego dokumentu. Nie zakładamy natywnej rejestracji ani natywnego formularza logowania, nie przenosimy intranetu do aplikacji i nie budujemy offline jako wymogu MVP. Mobilka jest klientem portalu: kursy można przeglądać przed logowaniem, a po zalogowaniu aplikacja pobiera konto, role i pokazuje właściwy widok.

Kryteria wspólne dla wszystkich etapów:

- zgodność z API portalu i istniejącym modelem ról,
- logowanie/rejestracja przez web z przygotowaniem pod Microsoft 365 / Azure AD,
- natywny koszyk i checkout startujący z aplikacji,
- obecny demo-flow płatności działa, ale kontrakt nie blokuje późniejszego Przelewy24 albo Stripe,
- tryb online wystarcza w MVP,
- konfiguracja przez zmienne środowiskowe, bez zaszywania adresów API w kodzie,
- rozwiązania mają być gotowe do późniejszego builda EAS, App Store i Google Play.

### Etap 0: Przygotowanie decyzji i środowiska

Cel: potwierdzić zakres MVP i przygotować repo pod mobilkę.

Zakres:

- zostawić mobilkę jako osobny projekt `Frontend/Sklep.Mobile`,
- ustalić adresy dev dla API i web-loginu,
- przygotować zmienne `EXPO_PUBLIC_API_URL`, `EXPO_PUBLIC_WEB_URL`, `EXPO_PUBLIC_AUTH_REDIRECT_URI`,
- potwierdzić schemat deep linka `sklepkursy://auth/callback`,
- ustalić identyfikatory aplikacji: `pl.bestshop.sklepkursy` dla iOS i Android,
- potwierdzić, że zakres nie obejmuje natywnej rejestracji, natywnego logowania, intranetu ani offline cache kursów.

Efekt końcowy: można uruchomić pustą aplikację Expo i połączyć ją konfiguracyjnie z lokalnym backendem.

### Etap 1: Szkielet aplikacji mobilnej

Cel: zbudować podstawę aplikacji bez logowania i bez checkoutu.

Zakres:

- utworzyć projekt Expo z TypeScript,
- dodać strukturę `api`, `auth`, `cart`, `courses`, `design`, `navigation`,
- skonfigurować dolne taby (historycznie MVP: `Kursy`, `Koszyk`, `Moje kursy`, `Profil`; docelowo: `Home`, `Moje kursy`, `Sklep`, `Plan`/`Koszyk`, `Profil`),
- dodać wspólny klient API,
- przygotować podstawowy theme i komponenty UI,
- przygotować aplikację od początku pod konfigurację dev/test/prod przez env.

Efekt końcowy: aplikacja startuje, ma nawigację i gotową warstwę do komunikacji z API.

### Etap 2: Katalog kursów

Cel: umożliwić kupującemu przeglądanie oferty przed zalogowaniem.

Zakres:

- lista kursów z `GET /api/courses/public`,
- szczegóły kursu z `GET /api/courses/public/{id}`,
- kategorie z `GET /api/categories`,
- wyszukiwarka, filtrowanie po kategoriach i przełącznik promowanych,
- ekran szczegółów z CTA "Dodaj do koszyka",
- brak wymogu logowania do przeglądania kursów.

Efekt końcowy: niezalogowany użytkownik może normalnie przeglądać kursy i budować intencję zakupu.

### Etap 3: Natywny koszyk

Cel: dodać koszyk działający w aplikacji.

Zakres:

- dodawanie kursów do koszyka,
- usuwanie pozycji,
- podsumowanie kwoty,
- pamięć koszyka lokalnie w aplikacji,
- rozróżnienie CTA dla niezalogowanego i zalogowanego użytkownika,
- brak przekierowania do webowego koszyka.

Efekt końcowy: użytkownik ma natywny koszyk i może przejść z niego do logowania albo checkoutu.

### Etap 4: Webowe logowanie i sesja mobilna

Cel: zalogować aplikację przez webowy portal, bez natywnego formularza logowania.

Zakres:

- obsługa otwarcia web-loginu z parametrami `mobile=1`, `redirect_uri`, `state`,
- dopisanie w portalu trybu mobilnego logowania,
- endpoint `POST /api/auth/mobile-login-ticket`,
- endpoint `POST /api/auth/mobile-login-exchange`,
- zapis JWT w `expo-secure-store`,
- odświeżenie sesji przez `GET /api/auth/me`,
- brak przekazywania JWT bezpośrednio w adresie deep linka.

Efekt końcowy: użytkownik loguje się w webie, wraca deep linkiem do aplikacji i aplikacja zna jego konto oraz role.

### Etap 5: Role i widoki po zalogowaniu

Cel: zachować logikę jak w `Sklep.PortalWWW`, czyli widok zależny od roli.

Zakres:

- pobranie `CurrentUser` po starcie aplikacji,
- rozpoznanie ról użytkownika,
- pokazanie odpowiednich stanów w `Profil`,
- obsługa konta kupującego przed zakupem,
- obsługa konta `Student` po zakupie lub przypisaniu kursu,
- komunikaty dla użytkownika bez dostępu do widoku studenta,
- brak założenia, że każdy zalogowany użytkownik jest studentem.

Efekt końcowy: aplikacja nie zakłada jednej roli użytkownika, tylko reaguje na dane zwrócone przez API.

### Etap 6: Checkout demo

Cel: pozwolić kupić kurs z natywnego koszyka przy obecnym demo-flow.

Zakres:

- wywołanie `POST /api/orders/checkout` z pozycji koszyka,
- obsługa sukcesu i błędu zamówienia,
- wyczyszczenie koszyka po sukcesie,
- pokazanie statusu zamówienia,
- możliwość złożenia zamówienia także z konta `Student`,
- zachowanie obecnego trybu oznaczania zamówienia jako opłacone,
- zostawienie miejsca w kontrakcie na późniejszy status płatności.

Efekt końcowy: da się przejść pełną ścieżkę: kursy, koszyk, logowanie, checkout, dostęp do kursu.

### Etap 7: Moje kursy i profil

Cel: dodać część posprzedażową.

Zakres:

- ekran "Moje kursy" z `GET /api/enrollments/me`,
- obsługa braku sesji,
- obsługa użytkownika bez roli `Student`,
- ekran profilu z danymi `CurrentUser`,
- wylogowanie i czyszczenie sesji,
- link do webowego profilu kupującego, jeśli nie jest jeszcze natywny,
- brak natywnej rejestracji w tym etapie.

Efekt końcowy: student widzi swoje kursy, a kupujący ma podstawowy profil i stan konta.

### Etap 8: Przygotowanie pod płatności online

Cel: nie wdrażać jeszcze operatora płatności, ale zostawić dobry kontrakt pod Przelewy24 albo Stripe.

Zakres:

- uporządkować status zamówienia i status płatności,
- przewidzieć pola `paymentProvider`, `paymentSessionId`, `paymentRedirectUrl`, `paymentStatus`,
- przygotować miejsce na redirect do operatora płatności,
- przygotować deep link powrotu po płatności,
- zaplanować webhook API od operatora.

Efekt końcowy: obecny demo-flow nadal działa, ale późniejsze podpięcie prawdziwych płatności nie wymaga przebudowy całej ścieżki.

### Etap 9: Build testowy Expo/EAS

Cel: sprawdzić aplikację poza lokalnym Expo Go.

Zakres:

- skonfigurować EAS,
- przygotować build testowy na Androida,
- przygotować build testowy na iOS, jeśli jest dostęp do konta Apple Developer,
- sprawdzić deep linki na fizycznym telefonie,
- sprawdzić komunikację z API przez adres IP, tunel albo testową domenę HTTPS,
- sprawdzić flow zgodny z założeniami: kursy bez logowania, web-login, role, koszyk, checkout.

Efekt końcowy: aplikację można testować na telefonach jako realny build, a nie tylko w trybie developerskim.

### Etap 10: Przygotowanie produkcji i sklepów

Cel: przygotować aplikację pod App Store i Google Play.

Zakres:

- postawić produkcyjny serwer i domenę HTTPS,
- skonfigurować produkcyjne adresy API oraz web-loginu,
- przygotować politykę prywatności i dane do listingów sklepów,
- skonfigurować ikony, splash screen i identyfikatory aplikacji,
- przygotować podpisywanie Androida i iOS,
- przetestować deep linki i powrót z logowania na produkcyjnej domenie,
- potwierdzić, że produkcyjny flow nadal korzysta z webowego logowania i natywnego koszyka.

Efekt końcowy: aplikacja jest gotowa do zgłoszenia do App Store i Google Play.

### Etap 11: Home i nowa IA

Cel: przejść z MVP na pełnego klienta portalu z dashboardem na starcie.

Zakres:

- start aplikacji na Home,
- Moje kursy jako druga zakładka,
- Koszyk tylko w kontekście Sklepu, w miejscu zakładki Plan,
- dashboard Home zależny od roli, zasilany istniejącymi endpointami portalu,
- powrót z web-loginu na Home.

Efekt końcowy: użytkownik zaczyna od Home, a Sklep i Koszyk są ścieżką zakupową, nie domyślnym widokiem studenta.

### Etap 12: Testy studenta, załączniki i deep linki powiadomień

Cel: domknąć braki LMS, których Home nie zastąpi.

Zakres:

- testy studenta (lista, podejście, wynik),
- załączniki plików przy oddawaniu zadań,
- deep linki z powiadomień do konkretnego kursu, zadania albo testu.

### Etap 13: Natywny profil kupującego

Cel: uzupełnić dane kupującego bez wychodzenia do przeglądarki, nadal bez natywnej rejestracji i logowania.

Zakres:

- odczyt i zapis `GET/POST /api/buyer-profile/me` w aplikacji,
- walidacja wymagana przed checkoutem,
- logowanie i rejestracja zostają w webie.

Prawdziwy operator płatności (Przelewy24, Stripe) zostaje osobną integracją na kontrakcie z Etapu 8. EAS, App Store i Google Play zostają w Etapach 9–10.

## Ustalone decyzje

1. Mobilka ma działać także dla kupujących przed zakupem. Po zalogowaniu ma działać jak `Sklep.PortalWWW`: pobrać użytkownika, role i przydzielić odpowiedni widok.
2. Rejestracja i logowanie zostają w webie. Flow ma być przygotowany pod późniejsze podpięcie Microsoft 365 / Azure AD.
3. Koszyk ma być natywny w aplikacji.
4. Na teraz wystarczy obecny demo-flow, ale checkout i model płatności mają być przygotowane pod późniejsze Przelewy24, Stripe lub innego operatora.
5. Tak, trzeba zakładać przyszłą integrację logowania z Microsoft 365 / Azure AD.
6. Wystarczy tryb online. Offline cache kursów nie jest wymagany w MVP.
7. Na start wystarczy testowy Expo/EAS build. Niedługo trzeba założyć środowisko produkcyjne z serwerem, HTTPS i konfiguracją pod App Store oraz Google Play.

## Ryzyka

- Web-login bez deep link callbacka nie zaloguje aplikacji natywnej.
- Przekazywanie JWT w URL byłoby szybkie, ale słabe bezpieczeństwowo.
- Fizyczny telefon nie zobaczy `localhost` MacBooka; trzeba używać IP w LAN albo tunelu.
- Produkcyjna aplikacja powinna używać HTTPS.
- App Store i Google Play będą wymagały stabilnej domeny, polityki prywatności, poprawnych deep linków oraz produkcyjnych identyfikatorów paczek.
- Token 12h bez refresh tokena będzie powodował częste wylogowania.
- Obecne API nie ma wersjonowania, więc zmiany endpointów webowych mogą łatwo zepsuć mobilkę.

## Decyzja rekomendowana

Robić Expo. MVP (etapy 0–8) jest zrobione. Pełna aplikacja startuje na Home, ma Moje kursy jako drugą zakładkę i pokazuje Koszyk tylko w kontekście Sklepu. Nie przenosić intranetu do aplikacji mobilnej. Rejestrację i logowanie zostawić w webie, żeby późniejsze Microsoft 365 / Azure AD nie wymagało przepisywania mobilki. Logowanie zrobić przez jednorazowy ticket wymieniany na JWT, a nie przez przekazanie tokenu w adresie deep linka.

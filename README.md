# sklep-kursy

BestShop — portal WWW, intranet, API, aplikacja mobilna (Expo) i baza SQL Server.

## Szybki start (Docker)

Działa na **Windows, Linux i macOS** (w tym MacBook z Apple Silicon). Nie trzeba instalować .NET ani Node — wszystko buduje się w kontenerach.

### Wymagania

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (uruchomiony przed startem)
- Docker Compose v2 (`docker compose`, nie stary `docker-compose`)

### Uruchomienie

W katalogu projektu:

```bash
cp .env.example .env
docker compose up -d --build
```

Mobilka (Expo) — w **drugim terminalu**, po `Application started` w API; wymaga [Node.js](https://nodejs.org/) 20+:

```bash
cd Frontend/Sklep.Mobile
cp .env.example .env
npm install
npm run start
```

Plik `.env` **nie jest w repozytorium** — hasła i klucze JWT trzymasz tylko lokalnie. Szablon to `.env.example`; skopiuj go **raz na każdej maszynie** (MacBook, PC). Bez `.env` Docker Compose nie wystartuje.

**macOS / Linux:** `cp .env.example .env`  
**Windows (CMD):** `copy .env.example .env`  
**Windows (PowerShell):** `Copy-Item .env.example .env`

**Pierwszy start trwa dłużej** (pobranie obrazów, build, migracje, seed ~700 kursów). Sprawdź postęp obu API:

```bash
docker compose logs -f intranet-api
# w drugim terminalu:
docker compose logs -f portal-api
```

Poczekaj na `Application started` w **intranet-api** i **portal-api**, potem odśwież http://localhost:8080. Sam kontener `Up` nie wystarczy — portal-api musi w logach wystartować bez błędów DI.

Na MacBooku (Terminal / iTerm) i na Windows (PowerShell / CMD) te same komendy `docker compose` działają identycznie — różni się tylko kopiowanie `.env` (patrz wyżej).

### MacBook + Windows (dwie maszyny)

Typowy workflow: rozwijasz na MacBooku, czasem `git pull` na PC i uruchamiasz tam aplikację z **własną lokalną bazą**.

| Co | MacBook | PC (Windows) |
|----|---------|----------------|
| Kod | `git pull` / `git push` | `git pull` — dostajesz te same zmiany |
| `.env` | Lokalny, poza gitem | **Osobny** plik — pull go nie nadpisuje |
| Baza SQL | Wolumen Docker `sklep-sqlserver-data` | **Osobny** wolumen — Twoje dane z PC zostają |
| Hasło SA | Z Twojego `.env` | Z Twojego `.env` (może być inne niż na Macu) |

**Pierwszy raz na nowej maszynie:**

```bash
copy .env.example .env          # Windows CMD (w katalogu projektu)
# lub: cp .env.example .env     # macOS / Linux
docker compose up -d --build
```

**Po pullu na drugiej maszynie** (`.env` i baza już istnieją):

```bash
git pull
docker compose up -d --build    # rebuild obrazów po zmianach w kodzie; baza bez zmian
```

Bazy **nie synchronizujesz przez git** — każdy komputer ma własną kopię demo z seedem albo Twoje lokalne zmiany. To zamierzone: pull aktualizuje kod, nie rusza danych.

Jeśli na PC masz już `.env` z wcześniejszej wersji, dopisz brakującą zmienną (np. `MSSQL_TEST_SA_PASSWORD`) — wzór w `.env.example`.

### Adresy po starcie

```text
Portal WWW:      http://localhost:8080
Intranet:        http://localhost:8081
Portal API:      http://localhost:5128/swagger
Intranet API:    http://localhost:5263/swagger
SQL Server:      localhost:1433
Mobilka (Expo):  Metro bundler — port w terminalu po npm run start (np. 8081/19000)
```

Aplikacja mobilna łączy się z **Portal API** (`5128`) i **portalem WWW** (`8080`) — patrz sekcja „Cały projekt: Docker + mobilka”.

### Logowanie testowe

Logowanie przyjmuje **login** albo **e-mail** (to samo konto).

| Gdzie | Profil | Login (przykład) | Hasło | Uwagi |
|-------|--------|------------------|-------|--------|
| Intranet | Administrator | `admin@sklep.local` | `Admin1234` | pełny dostęp administracyjny |
| Intranet | Pracownik | `employee@sklep.local` | `Employee1234` | sprzedaż, zapisy, studenci |
| Portal WWW / Mobile | Student | `student054@seed.local.pl` lub `student054` | `Seed1234` | profil studencki, „Moje kursy”, dokup kursu z koszyka |
| Portal WWW / Mobile | Kupujący | `customer054` lub `customer054@seed.local` | `Customer1234` | zakupy; po pierwszej opłacie powstaje osobne konto studenckie (mail w outbox) |

Zakres kont z seeda (indeks `001` … `400` / `100`):

```text
Studenci:  student001@seed.local.pl … student400@seed.local.pl   hasło: Seed1234
           (działa też skrót: student001 … student400)
Kupujący:  customer001 … customer100 @seed.local               hasło: Customer1234
```

**Przykłady do testów:** `student054` / `customer054` — ten sam schemat co pozostałe numery.

Portal: http://localhost:8080/#login  
Mobilka: przycisk logowania → web portal → powrót deep linkiem `sklepkursy://auth/callback` (w Expo Go może być `exp://…/--/auth/callback`).

### Cały projekt: Docker + mobilka

Backend i fronty WWW **nie** są w Expo — najpierw Docker, potem aplikacja mobilna na hoście.

#### 1. Stack WWW (wymagany dla mobilki)

W katalogu głównym repozytorium:

```bash
cp .env.example .env
docker compose up -d --build
docker compose logs -f portal-api   # do Application started
```

#### 2. Mobilka (Expo)

Wymagania na Macu / PC (poza Dockerem):

- [Node.js](https://nodejs.org/) 20 LTS (albo 22)
- npm (z Node)
- opcjonalnie: Xcode (symulator iOS) lub Android Studio (emulator); na telefonie — **Expo Go** w wersji **SDK 58** (albo development build)

```bash
cd Frontend/Sklep.Mobile
cp .env.example .env
npm install
npm run start
```

Domyślne adresy w `.env` (symulator na tym samym komputerze co Docker):

```text
EXPO_PUBLIC_API_URL=http://localhost:5128/api
EXPO_PUBLIC_WEB_URL=http://localhost:8080
EXPO_PUBLIC_AUTH_REDIRECT_URI=sklepkursy://auth/callback
```

Uruchomienie na wybranym urządzeniu:

```bash
npm run ios      # symulator iOS (macOS + Xcode)
npm run android  # emulator Android
# lub skan QR w terminalu Expo → Expo Go na telefonie
```

**Telefon fizyczny** (nie symulator): `localhost` wskazuje na telefon, nie na Maca. W `.env` podstaw IP komputera w LAN, np.:

```text
EXPO_PUBLIC_API_URL=http://192.168.1.50:5128/api
EXPO_PUBLIC_WEB_URL=http://192.168.1.50:8080
```

Telefon i komputer muszą być w tej samej sieci Wi‑Fi; Docker nadal na hoście z portami `8080` i `5128`.

**Konflikt portu 8081:** intranet WWW w Dockerze też używa `8081`. Jeśli Expo zgłosi zajęty port, wybierz inny w promptcie albo:

```bash
npx expo start --port 19000
```

Więcej szczegółów mobilki: `Frontend/Sklep.Mobile/README.md` i `docs/mobilka.md`.

#### Kolejność startu (skrót)

```text
1. docker compose up -d --build
2. poczekaj: intranet-api + portal-api → Application started
3. http://localhost:8080 — sprawdź portal w przeglądarce
4. cd Frontend/Sklep.Mobile && npm install && npm run start
5. zaloguj się w mobilce (web) jako student054 / Seed1234
```

### Baza danych

Przy **pierwszym** uruchomieniu powstaje **nowa, lokalna baza demo** (w wolumenie Docker na tej maszynie):

| Parametr | Skąd wartość |
|----------|----------------|
| Serwer   | `localhost,1433` |
| Baza     | `MSSQL_DATABASE` z `.env` (domyślnie `SklepDb`) |
| Użytkownik | `sa` |
| Hasło    | `MSSQL_SA_PASSWORD` z **Twojego** `.env` (szablon w `.env.example`) |

Dane testowe (kursy, użytkownicy) tworzy seed intranetu. **Osobna baza na każdej maszynie** — MacBook i PC nie współdzielą danych przez git.

### Pliki compose

| Plik | Co uruchamia |
|------|----------------|
| `docker-compose.yml` | Cała aplikacja (baza + 2 API + 2 fronty) |
| `docker-compose-db.yml` | Tylko SQL Server |

Tylko baza (np. do pracy w Visual Studio):

```bash
docker compose -f docker-compose-db.yml up -d
```

### Przydatne komendy

```bash
# status kontenerów
docker compose ps

# logi portalu / intranetu
docker compose logs -f portal-api
docker compose logs -f intranet-api

# zatrzymanie (dane zostają)
docker compose down

# zatrzymanie + usunięcie bazy i wolumenów (świeży start od zera)
docker compose down -v

# rebuild po zmianach w kodzie
docker compose up -d --build
```

### Maile z checkoutu (portal)

W Dockerze pliki z „wysłanych” maili studenckich trafiają do **wolumenu kontenera**, nie do folderu `Sklep.PortalWWW/App_Data` na dysku:

```bash
docker exec sklep-portal-api ls /app/App_Data/email-outbox
```

Mail powstaje przy **pierwszym** opłaconym zakupie konta **Customer**, gdy tworzone jest powiązane konto studenckie. Istniejący student (np. `student054`) kupujący kurs zachowuje swoje konto i rolę — bez promocji i bez drugiego loginu.

### Stripe test mode

Do lokalnych testów płatności użyj Stripe w trybie testowym. W tym repo checkout ma już osobny provider, więc nie musisz zmieniać logiki frontu.

Ustaw w `Sklep.PortalWWW` user secrets:

```bash
dotnet user-secrets set "PortalCheckout:StripeSecretKey" "sk_test_..." --project ./Sklep.PortalWWW/Sklep.PortalWWW.csproj
dotnet user-secrets set "PortalSecurity:PaymentWebhookSecret" "whsec_..." --project ./Sklep.PortalWWW/Sklep.PortalWWW.csproj
```

Webhook Stripe podepnij lokalnie przez CLI:

```bash
stripe listen --forward-to https://localhost:7184/api/payments/webhook/stripe
```

W testowym checkout użyj standardowej testowej karty Stripe, np. `4242 4242 4242 4242` z dowolną przyszłą datą i CVC. W trybie testowym nie idą żadne prawdziwe środki.

Jeśli wolisz zmienne środowiskowe zamiast user secrets, użyj:

```bash
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
```

`STRIPE_PUBLISHABLE_KEY` możesz ustawić dodatkowo, ale przy obecnym flow backend go nie używa.

Jeśli uruchamiasz wszystko przez `docker compose up -d --build`, webhook kieruj na port API z compose:

```bash
stripe listen --forward-to http://localhost:5128/api/payments/webhook/stripe
```

W tym wariancie frontend wraca na `http://localhost:8080`, bo to jest port portalu w Dockerze.
W compose sekret webhooka jest mapowany do `PortalSecurity__PaymentWebhookSecret` z `STRIPE_WEBHOOK_SECRET`.

### Visual Studio (opcjonalnie)

Praca bez pełnego Dockera: uruchom tylko bazę (`docker-compose-db.yml`), backendy i fronty z VS/npm. Konfiguracja idzie przez **user secrets**, nie przez `.env`. Nie uruchamiaj jednocześnie pełnego stacka Docker i VS na tym samym porcie `1433`.

---

## Test database for agent work

Osobna baza do developmentu agenta — inny kontener, port i wolumen niż główny Docker. Hasło: `MSSQL_TEST_SA_PASSWORD` z `.env`.

```text
container: sklep-sqlserver-test
host: localhost
port: 1434
database: SklepDbTest
user: sa
password: (wartość MSSQL_TEST_SA_PASSWORD z .env)
```

Start (wymaga `.env` w katalogu projektu):

```bash
docker compose -f docker-compose.test.yml up -d
```

Konfiguracja intranetu (user secrets) — podstaw hasło z `.env`:

```bash
dotnet user-secrets set "ConnectionStrings:SklepDBContext" "Server=localhost,1434;Database=SklepDbTest;User Id=sa;Password=<MSSQL_TEST_SA_PASSWORD>;Encrypt=True;TrustServerCertificate=True;MultipleActiveResultSets=true" --project ./Sklep.Intranet/Sklep.Intranet.csproj

dotnet user-secrets set "Jwt:Key" "<JWT_KEY z .env>" --project ./Sklep.Intranet/Sklep.Intranet.csproj
```

Portal (jeśli też z testowej bazy):

```bash
dotnet user-secrets set "ConnectionStrings:SklepDBContext" "Server=localhost,1434;Database=SklepDbTest;User Id=sa;Password=<MSSQL_TEST_SA_PASSWORD>;Encrypt=True;TrustServerCertificate=True;MultipleActiveResultSets=true" --project ./Sklep.PortalWWW/Sklep.PortalWWW.csproj
```

Migracje i seed:

```bash
dotnet run --project ./Sklep.Intranet/Sklep.Intranet.csproj
```

Główny stack Docker używa portu **1433** (`docker-compose-db.yml`). Baza testowa agenta — port **1434** (`docker-compose.test.yml`).

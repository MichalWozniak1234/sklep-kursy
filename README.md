# sklep-kursy

BestShop — portal WWW, intranet, API i baza SQL Server.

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

Plik `.env` **nie jest w repozytorium** (hasła lokalne). Szablon to `.env.example` — skopiuj go jako `.env`. Domyślne wartości wystarczą do demo.

**Pierwszy start trwa dłużej** (pobranie obrazów, build, migracje, seed ~700 kursów). Sprawdź postęp:

```bash
docker compose logs -f intranet-api
```

Poczekaj na linię `Application started`, potem odśwież http://localhost:8080.

Na MacBooku (Terminal / iTerm) te same komendy działają identycznie.

### Adresy po starcie

```text
Portal WWW:      http://localhost:8080
Intranet:        http://localhost:8081
Portal API:      http://localhost:5128/swagger
Intranet API:    http://localhost:5263/swagger
SQL Server:      localhost:1433
```

Logowanie do intranetu: `admin` / `Admin1234`

Inne konta testowe: `employee` / `Employee1234`, `student001` / `Seed1234`

### Baza danych

Przy **pierwszym** uruchomieniu powstaje **nowa, lokalna baza demo**:

| Parametr | Wartość domyślna (`.env.example`) |
|----------|-------------------------------------|
| Serwer   | `localhost,1433` |
| Baza     | `SklepDb` |
| Użytkownik | `sa` |
| Hasło    | `SklepLocal123!` |

Dane testowe (kursy, użytkownicy) tworzy seed intranetu. To **osobna baza na każdej maszynie** — nie współdzielisz jej przez git.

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

Mail powstaje przy **pierwszym** opłaconym zakupie, gdy tworzone jest nowe konto studenckie.

### Visual Studio (opcjonalnie)

Praca bez pełnego Dockera: uruchom tylko bazę (`docker-compose-db.yml`), backendy i fronty z VS/npm. Konfiguracja idzie przez **user secrets**, nie przez `.env`. Nie uruchamiaj jednocześnie pełnego stacka Docker i VS na tym samym porcie `1433`.

---

## Test database for agent work

Osobna baza do developmentu agenta — inny kontener, port i wolumen niż główny Docker.

```text
container: sklep-sqlserver-test
host: localhost
port: 1434
database: SklepDbTest
user: sa
password: LocalTest123!
```

Start:

```bash
docker compose -f docker-compose.test.yml up -d
```

Konfiguracja intranetu (user secrets):

```bash
dotnet user-secrets set "ConnectionStrings:SklepDBContext" "Server=localhost,1434;Database=SklepDbTest;User Id=sa;Password=LocalTest123!;Encrypt=True;TrustServerCertificate=True;MultipleActiveResultSets=true" --project ./Sklep.Intranet/Sklep.Intranet.csproj

dotnet user-secrets set "Jwt:Key" "local-development-jwt-key-change-me-32chars-minimum" --project ./Sklep.Intranet/Sklep.Intranet.csproj
```

Portal (jeśli też z testowej bazy):

```bash
dotnet user-secrets set "ConnectionStrings:SklepDBContext" "Server=localhost,1434;Database=SklepDbTest;User Id=sa;Password=LocalTest123!;Encrypt=True;TrustServerCertificate=True;MultipleActiveResultSets=true" --project ./Sklep.PortalWWW/Sklep.PortalWWW.csproj
```

Migracje i seed:

```bash
dotnet run --project ./Sklep.Intranet/Sklep.Intranet.csproj
```

Główny stack Docker używa portu **1433** (`docker-compose-db.yml`). Baza testowa agenta — port **1434** (`docker-compose.test.yml`).

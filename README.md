# sklep-kursy
BestShop

## Uruchomienie calej aplikacji w Dockerze

Wymagania: Docker + Docker Compose v2.

```bash
cp .env.example .env
docker compose up -d --build
```

Pierwsze uruchomienie trwa dluzej (migracje + seed danych w intranecie, ok. 1-2 min).
Sprawdz postep: `docker compose logs -f intranet-api` — poczekaj na `Application started`, potem odswiez http://localhost:8080.

Adresy po starcie:

```text
Portal WWW:      http://localhost:8080
Intranet:        http://localhost:8081
Portal API:      http://localhost:5128/swagger
Intranet API:    http://localhost:5263/swagger
SQL Server:      localhost:1433 (sa / haslo z .env)
```

Tylko baza danych:

```bash
docker compose -f docker-compose-db.yml up -d
```

Zatrzymanie:

```bash
docker compose down
```

Konta testowe intranetu: `admin / Admin1234`, `employee / Employee1234`, `student001 / Seed1234`.

## Test database for agent work

Use this database for agent-assisted development. It runs on a separate Docker container,
separate port, and separate volume from the normal local database.

Test SQL Server:

```text
container: sklep-sqlserver-test
host: localhost
port: 1434
database: SklepDbTest
user: sa
password: LocalTest123!
```

Start the test SQL Server:

```bash
docker compose -f docker-compose.test.yml up -d
```

Configure the intranet backend to use the test database:

```bash
dotnet user-secrets set "ConnectionStrings:SklepDBContext" "Server=localhost,1434;Database=SklepDbTest;User Id=sa;Password=LocalTest123!;Encrypt=True;TrustServerCertificate=True;MultipleActiveResultSets=true" --project ./Sklep.Intranet/Sklep.Intranet.csproj

dotnet user-secrets set "Jwt:Key" "local-development-jwt-key-change-me-32chars-minimum" --project ./Sklep.Intranet/Sklep.Intranet.csproj
```

If you also run the public portal:

```bash
dotnet user-secrets set "ConnectionStrings:SklepDBContext" "Server=localhost,1434;Database=SklepDbTest;User Id=sa;Password=LocalTest123!;Encrypt=True;TrustServerCertificate=True;MultipleActiveResultSets=true" --project ./Sklep.PortalWWW/Sklep.PortalWWW.csproj
```

Create/update the schema and seed test data:

```bash
dotnet run --project ./Sklep.Intranet/Sklep.Intranet.csproj
```

Seeded test logins:

```text
admin / Admin1234
employee / Employee1234
student001 / Seed1234
```

The normal Windows database can keep using `docker-compose.yml` on port `1433`.
The test database uses `docker-compose.test.yml` on port `1434`.

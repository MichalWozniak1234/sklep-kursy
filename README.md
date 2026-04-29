# sklep-kursy
BestShop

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

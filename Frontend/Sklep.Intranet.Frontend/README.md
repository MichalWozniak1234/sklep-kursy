# Sklep.Intranet.Frontend

## Konfiguracja API

Aplikacja korzysta z jednego klienta HTTP (`axios`) w `src/api/apiClient.ts`.

- **URL API** ustawiasz przez zmienną środowiskową `VITE_API_URL`.
- W dev domyślnie jest ustawione w `.env.development`.

### Przykład

Skopiuj `.env.example` do `.env.local` i ustaw swój adres:

```bash
VITE_API_URL=https://localhost:7279/api
```


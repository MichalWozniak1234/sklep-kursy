# Sklep.PortalWWW.Frontend

Frontend portalu WWW (React + TypeScript + Vite).

## Paleta kolorów

Portal opiera się na **kilku powtarzalnych kolorach marki**. W kodzie są zdefiniowane jako zmienne CSS w `src/styles/variables.css` — nowe elementy UI powinny z nich korzystać, zamiast dodawać kolejne odcienie.

### Kolory marki (3 główne)

| Rola | Zmienna CSS | HEX | Gdzie używamy |
|------|-------------|-----|----------------|
| **Niebieski główny** (granat) | `--color-primary` | `#1a3a5c` | Nagłówki, tekst, przyciski, badge „ciemne”, sidebar |
| **Błękit akcentowy** (Clouda) | `--color-detail-blue` | `#00aeef` | Punktacja końcowa, liczba godzin, **obecny** na liście obecności |
| **Różowy akcentowy** | `--color-accent` | `#e91e8c` | Wyróżnienia, CTA, badge „nieobecności”, **nieobecny** na liście obecności |

Warianty tych kolorów (ciemniejszy / jaśniejszy / przezroczysty):

| Zmienna | HEX / wartość | Zastosowanie |
|---------|----------------|--------------|
| `--color-primary-mid` | `#2d558d` | Ikony, drugorzędne elementy w granacie |
| `--color-primary-dark` | `#0f2744` | Ciemniejsze tło, mocniejszy kontrast |
| `--color-detail-blue-dark` | `#0090cc` | Tekst na jasnym błękicie (np. aktywny przycisk obecności) |
| `--color-detail-blue-soft` | `rgba(0, 174, 239, 0.12)` | Delikatne tło pod błękitnym obramowaniem |
| `--color-detail-blue-border` | `rgba(0, 174, 239, 0.45)` | Obramowanie pól meta (np. „90 godz”) |
| `--color-accent-dark` | `#c4166f` | Hover / gradient na różowym |

### Neutralne (tło i struktura)

| Zmienna | HEX | Zastosowanie |
|---------|-----|--------------|
| `--color-background` | `#f0f4f9` | Tło strony |
| `--color-surface` | `#ffffff` | Karty, panele |
| `--color-border` | `#d4e2f0` | Obramowania, linie |
| `--color-text-muted` | `#7a8fa8` | Tekst pomocniczy, status „nieoznaczono” |
| `--color-row-hover` | `#e6f0fb` | Hover wierszy list |

### Mapowanie w UI (skrót)

```
Granat (#1a3a5c)  → struktura, nawigacja, badge ciemne
Błękit (#00aeef)  → informacje pozytywne / punktacja / obecny
Róż (#e91e8c)     → akcenty / nieobecny / nieobecności
```

Klasy pomocnicze w `src/styles/main.css`:

- `.my-course-badge-cyan` → `--color-detail-blue`
- `.my-course-badge-dark` → `--color-primary`
- `.my-course-badge-pink` → `--color-accent`
- `.student-attendance-badge-present` → `--color-detail-blue`
- `.student-attendance-badge-absent` → `--color-accent`

## Uruchomienie

```bash
npm install
npm run dev
```

```bash
npm run build
```

# MWsklep-kursy Mobile

Expo + React Native client for `Sklep.PortalWWW`.

Current development SDK: Expo SDK 58 (React Native 0.88). Expo Go for SDK 58 may lag the store release — prefer a development build if Expo Go is unavailable.

## Etap 0

This project is prepared according to the mobile assumptions in `docs/mobilka.md`:

- mobile app is a portal client, not an intranet client,
- login and registration stay in the web portal,
- mobile auth returns through `sklepkursy://auth/callback`,
- cart is native in the app,
- MVP works online only,
- payment flow can start as demo checkout, but must stay ready for Przelewy24 or Stripe later,
- package identifiers are `pl.bestshop.sklepkursy` for iOS and Android.

## Local Setup

Copy the env file:

```bash
cp .env.example .env
```

Run from this directory:

```bash
npm run start
```

Default local addresses:

```text
EXPO_PUBLIC_API_URL=http://localhost:5128/api
EXPO_PUBLIC_WEB_URL=http://localhost:8080
EXPO_PUBLIC_AUTH_REDIRECT_URI=sklepkursy://auth/callback
```

On a physical phone, `localhost` points to the phone, not the PC. Use the PC IP on the **Apple USB hotspot** adapter (often `172.20.10.3`), not the company RJ45 LAN IP.

```powershell
$env:REACT_NATIVE_PACKAGER_HOSTNAME="172.20.10.3"
npx expo start --port 8082
```

In Expo Go, the app also tries to replace `localhost` with the Expo bundler host IP. Prefer explicit Apple-USB IPs in `.env` for API and web portal.

Login redirect: Expo Go uses `Linking.createURL('auth/callback')` (`exp://…/--/auth/callback`). `EXPO_PUBLIC_AUTH_REDIRECT_URI` documents the production scheme `sklepkursy://auth/callback`.

## Etap 1

Implemented baseline:

- `expo-router` entrypoint and `app/` routes,
- bottom tabs (current IA): `Home`, `Moje kursy`, `Sklep`, `Plan`/`Koszyk`, `Profil`,
- `src/api` shared fetch-based API client,
- `src/config` environment reader,
- `src/auth`, `src/cart`, `src/courses` domain type folders,
- `src/design` theme and base screen components,
- `src/navigation` route constants.

Native login, native registration, intranet screens and offline course cache remain outside the MVP scope.

## Next Etap

Etap 2 is implemented:

- `GET /api/courses/public`,
- `GET /api/courses/public/{id}`,
- `GET /api/categories`,
- search, category filtering and promoted courses toggle.

## Etap 3

Etap 3 is implemented:

- add course to cart from the detail screen,
- remove cart items,
- calculate total price,
- keep cart locally in the app,
- show the right CTA for anonymous and logged-in users.

The cart is persisted with AsyncStorage. Checkout and web-login callback remain in later stages.

## Etap 4

Etap 4 is implemented:

- open portal login with `mobile=1`, `redirect_uri` and `state`,
- handle `sklepkursy://auth/callback`,
- exchange mobile login ticket for JWT,
- store the token securely,
- fetch `GET /api/auth/me`.

Expo Go development uses `Linking.createURL('auth/callback')`, so the callback can be an `exp://.../--/auth/callback` URL while testing. Production builds use the app scheme from `app.json`.

## Etap 5

Etap 5 is implemented:

- read `CurrentUser` roles and profile flags after web login,
- preserve the portal rule that `Customer` gets the buyer view,
- show the student view only for a `Student` account that is not also `Customer`,
- show buyer-before-purchase and missing-student-access states,
- keep checkout blocked until Etap 6 while still showing the correct role state.

## Etap 6

Etap 6 is implemented:

- call `POST /api/orders/checkout` from the native cart,
- support both buyer accounts and student accounts buying another course,
- clear the cart after successful checkout,
- refresh `CurrentUser` after checkout,
- show paid/pending checkout status from the current demo flow.

## Etap 7

Etap 7 is implemented:

- fetch `GET /api/enrollments/me` for student accounts,
- render assigned courses with status, activation date and progress,
- handle missing session and non-student accounts,
- keep profile/logout native while buyer profile editing stays in the web portal.

## Etap 8

Etap 8 is implemented:

- checkout reads payment metadata from `POST /api/orders/checkout`,
- the contract includes provider, session id, redirect URL, payment status, return URL and webhook path,
- a pending payment with `paymentRedirectUrl` opens the external operator URL,
- `sklepkursy://payment/return` is handled by the mobile app,
- the current demo checkout still works without a real payment provider.

## Design system + Portal parity (Fazy 0–7)

Implemented after MVP:

- Portal-branded light design system (`src/design`) with Fraunces + Plus Jakarta Sans,
- redesigned shop/cart/my-courses/profile tabs,
- personal weekly schedule tab,
- student LMS: course detail, meetings, tasks (submit), grades, journal,
- global tasks, final grades, study plans,
- notifications and published news,
- lecturer area: courses, attendance editing, task submissions grading, tests.

## Home + navigation (Etap 11)

The app starts on **Home**. Tab order:

- `Home` — always first, always the initial route,
- `Moje kursy` — second tab, student accounts only,
- `Sklep` — public catalog,
- `Plan` outside the shop, swapped for `Koszyk` on `/shop`, `/cart` and `/course/{id}`,
- `Profil`.

Web-login callback returns to Home. Cart remains reachable with `router.push('/cart')` from course details; that path is shop context, so the Cart tab is visible.

Home is a role-based dashboard (guest / buyer / student / lecturer) fed by existing portal endpoints: promoted courses, news, enrollments, pending tasks, notifications, weekly schedule.

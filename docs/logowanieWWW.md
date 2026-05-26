# Logowanie i rejestracja w PortalWWW

## Cel

Wdrożyć logowanie, rejestrację i warunek użytkownika dla publicznego portalu WWW tak, żeby koszyk i checkout działały tylko dla poprawnie rozpoznanego użytkownika.

Warunek biznesowy:

- użytkownik musi być zalogowany przed złożeniem zamówienia,
- jeżeli użytkownik nie jest studentem i nie ma `BuyerProfile`, musi uzupełnić dane zgodne z modelem `BuyerProfile`,
- po zalogowaniu nawigacja i strona startowa zależą od roli oraz stanu użytkownika,
- nowy użytkownik bez kursów trafia do publicznej strony z listą kursów.

Role użytkowników w portalu:

- `Student`: osoba z profilem studenckim — student studiów stacjonarnych (profil od początku) albo **osobne konto** utworzone po opłaceniu zamówienia w portalu (rola `Student`, login = mail instytucjonalny). Ma dostęp do kursów przez `Enrollment` powiązane z kontem Customer oraz mail instytucjonalny do Teams/Office.
- `Customer`: konto zakupowe w portalu WWW — przed pierwszą opłaconą transakcją. Może mieć `BuyerProfile` (dane do faktury/checkoutu). Po opłaceniu **nie dostaje roli Student** — powstaje osobne konto studenckie powiązane przez `StudentProfile.PortalCustomerUserId`, a dane logowania studenckie trafiają na email rejestracyjny Customer.
- `Employee`: pracownik, który po zalogowaniu dostaje własną strefę i nawigację,
- `Admin`: administrator, który po zalogowaniu dostaje własną strefę i nawigację.

## Customer → osobne konto Student po opłaceniu zamówienia

Po zmianie statusu zamówienia na `Paid` lub `Completed`:

1. Tworzone są rekordy `Enrollment` (jak dotychczas) — jeden na pozycję zamówienia, powiązany z `UserId` konta **Customer**.
2. `OrderFulfillmentService` tworzy powiązane konto studenckie, jeśli:
   - Customer nie ma jeszcze powiązanego `StudentProfile` (`PortalCustomerUserId`),
   - nie jest `Admin` ani `Employee`,
   - ma `BuyerProfile` (dane skopiowane do profilu studenta).
3. Powstaje **nowy użytkownik Identity** z rolą `Student`, loginem = mailem studenckim (`StudentProfile.InstitutionalEmail`), np. `mwozniak@domena` (kolizja → `mwozniak2`, …). Domena z `StudentEmail:Domain` w `appsettings.json`.
4. Konto Customer **nie dostaje roli Student** — pozostaje tylko `Customer`.
5. `StudentProfile.PortalCustomerUserId` wskazuje konto Customer, które opłaciło kurs.
6. Ponownie przypisywane są grupy kursu — uzupełnia się `CourseGroupMember.StudentProfileId` (Enrollment nadal na `UserId` Customer).
7. Na **email rejestracyjny Customer** (`User.Email`) wysyłany jest mail z loginem studenckim, **hasłem tymczasowym** do osobnego konta oraz listą kursów (dev: log do konsoli + plik w `App_Data/email-outbox`).

### Dwa konta i dwa adresy e-mail

| Cel | Konto / pole | Przykład |
|-----|--------------|----------|
| Zakupy, faktury, `BuyerProfile`, `Enrollment.UserId` | Customer — `User.Email` | `jan@gmail.com` |
| Logowanie do portalu jako student, Teams, Office | Osobne konto Student — `StudentProfile.InstitutionalEmail` | `mwozniak@clouda.pl` |

Customer po opłaceniu widzi w menu powiązany profil studencki (`hasStudentProfile` / `hasLinkedPortalStudentAccount`), ale loguje się do portalu na zakupy swoim emailem rejestracyjnym. Osobne konto studenckie loguje się mailem instytucjonalnym i hasłem tymczasowym z maila rekrutacyjnego.

Portal rozpoznaje powiązanie po `hasLinkedPortalStudentAccount === true` (Customer) lub `hasStudentProfile === true` (Student). Customer zachowuje formularz „Mój profil kupującego”; w menu widoczny jest też „Mój profil studencki” z mailem instytucjonalnym powiązanego konta.

### Enrollment

- `Enrollment` powstaje przy opłaceniu — **nie tworzy się osobnego** rekordu po promocji.
- Dostęp do kursu z portalu: `Enrollment.Source = Enrollment` (zakup).
- Studenci stacjonarni: grupy studenckie; kursy z portalu — osobny tok przez `Enrollment`.
- **Widoczność w portalu:** konto **Customer nie widzi** zakupionych kursów w zakładce „Kursy” (tam widzi publiczny katalog). Zakupione kursy są widoczne dopiero po zalogowaniu **osobnym kontem Student** (mail studencki) — wtedy zakładka „Kursy” pokazuje listę enrollmentów (`GET /api/enrollments/me`).

## Przygotowanie pod Microsoft 365 / Azure AD (przyszła integracja)

Kontrakt M365 nie jest jeszcze podpisany — aplikacja jest przygotowana tak, żeby po jego uruchomieniu wystarczyło uzupełnić konfigurację i implementację Graph API.

### Konfiguracja (`appsettings.json`)

```json
"Microsoft365": {
  "Enabled": false,
  "TenantId": "",
  "ClientId": "",
  "ClientSecret": "",
  "DefaultLicenseSkuId": "",
  "PasswordProfileForceChangePolicy": "ForceChangePasswordNextSignIn"
}
```

- **`Enabled: false`** (domyślnie) — konto studenckie trafia w status `Pending`, hasło tymczasowe jest zapisywane **zaszyfrowane** (`IDataProtection`) w `StudentProfile.InstitutionalAccountPendingPasswordProtected`. Użytkownik i tak dostaje login + hasło mailem.
- **`Enabled: true`** — wywoływany jest `IMicrosoftGraphInstitutionalAccountProvisioner` (obecnie stub; docelowo `POST /users` w Microsoft Graph).

### Status synchronizacji (`StudentProfile`)

| Pole | Opis |
|------|------|
| `InstitutionalAccountProvisioningStatus` | `NotRequired`, `Pending`, `InProgress`, `Provisioned`, `Failed` |
| `InstitutionalAccountAzureObjectId` | Object ID użytkownika w Azure AD po utworzeniu |
| `InstitutionalAccountProvisionedAtUtc` | Data udanej synchronizacji |
| `InstitutionalAccountLastProvisioningError` | Ostatni błąd (intranet / retry) |
| `InstitutionalAccountPendingPasswordProtected` | Zaszyfrowane hasło tymczasowe do ponowienia provisioning |

### Serwisy (backend)

| Interfejs | Rola |
|-----------|------|
| `IInstitutionalAccountProvisioningService` | Orkiestracja: Pending vs Graph, retry |
| `IMicrosoftGraphInstitutionalAccountProvisioner` | **Tu wdrożyć Graph SDK** po kontrakcie |
| `PendingInstitutionalAccountProvisioner` | Rejestracja oczekujących kont (Enabled=false) |

Flow po opłaceniu: `CustomerPromotionService` → `InstitutionalAccountProvisioningService.ProvisionStudentAccountAsync` → mail z loginem, hasłem i notą o statusie aktywacji.

Ponowienie synchronizacji (np. z intranetu): `RetryFailedProvisioningAsync(studentProfileId)` — odszyfrowuje zapisane hasło i ponawia próbę.

### Kolejne kroki po podpisaniu kontraktu M365

1. Rejestracja aplikacji w Azure AD (client credentials / certyfikat).
2. Uzupełnienie `Microsoft365` w `appsettings` (+ User Secrets / Key Vault dla `ClientSecret`).
3. Implementacja `MicrosoftGraphInstitutionalAccountProvisioner.CreateUserAsync`:
   - utworzenie użytkownika (`userPrincipalName` = `InstitutionalEmail`),
   - `passwordProfile.password` = hasło tymczasowe,
   - `passwordProfile.forceChangePasswordNextSignIn = true`,
   - opcjonalnie przypisanie licencji (`DefaultLicenseSkuId`).
4. Ustawienie `Microsoft365:Enabled` na `true`.
5. (Opcjonalnie) endpoint w intranecie do ręcznego `RetryFailedProvisioningAsync` dla kont w statusie `Failed` / `Pending`.

## Założenia

- Logowanie w portalu WWW ma używać tego samego mechanizmu kont i tokenów JWT, który działa w intranecie.
- Ekran logowania portalu ma być wizualnie zgodny z ekranem logowania administratora z intranetu.
- W prawym górnym rogu portalu ma pojawić się ikona użytkownika. Po kliknięciu rozwija się menu konta podobne do pokazanego na screenie.
- Rejestracja jest dostępna z menu konta i prowadzi do osobnej strony rejestracji.
- Checkout nie powinien przyjmować `buyerProfileId` z frontendu docelowo. Backend powinien ustalić kupującego na podstawie zalogowanego użytkownika.
- Nowy użytkownik po rejestracji może zostać od razu zalogowany.
- Student nie musi uzupełniać `BuyerProfile`, jeżeli system może użyć danych studenta.
- `Employee` i `Admin` po zalogowaniu zostają w portalu WWW, a nie są przekierowywani do intranetu.
- Koszyk powinien zostać w przeglądarce i być powiązany z aktualnie zalogowanym użytkownikiem.

## Etap 1: Backend auth dla PortalWWW

1. Dodać `AuthController` w `Sklep.PortalWWW`.
2. Udostępnić endpointy:
   - `POST /api/auth/login`
   - `POST /api/auth/register`
   - `GET /api/auth/me`
   - `POST /api/auth/logout` opcjonalnie jako endpoint porządkujący, jeżeli token nadal będzie przechowywany po stronie frontendu
3. Podpiąć w `Sklep.PortalWWW` zależności potrzebne przez `AuthService`:
   - `IAuthService`
   - `IAuthRepository`
   - Identity / JWT, jeżeli nie są jeszcze skonfigurowane w `Program.cs`
4. Upewnić się, że portal akceptuje token JWT w nagłówku `Authorization: Bearer ...`.
5. Rozszerzyć `CurrentUserDto`, żeby frontend dostał informacje potrzebne do nawigacji i checkoutu:
   - `roles`
   - `buyerProfileId`
   - `hasBuyerProfile`
   - `studentProfileId`
   - `hasStudentProfile`
   - `institutionalEmail` — mail studencki (Teams/Office), pusty przed promocją
   - opcjonalnie `displayName`
6. Dodać backendową metodę/repozytorium do pobierania aktualnego użytkownika razem z `BuyerProfile` i `StudentProfile`.

## Etap 2: Rejestracja użytkownika

1. Dodać publiczną rejestrację w PortalWWW.
2. Ustalić domyślną rolę dla nowego konta:
   - nowy użytkownik portalu powinien dostać rolę `Customer`, nie `Student`, `Admin` ani `Employee`,
   - jeżeli rola `Customer` jeszcze nie istnieje, dodać ją do seedów Identity.
3. Formularz rejestracji powinien zebrać minimalne dane konta:
   - e-mail,
   - hasło,
   - powtórzenie hasła.
4. Po rejestracji automatycznie zalogować użytkownika.
5. Po automatycznym logowaniu sprawdzić, czy użytkownik wymaga `BuyerProfile`.

## Etap 3: BuyerProfile po logowaniu

1. Po `GET /api/auth/me` frontend ustala stan użytkownika:
   - `hasStudentProfile === true`: profil kupującego **nie jest wymagany** ani widoczny w menu; użytkownik widzi „Mój profil studencki” z `institutionalEmail`,
   - `hasStudentProfile === false` i `hasBuyerProfile === true`: można przejść do checkoutu,
   - `hasStudentProfile === false` i `hasBuyerProfile === false`: profil kupującego wymagany **tylko przy checkout** (nie po rejestracji).
2. Dodać w PortalWWW endpoint do utworzenia profilu kupującego dla zalogowanego użytkownika:
   - `POST /api/buyer-profile/me`
3. Backend powinien sam przypisać `UserId` z tokena, a nie przyjmować go z frontendu.
4. Formularz profilu powinien odpowiadać `BuyerProfile`, ale na start można oznaczyć jako wymagane tylko dane potrzebne do zamówienia:
   - imię,
   - nazwisko,
   - e-mail kontaktowy,
   - telefon opcjonalnie,
   - dane adresowe, jeżeli będą potrzebne w płatnościach/fakturze.
5. Po zapisaniu profilu frontend ponownie pobiera `GET /api/auth/me`.

## Etap 4: UI konta w prawym górnym rogu

1. Zastąpić prosty link `#login` w `AppShell` rozwijanym menu użytkownika.
2. Stan niezalogowany:
   - ikona użytkownika w prawym górnym rogu,
   - po kliknięciu menu:
     - `Zaloguj się`,
     - `Zarejestruj się`.
3. Stan zalogowany:
   - ikona użytkownika w prawym górnym rogu,
   - po kliknięciu menu podobne do screenów:
     - imię/nazwa użytkownika,
     - rola lub opis konta,
     - e-mail,
     - `Ustawienia` / `Mój profil`,
     - `Wyloguj się`.
4. Menu musi działać na desktopie i mobile.
5. Po wylogowaniu:
   - usunąć token,
   - wyczyścić stan sesji,
   - nie usuwać koszyka użytkownika z przeglądarki.

Koszyk lokalny:

- przed logowaniem koszyk działa pod kluczem anonimowym, np. `portal-cart:anonymous`,
- po zalogowaniu koszyk działa pod kluczem użytkownika, np. `portal-cart:{userId}`,
- przy pierwszym logowaniu można scalić koszyk anonimowy z koszykiem użytkownika i usunąć duplikaty kursów,
- po wylogowaniu koszyk zalogowanego użytkownika zostaje w `localStorage`, więc po kolejnym logowaniu na tym samym komputerze będzie dostępny,
- jeżeli na tej samej przeglądarce loguje się inny użytkownik, dostaje własny koszyk po swoim `userId`.

## Etap 5: Strony logowania i rejestracji

1. Dodać w portalu strony:
   - `#login`
   - `#register`
   - `#profile-required` lub `#buyer-profile`
2. Strona logowania:
   - układ wzorowany na intranetowym `LoginPage`,
   - logo i panel jak na screenie,
   - pola e-mail/login i hasło,
   - przycisk `ZALOGUJ`,
   - link/przycisk `PRZYPOMNIJ HASŁO` jako element przyszłościowy, jeżeli backend resetu hasła nie istnieje.
3. Strona rejestracji:
   - wizualnie spójna z logowaniem,
   - e-mail,
   - hasło,
   - powtórz hasło,
   - link do logowania dla istniejących użytkowników.
4. Po udanym logowaniu przekierować użytkownika zgodnie z kontekstem:
   - jeżeli przyszedł z koszyka: wraca do koszyka/checkoutu,
   - jeżeli wszedł bezpośrednio: trafia na właściwy home page według roli i stanu.

## Etap 6: Nawigacja po zalogowaniu

1. Dodać rozpoznawanie typów użytkownika po rolach i profilach:
   - `Admin`
   - `Employee`
   - `Student`
   - `Customer`
   - nowy użytkownik bez kursów/profili.
2. Przygotować nowy home page dla zalogowanych:
   - student: pulpit w stylu strefy ze screena, moje kursy obowiązkowe, statusy zaliczeń, najbliższe zajęcia, komunikaty i szybki powrót do katalogu kursów dodatkowych,
   - customer: najpierw widok `Moje kursy`, czyli kafelki kursów zakupionych przez tę osobę; dodatkowo dostęp do katalogu publicznego, koszyka i historii zamówień,
   - employee: osobny dashboard pracownika w stylu ze screena, z lewą nawigacją właściwą dla pracownika; użytkownik zostaje w portalu,
   - admin: osobny dashboard administracyjny w stylu ze screena, z lewą nawigacją właściwą dla administratora; użytkownik zostaje w portalu,
   - nowy użytkownik bez kursów: publiczna lista kursów.
3. Każda rola ma mieć własny zestaw nawigacji po lewej stronie:
   - `Student`: Strona główna, Moje kursy, Plan/Zajęcia, Oceny/Zaliczenia, Komunikaty, Katalog kursów, Koszyk, Profil,
   - `Customer`: Moje kursy, Katalog kursów, Koszyk, Zamówienia, Profil,
   - `Employee`: Strona główna, obszary pracownika, komunikacja, zadania, ustawienia/profil,
   - `Admin`: Strona główna, zarządzanie użytkownikami, kursami, zamówieniami, płatnościami, konfiguracja.
4. Publiczna lista kursów zostaje dostępna dla wszystkich.
5. Koszyk zostaje widoczny dla niezalogowanych, ale checkout wymaga logowania.

## Etap 6a: Układ dashboardu dla zalogowanych

1. Dashboard dla `Student`, `Employee` i `Admin` ma być osobną strefą aplikacji, wzorowaną na screenie:
   - jasny lewy sidebar,
   - logo i nazwa strefy u góry sidebara,
   - górny pasek z ikonami akcji i menu użytkownika,
   - kafelki z licznikami/statusami,
   - sekcje z aktualnościami, najbliższymi wydarzeniami i zadaniami.
2. Dashboard `Customer` może być prostszy i bardziej sprzedażowy:
   - główny ekran `Moje kursy`,
   - kafelki zakupionych kursów,
   - informacja o statusie dostępu,
   - linki do szczegółów kursu, materiałów lub rozpoczęcia nauki,
   - sekcja `Polecane kursy` lub powrót do katalogu.
3. Nawigacja publicznego katalogu i nawigacja zalogowanej strefy powinny być rozdzielone, żeby portal nie mieszał zakupów z pulpitem użytkownika.

## Etap 7: Checkout po auth

1. Zmienić publiczny endpoint checkoutu tak, żeby wymagał `[Authorize]`.
2. Usunąć docelowo `buyerProfileId` z requestu checkoutu.
3. Backend wybiera `BuyerProfileId` według reguły:
   - jeżeli użytkownik ma `BuyerProfile`, użyj go,
   - jeżeli użytkownik jest studentem, użyj danych studenta bez wymagania dodatkowego formularza,
   - jeżeli brakuje profilu, zwróć `409 Conflict` lub `422 Unprocessable Entity` z kodem `buyer_profile_required`.
4. Frontend przy checkout:
   - jeśli brak tokena: przekieruj do `#login` z informacją o powrocie do koszyka,
   - jeśli token jest, ale profil wymagany: przekieruj do formularza profilu,
   - jeśli profil jest poprawny: wyślij zamówienie.

## Etap 8: Kolejność implementacji

1. Backend: AuthController w PortalWWW, JWT, DI i `GET /api/auth/me`.
2. Frontend: auth API, przechowywanie tokena, sesja użytkownika.
3. Frontend: strona logowania na bazie intranetu.
4. Frontend: dropdown użytkownika w topbarze.
5. Backend: publiczna rejestracja i rola dla nowego użytkownika.
6. Frontend: strona rejestracji.
7. Backend: endpoint profilu kupującego dla zalogowanego użytkownika.
8. Frontend: formularz `BuyerProfile`.
9. Backend: autoryzowany checkout bez `buyerProfileId` w request.
10. Frontend: spięcie checkoutu z logowaniem, profilem i przekierowaniami.
11. Frontend: role-based home page.

## Pytania do ustalenia przed implementacją

Brak otwartych decyzji na tym etapie. Aktualne ustalenia:

1. Nowy użytkownik po rejestracji może być od razu zalogowany.
2. Student korzysta z danych studenta i nie musi uzupełniać osobnego `BuyerProfile`.
3. `Employee` i `Admin` zostają w portalu po zalogowaniu.
4. Koszyk zostaje w przeglądarce i jest rozdzielany per zalogowany użytkownik.

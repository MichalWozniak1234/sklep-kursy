interface StudentAccountPageProps {
  displayName: string;
  institutionalEmail: string;
  customerLoginEmail?: string;
  isCustomerView: boolean;
}

export default function StudentAccountPage({
  displayName,
  institutionalEmail,
  customerLoginEmail,
  isCustomerView,
}: StudentAccountPageProps) {
  return (
    <div className="page-layout student-account-page">
      <header className="page-layout-header">
        <div>
          <h1 className="page-layout-title">Mój profil studencki</h1>
          <p className="student-account-lead">
            Witaj, {displayName}.{" "}
            {isCustomerView
              ? "Po opłaceniu kursu utworzyliśmy osobne konto studenckie powiązane z Twoim kontem Customer."
              : "Poniżej znajdziesz dane logowania do portalu i usług studenckich."}
          </p>
        </div>
      </header>

      <div className="student-account-grid">
        <section className="student-account-card student-account-card-primary">
          <span className="student-account-card-label">Mail studencki</span>
          <strong className="student-account-card-value">
            {institutionalEmail || "Brak przypisanego maila studenckiego"}
          </strong>
          <p className="student-account-card-note">
            {isCustomerView
              ? "To login osobnego konta studenckiego. Hasło tymczasowe wysłaliśmy na Twój email rejestracyjny. Zaloguj się nim do portalu, Teams i pakietu Office."
              : "Użyj tego adresu i hasła tymczasowego (z wiadomości wysłanej na email rejestracyjny klienta) do logowania w portalu, Microsoft Teams i pakiecie Office. Przy pierwszym logowaniu zmień hasło."}
          </p>
        </section>

        {isCustomerView && customerLoginEmail ? (
          <section className="student-account-card">
            <span className="student-account-card-label">Konto Customer (zakupy)</span>
            <strong className="student-account-card-value">{customerLoginEmail}</strong>
            <p className="student-account-card-note">
              To konto służy do zakupów i faktur. Logujesz się na nie dotychczasowym hasłem z rejestracji — nie dostajesz na nie roli Student.
            </p>
          </section>
        ) : (
          <section className="student-account-card">
            <span className="student-account-card-label">Logowanie do portalu</span>
            <strong className="student-account-card-value">{institutionalEmail}</strong>
            <p className="student-account-card-note">
              Do tego portalu logujesz się mailem studenckim i hasłem tymczasowym z wiadomości email.
            </p>
          </section>
        )}
      </div>
    </div>
  );
}

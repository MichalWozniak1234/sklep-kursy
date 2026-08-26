import { useState, type ReactNode } from "react";
import {
  createEmptyBuyerProfileFormState,
  genderOptions,
  identityDocumentTypeOptions,
  invoiceBuyerKindOptions,
  toCreateMyBuyerProfileRequest,
  validateBuyerProfileForm,
  type BuyerProfileFieldErrors,
  type BuyerProfileFormState,
} from "@/features/buyer-profile/types/buyerProfile";

interface BuyerProfilePageProps {
  defaultContactEmail?: string;
  errorMessage?: string;
  hasExistingProfile?: boolean;
  isSubmitting: boolean;
  onSubmit: (request: ReturnType<typeof toCreateMyBuyerProfileRequest>) => Promise<void>;
}

function Field({
  error,
  id,
  label,
  children,
  wide = false,
}: {
  error?: string;
  id: string;
  label: string;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <label className={`buyer-profile-field ${wide ? "is-wide" : ""}`} htmlFor={id}>
      <span className="buyer-profile-field-label">{label}</span>
      {children}
      {error ? <span className="buyer-profile-field-error">{error}</span> : null}
    </label>
  );
}

export default function BuyerProfilePage({
  defaultContactEmail = "",
  errorMessage = "",
  hasExistingProfile = false,
  isSubmitting,
  onSubmit,
}: BuyerProfilePageProps) {
  const [formState, setFormState] = useState<BuyerProfileFormState>(() =>
    createEmptyBuyerProfileFormState(defaultContactEmail)
  );
  const [fieldErrors, setFieldErrors] = useState<BuyerProfileFieldErrors>({});

  const updateField = <TField extends keyof BuyerProfileFormState>(
    field: TField,
    value: BuyerProfileFormState[TField]
  ) => {
    setFormState((currentState) => ({
      ...currentState,
      [field]: value,
    }));
    setFieldErrors((currentErrors) => ({
      ...currentErrors,
      [field]: undefined,
    }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextFieldErrors = validateBuyerProfileForm(formState);
    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      return;
    }

    setFieldErrors({});
    await onSubmit(toCreateMyBuyerProfileRequest(formState));
  };

  if (hasExistingProfile) {
    return (
      <div className="page-layout buyer-profile-page">
        <header className="page-layout-header">
          <div>
            <h1 className="page-layout-title">Mój profil kupującego</h1>
            <p className="buyer-profile-lead">
              Twoje dane kupującego są zapisane i będą użyte przy składaniu zamówienia.
            </p>
          </div>
        </header>

        <div className="buyer-profile-status-card">
          <i className="bi bi-check-circle-fill" aria-hidden="true" />
          <div>
            <strong>Profil kupującego jest uzupełniony</strong>
            <p>Edycja profilu będzie dostępna w kolejnym etapie.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-layout buyer-profile-page">
      <header className="page-layout-header">
        <div>
          <h1 className="page-layout-title">Mój profil kupującego</h1>
          <p className="buyer-profile-lead">
            Uzupełnij dane kupującego. Będą potrzebne przy składaniu zamówienia w koszyku.
          </p>
        </div>
      </header>

      <form className="buyer-profile-form" onSubmit={handleSubmit} noValidate>
        <section className="buyer-profile-section">
          <h2 className="buyer-profile-section-title">Dane osobowe</h2>
          <div className="buyer-profile-grid">
            <Field error={fieldErrors.firstName} id="buyer-first-name" label="Imię" wide>
              <input
                autoComplete="given-name"
                className="buyer-profile-input"
                id="buyer-first-name"
                onChange={(event) => updateField("firstName", event.target.value)}
                value={formState.firstName}
              />
            </Field>

            <Field error={fieldErrors.middleName} id="buyer-middle-name" label="Drugie imię">
              <input
                autoComplete="additional-name"
                className="buyer-profile-input"
                id="buyer-middle-name"
                onChange={(event) => updateField("middleName", event.target.value)}
                value={formState.middleName}
              />
            </Field>

            <Field error={fieldErrors.lastName} id="buyer-last-name" label="Nazwisko" wide>
              <input
                autoComplete="family-name"
                className="buyer-profile-input"
                id="buyer-last-name"
                onChange={(event) => updateField("lastName", event.target.value)}
                value={formState.lastName}
              />
            </Field>

            <Field error={fieldErrors.pesel} id="buyer-pesel" label="PESEL">
              <input
                className="buyer-profile-input"
                id="buyer-pesel"
                inputMode="numeric"
                onChange={(event) => updateField("pesel", event.target.value)}
                value={formState.pesel}
              />
            </Field>

            <Field error={fieldErrors.gender} id="buyer-gender" label="Płeć">
              <select
                className="buyer-profile-input"
                id="buyer-gender"
                onChange={(event) => updateField("gender", event.target.value)}
                value={formState.gender}
              >
                {genderOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field error={fieldErrors.birthDate} id="buyer-birth-date" label="Data urodzenia">
              <input
                className="buyer-profile-input"
                id="buyer-birth-date"
                onChange={(event) => updateField("birthDate", event.target.value)}
                type="date"
                value={formState.birthDate}
              />
            </Field>
          </div>
        </section>

        <section className="buyer-profile-section">
          <h2 className="buyer-profile-section-title">Kontakt</h2>
          <div className="buyer-profile-grid">
            <Field error={fieldErrors.contactEmail} id="buyer-contact-email" label="E-mail kontaktowy" wide>
              <input
                autoComplete="email"
                className="buyer-profile-input"
                id="buyer-contact-email"
                onChange={(event) => updateField("contactEmail", event.target.value)}
                type="email"
                value={formState.contactEmail}
              />
            </Field>

            <Field error={fieldErrors.contactPhoneNumber} id="buyer-contact-phone" label="Telefon">
              <input
                autoComplete="tel"
                className="buyer-profile-input"
                id="buyer-contact-phone"
                onChange={(event) => updateField("contactPhoneNumber", event.target.value)}
                type="tel"
                value={formState.contactPhoneNumber}
              />
            </Field>
          </div>
        </section>

        <section className="buyer-profile-section">
          <h2 className="buyer-profile-section-title">Dokument tożsamości</h2>
          <div className="buyer-profile-grid">
            <Field error={fieldErrors.identityDocumentType} id="buyer-document-type" label="Typ dokumentu">
              <select
                className="buyer-profile-input"
                id="buyer-document-type"
                onChange={(event) => updateField("identityDocumentType", event.target.value)}
                value={formState.identityDocumentType}
              >
                {identityDocumentTypeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>

            <Field
              error={fieldErrors.identityDocumentNumber}
              id="buyer-document-number"
              label="Numer dokumentu"
            >
              <input
                className="buyer-profile-input"
                id="buyer-document-number"
                onChange={(event) => updateField("identityDocumentNumber", event.target.value)}
                value={formState.identityDocumentNumber}
              />
            </Field>
          </div>
        </section>

        <section className="buyer-profile-section">
          <h2 className="buyer-profile-section-title">Dane do faktury</h2>
          <div className="buyer-profile-grid">
            <Field error={fieldErrors.invoiceBuyerKind} id="buyer-invoice-kind" label="Nabywca">
              <select
                className="buyer-profile-input"
                id="buyer-invoice-kind"
                onChange={(event) => updateField("invoiceBuyerKind", event.target.value)}
                value={formState.invoiceBuyerKind}
              >
                {invoiceBuyerKindOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </Field>

            {formState.invoiceBuyerKind === "1" ? (
              <>
                <Field error={fieldErrors.companyName} id="buyer-company-name" label="Nazwa firmy" wide>
                  <input
                    className="buyer-profile-input"
                    id="buyer-company-name"
                    onChange={(event) => updateField("companyName", event.target.value)}
                    value={formState.companyName}
                  />
                </Field>
                <Field error={fieldErrors.nip} id="buyer-nip" label="NIP">
                  <input
                    className="buyer-profile-input"
                    id="buyer-nip"
                    inputMode="numeric"
                    onChange={(event) => updateField("nip", event.target.value)}
                    value={formState.nip}
                  />
                </Field>
              </>
            ) : null}
          </div>
        </section>

        <section className="buyer-profile-section">
          <h2 className="buyer-profile-section-title">Adres</h2>
          <div className="buyer-profile-grid">
            <Field error={fieldErrors.country} id="buyer-country" label="Kraj">
              <input
                autoComplete="country-name"
                className="buyer-profile-input"
                id="buyer-country"
                onChange={(event) => updateField("country", event.target.value)}
                value={formState.country}
              />
            </Field>

            <Field error={fieldErrors.city} id="buyer-city" label="Miasto">
              <input
                autoComplete="address-level2"
                className="buyer-profile-input"
                id="buyer-city"
                onChange={(event) => updateField("city", event.target.value)}
                value={formState.city}
              />
            </Field>

            <Field error={fieldErrors.street} id="buyer-street" label="Ulica" wide>
              <input
                autoComplete="street-address"
                className="buyer-profile-input"
                id="buyer-street"
                onChange={(event) => updateField("street", event.target.value)}
                value={formState.street}
              />
            </Field>

            <Field error={fieldErrors.houseNumber} id="buyer-house-number" label="Numer domu">
              <input
                className="buyer-profile-input"
                id="buyer-house-number"
                onChange={(event) => updateField("houseNumber", event.target.value)}
                value={formState.houseNumber}
              />
            </Field>

            <Field error={fieldErrors.apartmentNumber} id="buyer-apartment-number" label="Numer lokalu">
              <input
                className="buyer-profile-input"
                id="buyer-apartment-number"
                onChange={(event) => updateField("apartmentNumber", event.target.value)}
                value={formState.apartmentNumber}
              />
            </Field>

            <Field error={fieldErrors.postalCode} id="buyer-postal-code" label="Kod pocztowy">
              <input
                autoComplete="postal-code"
                className="buyer-profile-input"
                id="buyer-postal-code"
                onChange={(event) => updateField("postalCode", event.target.value)}
                value={formState.postalCode}
              />
            </Field>

            <Field error={fieldErrors.postOffice} id="buyer-post-office" label="Poczta">
              <input
                className="buyer-profile-input"
                id="buyer-post-office"
                onChange={(event) => updateField("postOffice", event.target.value)}
                value={formState.postOffice}
              />
            </Field>
          </div>
        </section>

        {errorMessage ? <p className="buyer-profile-form-error">{errorMessage}</p> : null}

        <div className="buyer-profile-actions">
          <button className="btn btn-primary buyer-profile-submit" disabled={isSubmitting} type="submit">
            {isSubmitting ? "Zapisywanie..." : "Zapisz profil kupującego"}
          </button>
        </div>
      </form>
    </div>
  );
}

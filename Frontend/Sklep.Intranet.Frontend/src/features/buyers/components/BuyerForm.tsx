import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import type { Buyer } from "@/features/buyers/types/buyer";
import BuyerAccountPickerModal from "@/features/buyers/components/BuyerAccountPickerModal";
import {
  genderOptions,
  identityDocumentTypeOptions,
  invoiceBuyerKindOptions,
  type BuyerFormState,
  type BuyerTab,
  type EditableBuyerField,
} from "@/features/buyers/types/buyerForm";
import { formatMoney } from "@/utils/format";
import { useState } from "react";

interface BuyerFormProps {
  activeTab: BuyerTab;
  availableAccounts: import("@/features/buyers/api/buyerApi").BuyerAccountPickerItem[];
  formState: BuyerFormState;
  isCreating: boolean;
  isSaving: boolean;
  onCancel: () => void;
  onDelete: () => void;
  onSave: () => void;
  onTabChange: (tab: BuyerTab) => void;
  onUpdateField: <TField extends EditableBuyerField>(
    field: TField,
    value: BuyerFormState[TField]
  ) => void;
  selectedBuyer: Buyer | null;
  validationErrors: Record<string, string>;
}

const tabs: { key: BuyerTab; label: string }[] = [
  { key: "personal", label: "Dane osobowe" },
  { key: "address", label: "Adres" },
  { key: "account", label: "Konto" },
  { key: "summary", label: "Podsumowanie" },
];

export default function BuyerForm({
  activeTab,
  availableAccounts,
  formState,
  isCreating,
  isSaving,
  onCancel,
  onDelete,
  onSave,
  onTabChange,
  onUpdateField,
  selectedBuyer,
  validationErrors,
}: BuyerFormProps) {
  const [isAccountModalOpen, setIsAccountModalOpen] = useState(false);

  if (!selectedBuyer && !isCreating) {
    return <div className="empty-box">Wybierz pozycje z listy.</div>;
  }

  return (
    <div className="entity-editor">
      <div className="entity-editor-summary">
        <div>
          <p className="entity-editor-kicker">Kupujący</p>
          <h2 className="entity-editor-title">
            {formState.firstName || "Nowy"} {formState.lastName}
          </h2>
        </div>

        <div className="entity-editor-stats">
          <div className="editor-stat-card">
            <span>Status</span>
            <strong>{formState.status}</strong>
          </div>
          <div className="editor-stat-card">
            <span>Wartosc</span>
            <strong>{formatMoney(formState.totalSpent, "zl")}</strong>
          </div>
        </div>
      </div>

      <div className="editor-tabs" role="tablist" aria-label="Sekcje kupującego">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={`editor-tab ${activeTab === tab.key ? "is-active" : ""}`}
            onClick={() => onTabChange(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "personal" ? (
        <section className="editor-section">
          <div className="editor-section-heading">
            <h3>Dane podstawowe</h3>
            <p>Główne dane kupującego i dokument toźsamości.</p>
          </div>

          <div className="form-grid-2 form-grid-3-xl">
            <Input
              error={validationErrors.firstName}
              id="firstName"
              label="Imię"
              onValueChange={(value) => onUpdateField("firstName", value)}
              value={formState.firstName}
            />
            <Input
              error={validationErrors.middleName}
              id="middleName"
              label="Drugie imie"
              onValueChange={(value) => onUpdateField("middleName", value)}
              value={formState.middleName}
            />
            <Input
              error={validationErrors.lastName}
              id="lastName"
              label="Nazwisko"
              onValueChange={(value) => onUpdateField("lastName", value)}
              value={formState.lastName}
            />
            <Input
              error={validationErrors.pesel}
              id="pesel"
              label="PESEL"
              onValueChange={(value) => onUpdateField("pesel", value)}
              value={formState.pesel}
            />
            <Select
              error={validationErrors.gender}
              id="gender"
              label="Plec"
              onValueChange={(value) => onUpdateField("gender", value)}
              value={formState.gender}
            >
              {genderOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <Input
              error={validationErrors.birthDate}
              id="birthDate"
              label="Data urodzenia"
              onValueChange={(value) => onUpdateField("birthDate", value)}
              type="date"
              value={formState.birthDate}
            />
            <Input
              error={validationErrors.contactPhoneNumber}
              id="contactPhoneNumber"
              label="Telefon"
              onValueChange={(value) => onUpdateField("contactPhoneNumber", value)}
              value={formState.contactPhoneNumber}
            />
            <Input
              error={validationErrors.contactEmail}
              id="contactEmail"
              label="E-mail kontaktowy"
              onValueChange={(value) => onUpdateField("contactEmail", value)}
              value={formState.contactEmail}
            />
            <Select
              error={validationErrors.identityDocumentType}
              id="identityDocumentType"
              label="Typ dokumentu"
              onValueChange={(value) => onUpdateField("identityDocumentType", value)}
              value={formState.identityDocumentType}
            >
              {identityDocumentTypeOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            <Input
              error={validationErrors.identityDocumentNumber}
              containerClassName="field-wide"
              id="identityDocumentNumber"
              label="Numer dokumentu"
              onValueChange={(value) => onUpdateField("identityDocumentNumber", value)}
              value={formState.identityDocumentNumber}
            />
            <Select
              error={validationErrors.invoiceBuyerKind}
              id="invoiceBuyerKind"
              label="Nabywca na fakturze"
              onValueChange={(value) => onUpdateField("invoiceBuyerKind", value)}
              value={formState.invoiceBuyerKind}
            >
              {invoiceBuyerKindOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </Select>
            {formState.invoiceBuyerKind === "1" ? (
              <>
                <Input
                  error={validationErrors.companyName}
                  id="companyName"
                  label="Nazwa firmy"
                  onValueChange={(value) => onUpdateField("companyName", value)}
                  value={formState.companyName}
                />
                <Input
                  error={validationErrors.nip}
                  id="nip"
                  label="NIP"
                  onValueChange={(value) => onUpdateField("nip", value)}
                  value={formState.nip}
                />
              </>
            ) : null}
          </div>
        </section>
      ) : null}

      {activeTab === "address" ? (
        <section className="editor-section">
          <div className="editor-section-heading">
            <h3>Adres</h3>
            <p>Dane adresowe z profilu kupującego.</p>
          </div>

          <div className="form-grid-2">
            <Input
              error={validationErrors.country}
              id="country"
              label="Kraj"
              onValueChange={(value) => onUpdateField("country", value)}
              value={formState.country}
            />
            <Input
              error={validationErrors.city}
              id="city"
              label="Miasto"
              onValueChange={(value) => onUpdateField("city", value)}
              value={formState.city}
            />
            <Input
              error={validationErrors.street}
              id="street"
              label="Ulica"
              onValueChange={(value) => onUpdateField("street", value)}
              value={formState.street}
            />
            <Input
              error={validationErrors.houseNumber}
              id="houseNumber"
              label="Nr domu"
              onValueChange={(value) => onUpdateField("houseNumber", value)}
              value={formState.houseNumber}
            />
            <Input
              error={validationErrors.apartmentNumber}
              id="apartmentNumber"
              label="Nr lokalu"
              onValueChange={(value) => onUpdateField("apartmentNumber", value)}
              value={formState.apartmentNumber}
            />
            <Input
              error={validationErrors.postalCode}
              id="postalCode"
              label="Kod pocztowy"
              onValueChange={(value) => onUpdateField("postalCode", value)}
              value={formState.postalCode}
            />
            <Input
              error={validationErrors.postOffice}
              containerClassName="field-wide"
              id="postOffice"
              label="Poczta"
              onValueChange={(value) => onUpdateField("postOffice", value)}
              value={formState.postOffice}
            />
          </div>
        </section>
      ) : null}

      {activeTab === "account" ? (
        <section className="editor-section">
          <div className="editor-section-heading">
            <h3>Konto</h3>
            <p>Parametry konta powiązanego z profilem kupującego.</p>
          </div>

          <BuyerAccountPickerModal
            accounts={availableAccounts}
            isOpen={isAccountModalOpen}
            onClose={() => setIsAccountModalOpen(false)}
            onSelectAccount={(account) => {
              onUpdateField("userId", account.id);
              onUpdateField("userName", account.userName);
              onUpdateField("email", account.email);
              onUpdateField("isEmailConfirmed", account.isEmailConfirmed);
              onUpdateField("isActive", account.isActive);
            }}
            selectedUserId={formState.userId}
          />

          <div className="form-grid-2">
            <Input
              error={validationErrors.userId}
              id="userName"
              label="Login"
              readOnly
              value={formState.userName}
            />
            <Input
              readOnly
              id="email"
              label="E-mail"
              value={formState.email}
            />
            <div className="actions-row">
              <Button
                onClick={() => setIsAccountModalOpen(true)}
                disabled={isSaving}
                type="button"
              >
                Wybierz konto
              </Button>
              {formState.userId ? (
                <Button
                  variant="secondary"
                  onClick={() => {
                    onUpdateField("userId", "");
                    onUpdateField("userName", "");
                    onUpdateField("email", "");
                    onUpdateField("isEmailConfirmed", false);
                    onUpdateField("isActive", true);
                  }}
                  disabled={isSaving}
                  type="button"
                >
                  Wyczyść
                </Button>
              ) : null}
            </div>
            <label className="checkbox-field">
              <input
                type="checkbox"
                checked={formState.isEmailConfirmed}
                disabled
              />
              Email potwierdzony
            </label>
            <label className="checkbox-field">
              <input
                type="checkbox"
                checked={formState.isActive}
                disabled
              />
              Konto aktywne
            </label>
          </div>
        </section>
      ) : null}

      {activeTab === "summary" ? (
        <section className="editor-section">
          <div className="editor-section-heading">
            <h3>Podsumowanie</h3>
            <p>Podstawowe statystyki zakupowe kupującego.</p>
          </div>

          <div className="summary-grid">
            <div className="summary-card">
              <span>Liczba zamówień</span>
              <strong>{formState.orderCount}</strong>
            </div>
            <div className="summary-card">
              <span>Laczna wartosc</span>
              <strong>{formatMoney(formState.totalSpent, "zl")}</strong>
            </div>
            <div className="summary-card">
              <span>Status</span>
              <strong>{selectedBuyer?.status ?? formState.status}</strong>
            </div>
          </div>
        </section>
      ) : null}

      <div className="editor-footer-actions">
        <Button variant="success" onClick={onSave} disabled={isSaving}>
          {isSaving ? "Zapisywanie..." : "Zapisz"}
        </Button>
        <Button variant="secondary" onClick={onCancel} disabled={isSaving}>
          Anuluj
        </Button>
        {formState.id !== null ? (
          <Button variant="danger" onClick={onDelete} disabled={isSaving}>
            Usuń
          </Button>
        ) : null}
      </div>
    </div>
  );
}

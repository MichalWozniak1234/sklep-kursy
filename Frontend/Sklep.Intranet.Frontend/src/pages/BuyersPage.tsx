import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { buyerApi } from "../api/buyerApi";
import BuyerFilters from "../components/buyers/BuyerFilters";
import AdminPageLayout from "../components/layout/AdminPageLayout";
import type { Buyer, CreateBuyerRequest, UpdateBuyerRequest } from "../types/buyer";

type BuyerSortKey =
  | "id"
  | "fullName"
  | "email"
  | "city"
  | "status"
  | "orderCount"
  | "totalSpent";
type SortDirection = "asc" | "desc";
type BuyerTab = "personal" | "address" | "account" | "summary";

interface BuyerFormState {
  id: number | null;
  userName: string;
  email: string;
  isEmailConfirmed: boolean;
  isActive: boolean;
  firstName: string;
  middleName: string;
  lastName: string;
  pesel: string;
  gender: string;
  birthDate: string;
  contactPhoneNumber: string;
  contactEmail: string;
  identityDocumentType: string;
  identityDocumentNumber: string;
  country: string;
  city: string;
  street: string;
  houseNumber: string;
  apartmentNumber: string;
  postalCode: string;
  postOffice: string;
  orderCount: number;
  totalSpent: number;
  status: string;
}

const numericBuyerSortKeys: BuyerSortKey[] = ["id", "orderCount", "totalSpent"];

const genderOptions = [
  { value: "0", label: "Nieznana" },
  { value: "1", label: "Kobieta" },
  { value: "2", label: "Mezczyzna" },
  { value: "3", label: "Niebinarna" },
];

const identityDocumentTypeOptions = [
  { value: "0", label: "Dowod osobisty" },
  { value: "1", label: "Paszport" },
  { value: "2", label: "Karta pobytu" },
  { value: "3", label: "Prawo jazdy" },
  { value: "4", label: "Inny" },
];

const emptyFormState: BuyerFormState = {
  id: null,
  userName: "",
  email: "",
  isEmailConfirmed: false,
  isActive: true,
  firstName: "",
  middleName: "",
  lastName: "",
  pesel: "",
  gender: "0",
  birthDate: "",
  contactPhoneNumber: "",
  contactEmail: "",
  identityDocumentType: "0",
  identityDocumentNumber: "",
  country: "",
  city: "",
  street: "",
  houseNumber: "",
  apartmentNumber: "",
  postalCode: "",
  postOffice: "",
  orderCount: 0,
  totalSpent: 0,
  status: "Nowy",
};

export default function BuyersPage() {
  const [buyers, setBuyers] = useState<Buyer[]>([]);
  const [selectedBuyerId, setSelectedBuyerId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<BuyerTab>("personal");
  const [formState, setFormState] = useState<BuyerFormState>(emptyFormState);
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [sortKey, setSortKey] = useState<BuyerSortKey>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  async function loadBuyers() {
    setIsLoading(true);
    setErrorMessage("");

    try {
      const data = await buyerApi.getAllBuyers();
      setBuyers(data);

      if (data.length > 0) {
        const selectedBuyer = data.find((buyer) => buyer.id === selectedBuyerId) ?? data[0];
        setSelectedBuyerId(selectedBuyer.id);
        fillFormFromBuyer(selectedBuyer);
      } else {
        setSelectedBuyerId(null);
        setFormState(emptyFormState);
      }
    } catch (error) {
      console.error("Error while loading buyers:", error);
      setErrorMessage("Nie udalo sie pobrac kupujacych z API.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    void loadBuyers();
  }, []);

  function fillFormFromBuyer(buyer: Buyer) {
    setFormState({
      id: buyer.id,
      userName: buyer.userName,
      email: buyer.email,
      isEmailConfirmed: buyer.isEmailConfirmed,
      isActive: buyer.isActive,
      firstName: buyer.firstName,
      middleName: buyer.middleName,
      lastName: buyer.lastName,
      pesel: buyer.pesel,
      gender: buyer.gender.toString(),
      birthDate: buyer.birthDate ?? "",
      contactPhoneNumber: buyer.contactPhoneNumber,
      contactEmail: buyer.contactEmail,
      identityDocumentType: buyer.identityDocumentType.toString(),
      identityDocumentNumber: buyer.identityDocumentNumber,
      country: buyer.country,
      city: buyer.city,
      street: buyer.street,
      houseNumber: buyer.houseNumber,
      apartmentNumber: buyer.apartmentNumber,
      postalCode: buyer.postalCode,
      postOffice: buyer.postOffice,
      orderCount: buyer.orderCount,
      totalSpent: buyer.totalSpent,
      status: buyer.status,
    });
  }

  function handleSelectBuyer(buyer: Buyer) {
    setSelectedBuyerId(buyer.id);
    fillFormFromBuyer(buyer);
  }

  function handleNewBuyer() {
    setSelectedBuyerId(null);
    setActiveTab("personal");
    setFormState(emptyFormState);
  }

  function handleInputChange(
    event: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value, type } = event.target;
    const nextValue =
      type === "checkbox" && event.target instanceof HTMLInputElement
        ? event.target.checked
        : value;

    setFormState((previousState) => ({
      ...previousState,
      [name]: nextValue,
    }));
  }

  async function handleSave() {
    setIsSaving(true);
    setErrorMessage("");

    try {
      if (
        !formState.userName.trim() ||
        !formState.email.trim() ||
        !formState.firstName.trim() ||
        !formState.lastName.trim()
      ) {
        setErrorMessage("Login, e-mail, imie i nazwisko sa wymagane.");
        return;
      }

      const requestPayload: CreateBuyerRequest = {
        userName: formState.userName.trim(),
        email: formState.email.trim(),
        isEmailConfirmed: formState.isEmailConfirmed,
        isActive: formState.isActive,
        firstName: formState.firstName.trim(),
        middleName: formState.middleName.trim(),
        lastName: formState.lastName.trim(),
        pesel: formState.pesel.trim(),
        gender: Number(formState.gender),
        birthDate: formState.birthDate || null,
        contactPhoneNumber: formState.contactPhoneNumber.trim(),
        contactEmail: formState.contactEmail.trim(),
        identityDocumentType: Number(formState.identityDocumentType),
        identityDocumentNumber: formState.identityDocumentNumber.trim(),
        country: formState.country.trim(),
        city: formState.city.trim(),
        street: formState.street.trim(),
        houseNumber: formState.houseNumber.trim(),
        apartmentNumber: formState.apartmentNumber.trim(),
        postalCode: formState.postalCode.trim(),
        postOffice: formState.postOffice.trim(),
      };

      if (formState.id === null) {
        await buyerApi.createBuyer(requestPayload);
      } else {
        const updateRequest: UpdateBuyerRequest = {
          id: formState.id,
          ...requestPayload,
        };

        await buyerApi.updateBuyer(updateRequest);
      }

      await loadBuyers();
    } catch (error) {
      console.error("Error while saving buyer:", error);
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setErrorMessage(error.response?.data?.message ?? "Nie udalo sie zapisac kupujacego.");
      } else {
        setErrorMessage("Nie udalo sie zapisac kupujacego.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (formState.id === null) {
      return;
    }

    const confirmed = window.confirm("Czy na pewno chcesz usunac tego kupujacego?");
    if (!confirmed) {
      return;
    }

    setIsSaving(true);
    setErrorMessage("");

    try {
      await buyerApi.deleteBuyer(formState.id);
      await loadBuyers();
    } catch (error) {
      console.error("Error while deleting buyer:", error);
      if (axios.isAxiosError<{ message?: string }>(error)) {
        setErrorMessage(error.response?.data?.message ?? "Nie udalo sie usunac kupujacego.");
      } else {
        setErrorMessage("Nie udalo sie usunac kupujacego.");
      }
    } finally {
      setIsSaving(false);
    }
  }

  function handleCancel() {
    const selectedBuyer = buyers.find((buyer) => buyer.id === selectedBuyerId);

    if (selectedBuyer) {
      fillFormFromBuyer(selectedBuyer);
      return;
    }

    setFormState(emptyFormState);
  }

  function handleSortChange(nextSortKey: BuyerSortKey) {
    if (sortKey === nextSortKey) {
      setSortDirection((currentDirection) => (currentDirection === "asc" ? "desc" : "asc"));
      return;
    }

    setSortKey(nextSortKey);
    setSortDirection(numericBuyerSortKeys.includes(nextSortKey) ? "desc" : "asc");
  }

  const filteredBuyers = useMemo(() => {
    const filtered = buyers.filter((buyer) => {
      const haystack =
        `${buyer.fullName} ${buyer.userName} ${buyer.email} ${buyer.city} ${buyer.status}`.toLowerCase();
      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesStatus = !statusFilter || buyer.status === statusFilter;
      const matchesCity = buyer.city.toLowerCase().includes(cityFilter.toLowerCase());

      return matchesText && matchesStatus && matchesCity;
    });

    return [...filtered].sort((left, right) => {
      const direction = sortDirection === "asc" ? 1 : -1;

      if (sortKey === "id" || sortKey === "orderCount" || sortKey === "totalSpent") {
        return (left[sortKey] - right[sortKey]) * direction;
      }

      return left[sortKey].localeCompare(right[sortKey]) * direction;
    });
  }, [buyers, cityFilter, searchText, sortDirection, sortKey, statusFilter]);

  const selectedBuyer = buyers.find((buyer) => buyer.id === selectedBuyerId) ?? null;

  return (
    <AdminPageLayout
      title="Panel kupujacych"
      description="Zarzadzaj profilami kupujacych, danymi kontaktowymi i statusem konta."
      errorMessage={errorMessage}
      detailsTitle={formState.id === null ? "Nowy kupujacy" : "Edycja kupujacego"}
      listTitle="Kupujacy"
      filters={
        <BuyerFilters
          searchText={searchText}
          onSearchTextChange={setSearchText}
          status={statusFilter}
          onStatusChange={setStatusFilter}
          city={cityFilter}
          onCityChange={setCityFilter}
          onRefresh={() => void loadBuyers()}
        />
      }
      list={
        isLoading ? (
          <div className="empty-box">Ladowanie...</div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>
                  <button className="sort-button" onClick={() => handleSortChange("id")}>
                    Id{sortKey === "id" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}
                  </button>
                </th>
                <th>
                  <button className="sort-button" onClick={() => handleSortChange("fullName")}>
                    Kupujacy
                    {sortKey === "fullName" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}
                  </button>
                </th>
                <th>
                  <button className="sort-button" onClick={() => handleSortChange("email")}>
                    E-mail
                    {sortKey === "email" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}
                  </button>
                </th>
                <th>
                  <button className="sort-button" onClick={() => handleSortChange("city")}>
                    Miasto
                    {sortKey === "city" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}
                  </button>
                </th>
                <th>
                  <button className="sort-button" onClick={() => handleSortChange("status")}>
                    Status
                    {sortKey === "status" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}
                  </button>
                </th>
                <th>
                  <button className="sort-button" onClick={() => handleSortChange("orderCount")}>
                    Zamowienia
                    {sortKey === "orderCount" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredBuyers.map((buyer) => (
                <tr
                  key={buyer.id}
                  className={selectedBuyerId === buyer.id ? "selected-row" : ""}
                  onClick={() => handleSelectBuyer(buyer)}
                >
                  <td>{buyer.id}</td>
                  <td>{buyer.fullName}</td>
                  <td>{buyer.email}</td>
                  <td>{buyer.city || "-"}</td>
                  <td>{buyer.status}</td>
                  <td>{buyer.orderCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )
      }
      details={
        <div className="entity-editor">
          <div className="entity-editor-summary">
            <div>
              <p className="entity-editor-kicker">Kupujacy</p>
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
                <strong>{formState.totalSpent.toFixed(2)} zl</strong>
              </div>
            </div>
          </div>

          <div className="editor-tabs" role="tablist" aria-label="Sekcje kupujacego">
            <button
              className={`editor-tab ${activeTab === "personal" ? "is-active" : ""}`}
              onClick={() => setActiveTab("personal")}
            >
              Dane osobowe
            </button>
            <button
              className={`editor-tab ${activeTab === "address" ? "is-active" : ""}`}
              onClick={() => setActiveTab("address")}
            >
              Adres
            </button>
            <button
              className={`editor-tab ${activeTab === "account" ? "is-active" : ""}`}
              onClick={() => setActiveTab("account")}
            >
              Konto
            </button>
            <button
              className={`editor-tab ${activeTab === "summary" ? "is-active" : ""}`}
              onClick={() => setActiveTab("summary")}
            >
              Podsumowanie
            </button>
          </div>

          {activeTab === "personal" ? (
            <section className="editor-section">
              <div className="editor-section-heading">
                <h3>Dane podstawowe</h3>
                <p>Glowne dane kupujacego i dokument tozsamosci.</p>
              </div>

              <div className="form-grid-2 form-grid-3-xl">
                <div className="field">
                  <label htmlFor="firstName">Imie</label>
                  <input id="firstName" name="firstName" value={formState.firstName} onChange={handleInputChange} />
                </div>
                <div className="field">
                  <label htmlFor="middleName">Drugie imie</label>
                  <input id="middleName" name="middleName" value={formState.middleName} onChange={handleInputChange} />
                </div>
                <div className="field">
                  <label htmlFor="lastName">Nazwisko</label>
                  <input id="lastName" name="lastName" value={formState.lastName} onChange={handleInputChange} />
                </div>
                <div className="field">
                  <label htmlFor="pesel">PESEL</label>
                  <input id="pesel" name="pesel" value={formState.pesel} onChange={handleInputChange} />
                </div>
                <div className="field">
                  <label htmlFor="gender">Plec</label>
                  <select id="gender" name="gender" value={formState.gender} onChange={handleInputChange}>
                    {genderOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="birthDate">Data urodzenia</label>
                  <input id="birthDate" name="birthDate" type="date" value={formState.birthDate} onChange={handleInputChange} />
                </div>
                <div className="field">
                  <label htmlFor="contactPhoneNumber">Telefon</label>
                  <input id="contactPhoneNumber" name="contactPhoneNumber" value={formState.contactPhoneNumber} onChange={handleInputChange} />
                </div>
                <div className="field">
                  <label htmlFor="contactEmail">E-mail kontaktowy</label>
                  <input id="contactEmail" name="contactEmail" value={formState.contactEmail} onChange={handleInputChange} />
                </div>
                <div className="field">
                  <label htmlFor="identityDocumentType">Typ dokumentu</label>
                  <select id="identityDocumentType" name="identityDocumentType" value={formState.identityDocumentType} onChange={handleInputChange}>
                    {identityDocumentTypeOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="field field-wide">
                  <label htmlFor="identityDocumentNumber">Numer dokumentu</label>
                  <input id="identityDocumentNumber" name="identityDocumentNumber" value={formState.identityDocumentNumber} onChange={handleInputChange} />
                </div>
              </div>
            </section>
          ) : null}

          {activeTab === "address" ? (
            <section className="editor-section">
              <div className="editor-section-heading">
                <h3>Adres</h3>
                <p>Dane adresowe z profilu kupujacego.</p>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="country">Kraj</label>
                  <input id="country" name="country" value={formState.country} onChange={handleInputChange} />
                </div>
                <div className="field">
                  <label htmlFor="city">Miasto</label>
                  <input id="city" name="city" value={formState.city} onChange={handleInputChange} />
                </div>
                <div className="field">
                  <label htmlFor="street">Ulica</label>
                  <input id="street" name="street" value={formState.street} onChange={handleInputChange} />
                </div>
                <div className="field">
                  <label htmlFor="houseNumber">Nr domu</label>
                  <input id="houseNumber" name="houseNumber" value={formState.houseNumber} onChange={handleInputChange} />
                </div>
                <div className="field">
                  <label htmlFor="apartmentNumber">Nr lokalu</label>
                  <input id="apartmentNumber" name="apartmentNumber" value={formState.apartmentNumber} onChange={handleInputChange} />
                </div>
                <div className="field">
                  <label htmlFor="postalCode">Kod pocztowy</label>
                  <input id="postalCode" name="postalCode" value={formState.postalCode} onChange={handleInputChange} />
                </div>
                <div className="field field-wide">
                  <label htmlFor="postOffice">Poczta</label>
                  <input id="postOffice" name="postOffice" value={formState.postOffice} onChange={handleInputChange} />
                </div>
              </div>
            </section>
          ) : null}

          {activeTab === "account" ? (
            <section className="editor-section">
              <div className="editor-section-heading">
                <h3>Konto</h3>
                <p>Parametry konta powiazanego z profilem kupujacego.</p>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label htmlFor="userName">Login</label>
                  <input id="userName" name="userName" value={formState.userName} onChange={handleInputChange} />
                </div>
                <div className="field">
                  <label htmlFor="email">E-mail</label>
                  <input id="email" name="email" value={formState.email} onChange={handleInputChange} />
                </div>
                <label className="checkbox-field">
                  <input name="isEmailConfirmed" type="checkbox" checked={formState.isEmailConfirmed} onChange={handleInputChange} />
                  Email potwierdzony
                </label>
                <label className="checkbox-field">
                  <input name="isActive" type="checkbox" checked={formState.isActive} onChange={handleInputChange} />
                  Konto aktywne
                </label>
              </div>
            </section>
          ) : null}

          {activeTab === "summary" ? (
            <section className="editor-section">
              <div className="editor-section-heading">
                <h3>Podsumowanie</h3>
                <p>Podstawowe statystyki zakupowe kupujacego.</p>
              </div>

              <div className="summary-grid">
                <div className="summary-card">
                  <span>Liczba zamowien</span>
                  <strong>{formState.orderCount}</strong>
                </div>
                <div className="summary-card">
                  <span>Laczna wartosc</span>
                  <strong>{formState.totalSpent.toFixed(2)} zl</strong>
                </div>
                <div className="summary-card">
                  <span>Status</span>
                  <strong>{selectedBuyer?.status ?? formState.status}</strong>
                </div>
              </div>
            </section>
          ) : null}

          <div className="editor-footer-actions">
            <button className="btn btn-success" onClick={() => void handleSave()} disabled={isSaving}>
              {isSaving ? "Zapisywanie..." : "Zapisz"}
            </button>
            <button className="btn btn-secondary" onClick={handleCancel} disabled={isSaving}>
              Anuluj
            </button>
            <button className="btn btn-primary" onClick={handleNewBuyer} disabled={isSaving}>
              Nowy
            </button>
            {formState.id !== null ? (
              <button className="btn btn-danger" onClick={() => void handleDelete()} disabled={isSaving}>
                Usun
              </button>
            ) : null}
          </div>
        </div>
      }
    />
  );
}

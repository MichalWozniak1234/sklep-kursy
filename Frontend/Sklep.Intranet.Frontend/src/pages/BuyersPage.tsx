import { useMemo, useState } from "react";
import BuyerFilters from "../components/buyers/BuyerFilters";
import AdminPageLayout from "../components/layout/AdminPageLayout";
import type { Buyer } from "../types/buyer";

type BuyerSortKey =
  | "id"
  | "firstName"
  | "lastName"
  | "email"
  | "city"
  | "status"
  | "orderCount"
  | "totalSpent";
type SortDirection = "asc" | "desc";
type BuyerTab = "personal" | "address" | "account" | "summary";

const numericBuyerSortKeys: BuyerSortKey[] = ["id", "orderCount", "totalSpent"];

function isNumericBuyerSortKey(sortKey: BuyerSortKey): sortKey is "id" | "orderCount" | "totalSpent" {
  return numericBuyerSortKeys.includes(sortKey);
}

const buyersSeed: Buyer[] = [
  {
    id: 1008,
    firstName: "Anna",
    middleName: "Maria",
    lastName: "Kowalska",
    email: "anna.kowalska@demo.pl",
    phone: "+48 600 111 222",
    city: "Warszawa",
    country: "Polska",
    status: "VIP",
    orderCount: 12,
    totalSpent: 4890,
  },
  {
    id: 1007,
    firstName: "Jan",
    middleName: "",
    lastName: "Nowak",
    email: "jan.nowak@demo.pl",
    phone: "+48 601 111 100",
    city: "Gdansk",
    country: "Polska",
    status: "Aktywny",
    orderCount: 4,
    totalSpent: 1220,
  },
  {
    id: 1006,
    firstName: "Ewa",
    middleName: "Joanna",
    lastName: "Maj",
    email: "ewa.maj@demo.pl",
    phone: "+48 602 222 333",
    city: "Krakow",
    country: "Polska",
    status: "Nowy",
    orderCount: 1,
    totalSpent: 370,
  },
];

export default function BuyersPage() {
  const [buyers] = useState<Buyer[]>(buyersSeed);
  const [selectedBuyerId, setSelectedBuyerId] = useState<number>(buyersSeed[0].id);
  const [activeTab, setActiveTab] = useState<BuyerTab>("personal");
  const [searchText, setSearchText] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [cityFilter, setCityFilter] = useState("");
  const [sortKey, setSortKey] = useState<BuyerSortKey>("id");
  const [sortDirection, setSortDirection] = useState<SortDirection>("desc");

  const selectedBuyer = buyers.find((buyer) => buyer.id === selectedBuyerId) ?? buyersSeed[0];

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
        `${buyer.firstName} ${buyer.middleName} ${buyer.lastName} ${buyer.email} ${buyer.city} ${buyer.status}`.toLowerCase();
      const matchesText = haystack.includes(searchText.toLowerCase());
      const matchesStatus = !statusFilter || buyer.status === statusFilter;
      const matchesCity = buyer.city.toLowerCase().includes(cityFilter.toLowerCase());

      return matchesText && matchesStatus && matchesCity;
    });

    return [...filtered].sort((left, right) => {
      const direction = sortDirection === "asc" ? 1 : -1;

      if (isNumericBuyerSortKey(sortKey)) {
        return (left[sortKey] - right[sortKey]) * direction;
      }

      return left[sortKey].localeCompare(right[sortKey]) * direction;
    });
  }, [buyers, cityFilter, searchText, sortDirection, sortKey, statusFilter]);

  return (
    <AdminPageLayout
      title="Panel kupujacych"
      description="Przyklad widoku dla encji z duza liczba pol. Formularz jest podzielony na sekcje i zakladki."
      detailsTitle="Edycja kupujacego"
      listTitle="Kupujacy"
      filters={
        <BuyerFilters
          searchText={searchText}
          onSearchTextChange={setSearchText}
          status={statusFilter}
          onStatusChange={setStatusFilter}
          city={cityFilter}
          onCityChange={setCityFilter}
          onRefresh={() => undefined}
        />
      }
      list={
        <table className="admin-table">
          <thead>
            <tr>
              <th>
                <button className="sort-button" onClick={() => handleSortChange("id")}>
                  Id{sortKey === "id" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}
                </button>
              </th>
              <th>
                <button className="sort-button" onClick={() => handleSortChange("firstName")}>
                  Imie
                  {sortKey === "firstName" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}
                </button>
              </th>
              <th>
                <button className="sort-button" onClick={() => handleSortChange("lastName")}>
                  Nazwisko
                  {sortKey === "lastName" ? ` ${sortDirection === "asc" ? "▲" : "▼"}` : ""}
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
                onClick={() => setSelectedBuyerId(buyer.id)}
              >
                <td>{buyer.id}</td>
                <td>{buyer.firstName}</td>
                <td>{buyer.lastName}</td>
                <td>{buyer.city}</td>
                <td>{buyer.status}</td>
                <td>{buyer.orderCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
      }
      details={
        <div className="entity-editor">
          <div className="entity-editor-summary">
            <div>
              <p className="entity-editor-kicker">Kupujacy</p>
              <h2 className="entity-editor-title">
                {selectedBuyer.firstName} {selectedBuyer.lastName}
              </h2>
            </div>

            <div className="entity-editor-stats">
              <div className="editor-stat-card">
                <span>Status</span>
                <strong>{selectedBuyer.status}</strong>
              </div>
              <div className="editor-stat-card">
                <span>Wartosc</span>
                <strong>{selectedBuyer.totalSpent.toFixed(0)} zl</strong>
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
                <p>Najczesciej edytowane pola sa w pierwszej sekcji.</p>
              </div>

              <div className="form-grid-2 form-grid-3-xl">
                <div className="field">
                  <label>Imie</label>
                  <input value={selectedBuyer.firstName} readOnly />
                </div>
                <div className="field">
                  <label>Drugie imie</label>
                  <input value={selectedBuyer.middleName || "-"} readOnly />
                </div>
                <div className="field">
                  <label>Nazwisko</label>
                  <input value={selectedBuyer.lastName} readOnly />
                </div>
                <div className="field">
                  <label>Email</label>
                  <input value={selectedBuyer.email} readOnly />
                </div>
                <div className="field">
                  <label>Telefon</label>
                  <input value={selectedBuyer.phone} readOnly />
                </div>
                <div className="field">
                  <label>Status klienta</label>
                  <input value={selectedBuyer.status} readOnly />
                </div>
              </div>
            </section>
          ) : null}

          {activeTab === "address" ? (
            <section className="editor-section">
              <div className="editor-section-heading">
                <h3>Adres</h3>
                <p>Adres jest osobna sekcja, wiec nie wydluza glownego formularza.</p>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label>Kraj</label>
                  <input value={selectedBuyer.country} readOnly />
                </div>
                <div className="field">
                  <label>Miasto</label>
                  <input value={selectedBuyer.city} readOnly />
                </div>
                <div className="field">
                  <label>Ulica</label>
                  <input value="Przykladowa 12" readOnly />
                </div>
                <div className="field">
                  <label>Kod pocztowy</label>
                  <input value="00-001" readOnly />
                </div>
              </div>
            </section>
          ) : null}

          {activeTab === "account" ? (
            <section className="editor-section">
              <div className="editor-section-heading">
                <h3>Konto i zgody</h3>
                <p>Techniczne dane i ustawienia sa schowane w osobnej zakladce.</p>
              </div>

              <div className="form-grid-2">
                <div className="field">
                  <label>Login</label>
                  <input value={selectedBuyer.email} readOnly />
                </div>
                <div className="field">
                  <label>Rola</label>
                  <input value="Kupujacy" readOnly />
                </div>
                <div className="field">
                  <label>Zgoda marketingowa</label>
                  <input value="Tak" readOnly />
                </div>
                <div className="field">
                  <label>Zweryfikowany email</label>
                  <input value="Tak" readOnly />
                </div>
              </div>
            </section>
          ) : null}

          {activeTab === "summary" ? (
            <section className="editor-section">
              <div className="editor-section-heading">
                <h3>Podsumowanie</h3>
                <p>Podsumowania i metryki lepiej pokazywac osobno niz jako kolejne inputy.</p>
              </div>

              <div className="summary-grid">
                <div className="summary-card">
                  <span>Liczba zamowien</span>
                  <strong>{selectedBuyer.orderCount}</strong>
                </div>
                <div className="summary-card">
                  <span>Laczna wartosc</span>
                  <strong>{selectedBuyer.totalSpent.toFixed(0)} zl</strong>
                </div>
                <div className="summary-card">
                  <span>Ostatni zakup</span>
                  <strong>2026-04-10</strong>
                </div>
              </div>
            </section>
          ) : null}

          <div className="editor-footer-actions">
            <button className="btn btn-success">Zapisz</button>
            <button className="btn btn-secondary">Anuluj</button>
            <button className="btn btn-primary">Nowy</button>
          </div>
        </div>
      }
    />
  );
}

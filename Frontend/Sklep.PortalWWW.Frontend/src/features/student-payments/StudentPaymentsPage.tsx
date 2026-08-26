import { useCallback, useEffect, useMemo, useState } from "react";
import { studentPaymentsApi } from "@/features/student-payments/api";
import type { StudentBillingOverview } from "@/features/student-payments/types";

const money = (value: number, currency = "PLN") =>
  new Intl.NumberFormat("pl-PL", { style: "currency", currency }).format(value);
const date = (value: string | null) =>
  value ? new Intl.DateTimeFormat("pl-PL").format(new Date(value)) : "—";

export default function StudentPaymentsPage() {
  const [data, setData] = useState<StudentBillingOverview | null>(null);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [status, setStatus] = useState("all");
  const [year, setYear] = useState("all");
  const [discountOpen, setDiscountOpen] = useState(false);
  const [attachment, setAttachment] = useState<File | null>(null);
  const [form, setForm] = useState({
    category: "0",
    justification: "",
    requestedType: "0",
    requestedValue: "",
    requestedValidFrom: new Date().toISOString().slice(0, 7) + "-01",
    requestedValidTo: "",
  });

  const load = useCallback(async () => {
    try {
      setData(await studentPaymentsApi.getOverview());
      setError("");
    } catch {
      setError("Nie udało się pobrać rozliczeń.");
    }
  }, []);

  useEffect(() => {
    void load();
    const params = new URLSearchParams(window.location.hash.split("?")[1] ?? "");
    if (params.get("status") === "success") {
      const timer = window.setInterval(() => void load(), 2500);
      const stop = window.setTimeout(() => window.clearInterval(timer), 20000);
      return () => {
        window.clearInterval(timer);
        window.clearTimeout(stop);
      };
    }
  }, [load]);

  const years = useMemo(
    () => [...new Set(data?.charges.map((item) => item.billingYear) ?? [])].sort((a, b) => b - a),
    [data]
  );
  const charges = (data?.charges ?? []).filter(
    (item) =>
      (status === "all" || item.status === Number(status)) &&
      (year === "all" || item.billingYear === Number(year))
  );

  const pay = async (id: number) => {
    setBusyId(id);
    try {
      const result = await studentPaymentsApi.checkout(id);
      window.location.href = result.sessionUrl;
    } catch {
      setError("Nie udało się rozpocząć płatności.");
      setBusyId(null);
    }
  };

  const submitDiscount = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!data?.agreementId) return;
    setBusyId(-1);
    try {
      const created = await studentPaymentsApi.submitDiscount({
        agreementId: data.agreementId,
        category: Number(form.category),
        justification: form.justification,
        requestedType: Number(form.requestedType),
        requestedValue: Number(form.requestedValue),
        requestedValidFrom: form.requestedValidFrom,
        requestedValidTo: form.requestedValidTo || null,
      });
      if (attachment) {
        await studentPaymentsApi.uploadDiscountAttachment(created.id, attachment);
      }
      setAttachment(null);
      setDiscountOpen(false);
      await load();
    } catch {
      setError("Nie udało się złożyć wniosku. Sprawdź dane formularza.");
    } finally {
      setBusyId(null);
    }
  };

  if (!data && !error) return <div className="empty-state">Ładowanie rozliczeń…</div>;

  return (
    <section className="student-payments-page">
      <div className="student-payments-heading">
        <div>
          <p className="eyebrow">Finanse studenta</p>
          <h1>Płatności</h1>
          <p>Raty czesnego, wpłaty, faktury i wnioski o zniżkę.</p>
        </div>
        <button className="btn btn-primary" disabled={!data?.agreementId} onClick={() => setDiscountOpen(true)}>
          Złóż wniosek o zniżkę
        </button>
      </div>
      {error && <div className="form-error">{error}</div>}
      <div className="billing-summary-grid">
        <article><span>Do zapłaty</span><strong>{money(data?.amountDue ?? 0)}</strong></article>
        <article className="danger"><span>Zaległość</span><strong>{money(data?.overdueAmount ?? 0)}</strong></article>
        <article><span>Zapłacono łącznie</span><strong>{money(data?.totalPaid ?? 0)}</strong></article>
        <article><span>Następna rata</span><strong>{data?.nextCharge ? money(data.nextCharge.finalAmount) : "Brak"}</strong><small>{data?.nextCharge ? `do ${date(data.nextCharge.dueDate)}` : ""}</small></article>
      </div>

      <div className="billing-panel">
        <div className="billing-panel-title"><h2>Należności</h2><div className="billing-filters">
          <select value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">Wszystkie statusy</option><option value="0">Do zapłaty</option>
            <option value="2">Zaległe</option><option value="1">Opłacone</option><option value="3">Anulowane</option>
          </select>
          <select value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="all">Wszystkie lata</option>{years.map((item) => <option key={item}>{item}</option>)}
          </select>
        </div></div>
        <div className="billing-table-wrap"><table className="billing-table"><thead><tr><th>Okres</th><th>Termin</th><th>Kwota</th><th>Status</th><th /></tr></thead>
          <tbody>{charges.map((item) => <tr key={item.id}><td>{item.billingPeriod}</td><td>{date(item.dueDate)}</td><td>{money(item.finalAmount, item.currency)}{item.discountValue > 0 && <small className="billing-discount"> po zniżce</small>}</td><td><span className={`billing-status status-${item.status}`}>{item.statusLabel}</span></td><td>{(item.status === 0 || item.status === 2) && <button className="btn btn-primary btn-sm" disabled={busyId === item.id} onClick={() => void pay(item.id)}>{busyId === item.id ? "Przekierowanie…" : "Zapłać"}</button>}</td></tr>)}
          {!charges.length && <tr><td colSpan={5}>Brak należności dla wybranych filtrów.</td></tr>}</tbody></table></div>
      </div>

      <div className="billing-columns">
        <div className="billing-panel"><h2>Historia wpłat</h2>{data?.payments.map((item) => <div className="billing-list-row" key={item.id}><div><strong>{item.billingPeriod}</strong><small>{date(item.paidAt)} · {item.provider}</small></div><strong>{money(item.amount, item.currency)}</strong></div>)}</div>
        <div className="billing-panel"><h2>Faktury</h2>{data?.invoices.map((item) => <div className="billing-list-row" key={item.id}><div><strong>{item.invoiceNumber}</strong><small>{item.sourceType} · {date(item.issuedAt)}</small></div><button className="btn btn-outline btn-sm" onClick={() => void studentPaymentsApi.downloadInvoice(item.id)}>Pobierz PDF</button></div>)}</div>
      </div>

      <div className="billing-panel"><h2>Wnioski o zniżkę</h2>{data?.discountRequests.map((item) => <div className="billing-list-row" key={item.id}><div><strong>{item.statusLabel}</strong><small>{item.justification}</small></div><span>{item.approvedValue ?? item.requestedValue}{(item.approvedType ?? item.requestedType) === 0 ? "%" : " zł"}</span></div>)}</div>

      {discountOpen && <div className="billing-modal-backdrop"><form className="billing-modal" onSubmit={submitDiscount}><div className="billing-panel-title"><h2>Wniosek o zniżkę</h2><button type="button" onClick={() => setDiscountOpen(false)}>✕</button></div>
        <label>Kategoria<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}><option value="0">Rodzic jest pracownikiem</option><option value="1">Jestem pracownikiem</option><option value="2">Trudna sytuacja finansowa</option><option value="3">Inna</option></select></label>
        <label>Uzasadnienie<textarea required minLength={10} value={form.justification} onChange={(e) => setForm({ ...form, justification: e.target.value })} /></label>
        <div className="billing-form-row"><label>Rodzaj<select value={form.requestedType} onChange={(e) => setForm({ ...form, requestedType: e.target.value })}><option value="0">Procent</option><option value="1">Kwota</option></select></label><label>Wartość<input required min="0.01" step="0.01" type="number" value={form.requestedValue} onChange={(e) => setForm({ ...form, requestedValue: e.target.value })} /></label></div>
        <div className="billing-form-row"><label>Od<input required type="date" value={form.requestedValidFrom} onChange={(e) => setForm({ ...form, requestedValidFrom: e.target.value })} /></label><label>Do<input type="date" value={form.requestedValidTo} onChange={(e) => setForm({ ...form, requestedValidTo: e.target.value })} /></label></div>
        <label>Załącznik (opcjonalnie, PDF/JPG/PNG do 10 MB)<input accept=".pdf,.png,.jpg,.jpeg" type="file" onChange={(e) => setAttachment(e.target.files?.[0] ?? null)} /></label>
        <button className="btn btn-primary" disabled={busyId === -1}>{busyId === -1 ? "Wysyłanie…" : "Wyślij wniosek"}</button>
      </form></div>}
    </section>
  );
}

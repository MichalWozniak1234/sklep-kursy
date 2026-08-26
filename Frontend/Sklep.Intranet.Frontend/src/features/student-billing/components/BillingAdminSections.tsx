import { useCallback, useEffect, useState } from "react";
import Button from "@/components/ui/Button";
import { studentBillingAdminApi } from "@/features/student-billing/api";
import type {
  BillingAgreement,
  DiscountRequestAdmin,
  StudentBilling,
  TuitionRate,
} from "@/features/student-billing/types";
import type { StudyPlanListItem } from "@/features/study-plans/types/studyPlan";
import { formatMoney } from "@/utils/format";

export function StudyPlanTuitionRates({ studyPlanId }: { studyPlanId: number }) {
  const [rates, setRates] = useState<TuitionRate[]>([]);
  const [amount, setAmount] = useState("");
  const [validFrom, setValidFrom] = useState(new Date().toISOString().slice(0, 7) + "-01");
  const [reason, setReason] = useState("");
  const load = useCallback(() => studentBillingAdminApi.getRates(studyPlanId).then(setRates), [studyPlanId]);
  useEffect(() => { void load(); }, [load]);
  const add = async () => {
    await studentBillingAdminApi.addRate(studyPlanId, {
      monthlyGrossAmount: Number(amount), currency: "PLN", validFrom, changeReason: reason,
    });
    setAmount(""); setReason(""); await load();
  };
  return <section className="editor-section"><div className="editor-section-heading"><h3>Stawki czesnego</h3><p>Nowa wersja wpływa tylko na niewygenerowane raty.</p></div>
    <div className="form-grid-3"><label>Kwota brutto<input type="number" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} /></label><label>Od miesiąca<input type="date" value={validFrom} onChange={(e) => setValidFrom(e.target.value)} /></label><label>Uzasadnienie<input value={reason} onChange={(e) => setReason(e.target.value)} /></label></div>
    <Button disabled={!amount || !validFrom} onClick={() => void add()} type="button">Dodaj stawkę</Button>
    <div className="billing-admin-list">{rates.map((item) => <div key={item.id}><strong>{formatMoney(item.monthlyGrossAmount, item.currency)}</strong><span>{item.validFrom} — {item.validTo ?? "bezterminowo"}</span><small>{item.changeReason}</small></div>)}</div>
  </section>;
}

export function StudentFinancialSection({ studentId, plans }: { studentId: number; plans: StudyPlanListItem[] }) {
  const [agreement, setAgreement] = useState<Partial<BillingAgreement>>({});
  const [billing, setBilling] = useState<StudentBilling | null>(null);
  const load = useCallback(async () => {
    const [billingResult, agreementResult] = await Promise.all([
      studentBillingAdminApi.getStudentBilling(studentId),
      studentBillingAdminApi.getAgreement(studentId).catch(() => null),
    ]);
    setBilling(billingResult);
    setAgreement(agreementResult ?? { installmentCount: 12, dueDayOfMonth: 10, status: 1, firstBillingMonth: new Date().toISOString().slice(0, 7) + "-01" });
  }, [studentId]);
  useEffect(() => { void load(); }, [load]);
  const field = (name: keyof BillingAgreement, value: string | number) => setAgreement((current) => ({ ...current, [name]: value }));
  const save = async () => {
    await studentBillingAdminApi.saveAgreement(studentId, {
      studyPlanId: Number(agreement.studyPlanId), installmentCount: Number(agreement.installmentCount),
      firstBillingMonth: agreement.firstBillingMonth, dueDayOfMonth: Number(agreement.dueDayOfMonth),
      endDate: agreement.endDate || null, status: Number(agreement.status ?? 1), payerKind: 0,
      payerName: agreement.payerName ?? "", payerNip: agreement.payerNip ?? "",
      payerAddress: agreement.payerAddress ?? "", payerEmail: agreement.payerEmail ?? "",
    });
    await load();
  };
  return <section className="editor-section"><div className="editor-section-heading"><h3>Umowa finansowa</h3><p>Stawka bazowa pochodzi z planu studiów.</p></div>
    <div className="billing-admin-summary"><span>Saldo: <strong>{formatMoney(billing?.amountDue ?? 0, "PLN")}</strong></span><span>Zaległość: <strong>{formatMoney(billing?.overdueAmount ?? 0, "PLN")}</strong></span></div>
    <div className="form-grid-3"><label>Plan<select value={agreement.studyPlanId ?? ""} onChange={(e) => field("studyPlanId", Number(e.target.value))}><option value="">Wybierz</option>{plans.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label><label>Liczba rat<input type="number" value={agreement.installmentCount ?? 12} onChange={(e) => field("installmentCount", Number(e.target.value))} /></label><label>Dzień płatności<input type="number" min={1} max={28} value={agreement.dueDayOfMonth ?? 10} onChange={(e) => field("dueDayOfMonth", Number(e.target.value))} /></label></div>
    <div className="form-grid-2"><label>Pierwszy miesiąc<input type="date" value={agreement.firstBillingMonth ?? ""} onChange={(e) => field("firstBillingMonth", e.target.value)} /></label><label>Status<select value={agreement.status ?? 1} onChange={(e) => field("status", Number(e.target.value))}><option value={0}>Szkic</option><option value={1}>Aktywna</option><option value={2}>Wstrzymana</option><option value={3}>Zamknięta</option></select></label></div>
    <div className="form-grid-2"><label>Nabywca<input value={agreement.payerName ?? ""} onChange={(e) => field("payerName", e.target.value)} /></label><label>E-mail płatnika<input value={agreement.payerEmail ?? ""} onChange={(e) => field("payerEmail", e.target.value)} /></label><label>Adres<input value={agreement.payerAddress ?? ""} onChange={(e) => field("payerAddress", e.target.value)} /></label><label>NIP<input value={agreement.payerNip ?? ""} onChange={(e) => field("payerNip", e.target.value)} /></label></div>
    <div className="editor-actions"><Button onClick={() => void save()} type="button">Zapisz umowę</Button><Button onClick={async () => { await studentBillingAdminApi.generateCurrent(studentId); await load(); }} type="button" variant="secondary">Nalicz ratę teraz</Button></div>
    <div className="billing-admin-list">{billing?.charges.map((item) => <div key={item.id}><strong>{item.billingPeriod} · {formatMoney(item.finalAmount, item.currency)}</strong><span>{item.statusLabel} · termin {item.dueDate}</span>{item.status !== 1 && item.status !== 3 && <button onClick={async () => { await studentBillingAdminApi.cancelCharge(item.id); await load(); }}>Anuluj</button>}</div>)}</div>
  </section>;
}

export function DiscountRequestsQueue() {
  const [items, setItems] = useState<DiscountRequestAdmin[]>([]);
  const [status, setStatus] = useState("1");
  const load = useCallback(() => studentBillingAdminApi.getDiscounts(status === "all" ? undefined : Number(status)).then(setItems), [status]);
  useEffect(() => { void load(); }, [load]);
  const decide = async (item: DiscountRequestAdmin, approve: boolean) => {
    await studentBillingAdminApi.decideDiscount(item.id, {
      approve, approvedType: approve ? item.requestedType : null,
      approvedValue: approve ? item.requestedValue : null,
      validFrom: approve ? item.requestedValidFrom : null, validTo: approve ? item.requestedValidTo : null,
      comment: approve ? "Zatwierdzono" : "Odrzucono",
    });
    await load();
  };
  return <section className="discount-queue"><div className="editor-section-heading"><h2>Wnioski o zniżkę</h2><select value={status} onChange={(e) => setStatus(e.target.value)}><option value="all">Wszystkie</option><option value="1">Złożone</option><option value="2">Zatwierdzone</option><option value="3">Odrzucone</option></select></div>
    {items.map((item) => <article key={item.id}><div><strong>{item.studentName}</strong><p>{item.justification}</p><small>Wniosek: {item.requestedValue}{item.requestedType === 0 ? "%" : " zł"} · od {item.requestedValidFrom}</small>{item.hasAttachment && <button onClick={() => void studentBillingAdminApi.downloadDiscountAttachment(item.id)}>Pobierz załącznik</button>}</div>{item.status === 1 && <div><Button onClick={() => void decide(item, true)} type="button">Zatwierdź</Button><Button onClick={() => void decide(item, false)} type="button" variant="danger">Odrzuć</Button></div>}</article>)}
  </section>;
}

import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { studentStudyPlanApi } from "@/features/study-plans/api/studentStudyPlanApi";
import type { MyStudyPlanListItem } from "@/features/study-plans/types/studentStudyPlan";

export default function StudentStudyPlansListPage() {
  const [plans, setPlans] = useState<MyStudyPlanListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadPlans() {
      setIsLoading(true);
      setError(null);
      try {
        const data = await studentStudyPlanApi.getMyStudyPlans();
        if (!cancelled) {
          setPlans(data);
        }
      } catch (loadError) {
        if (!cancelled) {
          setPlans([]);
          setError(
            isAxiosError(loadError)
              ? "Nie udało się pobrać listy planów studiów."
              : "Nie udało się pobrać listy planów studiów.",
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadPlans();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="page-layout my-courses-page study-plans-page">
      <nav aria-label="Breadcrumb" className="my-course-breadcrumbs">
        <a href="#home">Strona główna</a>
        <span aria-hidden="true">&gt;</span>
        <span>Lista planów</span>
      </nav>

      <div className="page-layout-body">
        <section className="study-plans-list-header">
          <h1>
            <i className="bi bi-list-ul" aria-hidden="true" />
            Wybierz plan studiów
          </h1>
        </section>

        {isLoading ? (
          <div className="empty-state">
            <p className="home-section-subtitle">Ładowanie planów...</p>
          </div>
        ) : error ? (
          <div className="empty-state">
            <p className="empty-state-title">{error}</p>
          </div>
        ) : plans.length === 0 ? (
          <div className="empty-state">
            <p className="empty-state-title">Brak dostępnych planów studiów</p>
            <p className="home-section-subtitle">
              Plan zostanie przypisany przez dziekana lub odblokuje się po zakupie kursu.
            </p>
          </div>
        ) : (
          <ul className="study-plans-list">
            {plans.map((plan) => (
              <li key={plan.id}>
                <a className="study-plans-list-item" href={`#study-plans/${plan.id}`}>
                  <span
                    className={`study-plans-list-item__icon${
                      plan.type === 1 ? " study-plans-list-item__icon--degree" : ""
                    }`}
                    aria-hidden="true"
                  >
                    <i className={plan.type === 1 ? "bi bi-windows" : "bi bi-plug-fill"} />
                  </span>
                  <span className="study-plans-list-item__content">
                    <strong>{plan.name}</strong>
                    {plan.badgeLabel ? (
                      <span className="study-plans-list-item__badge">{plan.badgeLabel}</span>
                    ) : null}
                  </span>
                  <i className="bi bi-chevron-right study-plans-list-item__arrow" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

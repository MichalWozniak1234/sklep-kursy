import type { ReactNode } from "react";
import { AdminFeedbackContext } from "./AdminFeedbackContext";
import FormStatusMessage from "./FormStatusMessage";
import Panel from "./Panel";
import TopBar from "./TopBar";

interface AdminPageLayoutProps {
  title?: string;
  description?: string;
  filters: ReactNode;
  detailsTitle: string;
  details: ReactNode;
  listTitle: string;
  list: ReactNode;
  errorMessage?: string;
  successMessage?: string;
}

export default function AdminPageLayout({
  title,
  description,
  filters,
  detailsTitle,
  details,
  listTitle,
  list,
  errorMessage,
  successMessage,
}: AdminPageLayoutProps) {
  return (
    <AdminFeedbackContext.Provider value={{ errorMessage, successMessage }}>
      <div className="admin-page">
        <FormStatusMessage />
        <TopBar title={title} description={description} />

        <div className="admin-content">
          <div className="workspace-layout">
            <div className="workspace-main-column">
              <Panel title="Filtry">{filters}</Panel>
              <Panel title={listTitle}>{list}</Panel>
            </div>

            <div className="workspace-side-column">
              <Panel title={detailsTitle}>{details}</Panel>
            </div>
          </div>
        </div>
      </div>
    </AdminFeedbackContext.Provider>
  );
}

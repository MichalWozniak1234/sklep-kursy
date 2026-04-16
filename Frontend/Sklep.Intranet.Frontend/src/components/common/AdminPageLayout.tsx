import type { ReactNode } from "react";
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
    <div className="admin-page">
      <TopBar title={title} description={description} />

      <div className="admin-content">
        {successMessage ? <div className="success-box">{successMessage}</div> : null}
        {errorMessage ? <div className="error-box">{errorMessage}</div> : null}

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
  );
}

import type { ReactNode } from "react";

interface PageLayoutProps {
  title: string;
  subtitle?: string;
  actions?: ReactNode;
  children: ReactNode;
}

export default function PageLayout({ title, subtitle, actions, children }: PageLayoutProps) {
  return (
    <div className="page-layout">
      <div className="page-layout-header">
        <div>
          <h1 className="page-layout-title">{title}</h1>
          {subtitle && <p className="home-section-subtitle">{subtitle}</p>}
        </div>
        {actions && <div>{actions}</div>}
      </div>
      <div className="page-layout-body">{children}</div>
    </div>
  );
}

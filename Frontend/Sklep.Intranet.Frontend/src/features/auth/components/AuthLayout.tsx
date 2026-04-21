import type { ReactNode } from "react";
import authLogo from "@/assets/images/AuthLogo.png";
import cloudaLogo from "@/assets/images/CloudaLogo2.svg";

interface AuthLayoutProps {
  children: ReactNode;
  title?: string;
}

export default function AuthLayout({ children, title }: AuthLayoutProps) {
  return (
    <div className="auth-screen auth-screen-backoffice">
      <div className="auth-shell">
        <section className="auth-brand-panel">
          <div className="auth-brand-panel-copy">
            <img
              alt="National Louis University"
              className="auth-brand-logo"
              src={authLogo}
            />
            <div className="auth-brand-summary">
              <p className="auth-brand-label">Panel administracyjny</p>
            </div>
          </div>
        </section>

        <section className="auth-form-panel">
          <div className="auth-form-panel-header">
            <div className="auth-mobile-logos" aria-hidden="true">
              <img
                alt=""
                className="auth-mobile-brand-logo"
                src={authLogo}
              />
              <img alt="" className="auth-mobile-clouda-logo" src={cloudaLogo} />
            </div>
            <img alt="CloudA" className="auth-clouda-logo" src={cloudaLogo} />
            {title ? <h2>{title}</h2> : null}
          </div>

          {children}
        </section>
      </div>
    </div>
  );
}

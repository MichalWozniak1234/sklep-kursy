import type { ReactNode } from "react";
import authLogo from "@/assets/images/AuthLogo.png";
import cloudaLogo from "@/assets/images/CloudaLogo2.svg";

interface AuthLayoutProps {
  children: ReactNode;
  title?: string;
  brandLabel?: string;
  wide?: boolean;
}

export default function AuthLayout({
  children,
  title,
  brandLabel = "Panel użytkownika",
  wide = false,
}: AuthLayoutProps) {
  return (
    <div className="portal-auth-screen">
      <a className="portal-auth-back-link" href="#courses">
        <i className="bi bi-arrow-left" aria-hidden="true" />
        Powrót do portalu
      </a>

      <div className={`portal-auth-shell ${wide ? "portal-auth-shell-wide" : ""}`}>
        <section className="portal-auth-brand-panel">
          <div className="portal-auth-brand-copy">
            <img alt="National Louis University" className="portal-auth-brand-logo" src={authLogo} />
            <p className="portal-auth-brand-label">{brandLabel}</p>
          </div>
        </section>

        <section className="portal-auth-form-panel">
          <div className="portal-auth-form-header">
            <div className="portal-auth-mobile-logos" aria-hidden="true">
              <img alt="" className="portal-auth-mobile-brand-logo" src={authLogo} />
              <img alt="" className="portal-auth-mobile-clouda-logo" src={cloudaLogo} />
            </div>
            <img alt="CloudA" className="portal-auth-clouda-logo" src={cloudaLogo} />
            {title ? <h1>{title}</h1> : null}
          </div>

          {children}
        </section>
      </div>
    </div>
  );
}

import { TmeIcon } from "./TmeIcon";

function PolishFlag({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 14" aria-hidden="true">
      <rect width="20" height="7" fill="#fff" />
      <rect y="7" width="20" height="7" fill="#dc143c" />
    </svg>
  );
}

export function ContactStrip() {
  return (
    <div className="tme-header__top-bar">
      <p className="tme-header__phone">
        Zadzwoń{" "}
        <a href="tel:+48426455555">+48 42 645 55 55</a>
      </p>

      <div className="tme-header__account">
        <a href="#" className="tme-header__account-link">
          <TmeIcon id="login-svg" />
          <span>Zaloguj się</span>
        </a>
        <a href="#" className="tme-header__account-link">
          <TmeIcon id="register_user-svg" />
          <span>Zarejestruj się</span>
        </a>
        <button type="button" className="tme-header__account-link">
          <TmeIcon id="client-svg" />
          <span>Panel klienta</span>
        </button>
        <button type="button" className="tme-header__locale">
          <PolishFlag className="tme-header__locale-flag" />
          <span className="tme-header__locale-text">
            <span className="tme-header__locale-country">Polska</span>
            <span className="tme-header__locale-meta">
              PL / PLN <span>netto</span>
            </span>
          </span>
        </button>
      </div>
    </div>
  );
}

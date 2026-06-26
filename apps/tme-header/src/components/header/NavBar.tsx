import { TmeIcon } from "./TmeIcon";

const navItems = [
  { label: "Katalog", catalog: true, dropdown: false },
  { label: "Aktualności", catalog: false, dropdown: true },
  { label: "Jak kupować", catalog: false, dropdown: true },
  { label: "Pomoc", catalog: false, dropdown: true },
  { label: "O nas", catalog: false, dropdown: true },
  { label: "Kontakt", catalog: false, dropdown: false },
];

export function NavBar() {
  return (
    <nav className="tme-header__menu" aria-label="Menu główne">
      <ul className="tme-header__menu-list">
        {navItems.map(({ label, catalog, dropdown }) => (
          <li key={label} className="tme-header__menu-item">
            <button
              type="button"
              className={`tme-header__menu-btn${catalog ? " tme-header__menu-btn--catalog" : ""}`}
            >
              {label}
              {dropdown && <TmeIcon id="arrow_down-svg" />}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

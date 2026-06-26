import { TmeLogo } from "./TmeLogo";
import { TmeIcon } from "./TmeIcon";

const actions = [
  { label: "Quick Buy", icon: "quick_buy-svg", href: "#" },
  { label: "Ulubione", icon: "wish_list-svg", href: "#" },
  { label: "Koszyk", icon: "basket-svg", href: "#" },
];

export function MainHeader() {
  return (
    <>
      <TmeLogo />

      <div className="tme-header__search" role="search" aria-label="Wyszukiwarka katalogu">
        <form className="tme-header__search-form">
          <input
            type="search"
            name="q"
            className="tme-header__search-input"
            placeholder="Wpisz szukaną frazę"
          />
          <button type="button" className="tme-header__search-category">
            Wszystkie kategorie
            <TmeIcon id="arrow_down-svg" />
          </button>
          <button type="submit" className="tme-header__search-submit" aria-label="Szukaj">
            <TmeIcon id="magnifier-svg" />
          </button>
        </form>
      </div>

      <div className="tme-header__actions">
        {actions.map(({ label, icon, href }) => (
          <a key={label} href={href} className="tme-header__action">
            <TmeIcon id={icon} />
            <span className="tme-header__action-label">{label}</span>
          </a>
        ))}
      </div>
    </>
  );
}

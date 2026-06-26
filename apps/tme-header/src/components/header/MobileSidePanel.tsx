import { TmeIcon } from "./TmeIcon";

export function MobileSidePanel() {
  return (
    <div className="tme-header__side-panel" aria-label="Menu i koszyk">
      <button type="button" className="tme-header__side-btn" aria-label="Menu">
        <TmeIcon id="menu_mobile-svg" />
      </button>
      <a href="#" className="tme-header__side-btn" aria-label="Koszyk">
        <TmeIcon id="basket-svg" />
      </a>
    </div>
  );
}

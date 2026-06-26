import Link from "next/link";
import { TmeIcon } from "./TmeIcon";

/**
 * Logo jak na tme.eu: pełny SVG (znak + „Electronic Components”) + linia EST.
 * Na mobile/tablet tylko znak (logo-tme-mark).
 */
export function TmeLogo() {
  return (
    <Link href="/" className="tme-header__logo" aria-label="TME — strona główna">
      <TmeIcon
        id="logo-tme-mark"
        className="tme-header__logo-mark tme-header__logo-mark--compact"
        viewBox="0 0 141.732 66"
      />
      <TmeIcon
        id="logo-tme-svg"
        className="tme-header__logo-mark tme-header__logo-mark--full"
        viewBox="0 0 141.732 101.293"
      />
      <TmeIcon
        id="logo_est1989"
        className="tme-header__logo-est"
        viewBox="0 0 3600 500"
      />
    </Link>
  );
}

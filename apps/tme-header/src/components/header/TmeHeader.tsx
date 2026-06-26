import "./header.css";
import { ContactStrip } from "./ContactStrip";
import { MainHeader } from "./MainHeader";
import { MobileSidePanel } from "./MobileSidePanel";
import { NavBar } from "./NavBar";
import { StatsBar } from "./StatsBar";

export function TmeHeader() {
  return (
    <header className="tme-header">
      <StatsBar />
      <div className="tme-header__shell">
        <div className="tme-container tme-header__container">
          <ContactStrip />
          <div className="tme-header__main-zone">
            <MainHeader />
            <MobileSidePanel />
            <NavBar />
          </div>
        </div>
      </div>
    </header>
  );
}

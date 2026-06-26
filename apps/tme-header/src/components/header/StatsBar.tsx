import { TmeIcon } from "./TmeIcon";

const stats = [
  "+1 500 000 produktów w ofercie",
  "6000 paczek dziennie",
  "+300 000 klientów ze 150 krajów",
];

export function StatsBar() {
  return (
    <div className="tme-header__slogans">
      <div className="tme-container tme-header__slogans-inner">
        {stats.map((text) => (
          <span key={text} className="tme-header__slogan">
            <TmeIcon id="check-basic-svg" />
            {text}
          </span>
        ))}
      </div>
    </div>
  );
}

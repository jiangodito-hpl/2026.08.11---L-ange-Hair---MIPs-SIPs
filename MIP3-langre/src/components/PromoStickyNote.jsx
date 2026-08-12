import { NOTE_OPTIONS } from "./noteOptions";

export const PromoStickyNote = ({ note = NOTE_OPTIONS[0], className = "" }) => (
  <div className={`promo-note ${className}`}>
    <img src={note.coverSrc} alt="" className="promo-note-img" />
    <div className="promo-copy" aria-label="Up to 50 percent off sitewide">
      <div className="promo-up-to">up to</div>
      <div className="promo-main">
        <span className="promo-number">50</span>
        <span className="promo-side">
          <span className="promo-percent">%</span>
          <span className="promo-off">off</span>
        </span>
      </div>
      <div className="promo-sitewide">Sitewide</div>
    </div>
  </div>
);

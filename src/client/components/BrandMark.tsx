/** Sign of the app: mountain for Norwegian, castle above the river for German. */
import { course } from '../../course/current.ts';

export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden>
      {course().id === 'de' ? <German /> : <Norwegian />}
    </svg>
  );
}

function Norwegian() {
  return (
    <>
        <rect width="64" height="64" rx="14" fill="#283B34" />
        <path d="M12 46 L26 24 L34 36 L40 28 L52 46 Z" fill="#DCE4DA" />
        <circle cx="45" cy="18" r="5" fill="#C9A789" />
        {/* Christmas season: nisse hat on the mountain top */}
        <g className="brand-hat">
          <path d="M17 27 Q21 8 35 12 Q40 14 41 20 Q35 18 36 26 Z" fill="#C0342B" />
          <path d="M15 27 Q26 21 38 26" stroke="#FDFCFA" strokeWidth="5" strokeLinecap="round" fill="none" />
          <circle cx="41.5" cy="21.5" r="3.4" fill="#FDFCFA" />
        </g>
    </>
  );
}

function German() {
  return (
    <>
      <rect width="64" height="64" rx="14" fill="#24365C" />
      <circle cx="15" cy="17" r="5" fill="#E5B84B" />
      <path d="M8 50 Q20 34 34 37 Q48 39 56 50 V51 H8 Z" fill="#8FA6CE" />
      <path d="M22 38 V23 H24.5 V25.5 H27 V23 H29.5 V25.5 H32 V23 H34.5 V30 H41 V27 L44.5 20 L48 27 V42 Q36 35 22 38 Z" fill="#F4F0E6" />
      <path d="M41 27 L44.5 20 L48 27 Z" fill="#B5462F" />
      <path d="M26 38 V33.5 Q28.2 30.5 30.5 33.5 V36.8 Z" fill="#24365C" />
      <path d="M8 53 Q16 50 24 53 T40 53 T56 53" stroke="#F4F0E6" strokeWidth="2.4" strokeLinecap="round" fill="none" />
      {/* Christmas season: star above the tower */}
      <g className="brand-hat">
        <path d="M44.5 4 L46.4 9.2 L51.8 9.4 L47.6 12.8 L49 18 L44.5 15 L40 18 L41.4 12.8 L37.2 9.4 L42.6 9.2 Z" fill="#FFCF5C" />
      </g>
    </>
  );
}

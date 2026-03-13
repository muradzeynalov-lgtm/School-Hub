import { SKIN_COLORS } from "@/data/accessories";

interface CharacterProps {
  hat: string | null;
  glasses: string | null;
  body: string | null;
  color: string | null;
  size?: number;
}

export function Character({ hat, glasses, body, color, size = 96 }: CharacterProps) {
  const skinColor = SKIN_COLORS[color ?? "default"] ?? SKIN_COLORS.default;
  const darkSkin = darken(skinColor);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 90"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* === BODY ACCESSORIES BEHIND === */}
      {body === "backpack" && <BackpackBack />}
      {body === "cape" && <Cape />}

      {/* === BODY === */}
      {/* Shirt */}
      <rect x="18" y="58" width="44" height="32" rx="8" fill="#4F8EF7" />
      {/* Shirt collar shadow */}
      <rect x="30" y="58" width="20" height="10" rx="4" fill="#3B7AE0" />

      {/* Neck */}
      <rect x="33" y="52" width="14" height="10" rx="4" fill={skinColor} />

      {/* Arms */}
      <rect x="6" y="60" width="14" height="24" rx="7" fill="#4F8EF7" />
      <rect x="60" y="60" width="14" height="24" rx="7" fill="#4F8EF7" />

      {/* Hands */}
      <ellipse cx="13" cy="85" rx="7" ry="6" fill={skinColor} />
      <ellipse cx="67" cy="85" rx="7" ry="6" fill={skinColor} />

      {/* Legs */}
      <rect x="22" y="88" width="14" height="2" rx="2" fill="#1E3A5F" />
      <rect x="44" y="88" width="14" height="2" rx="2" fill="#1E3A5F" />

      {/* === BODY ACCESSORIES FRONT === */}
      {body === "bow_tie" && <BowTie />}
      {body === "gold_medal" && <GoldMedal />}

      {/* === HEAD === */}
      {/* Head shadow */}
      <ellipse cx="40" cy="44" rx="22" ry="4" fill="rgba(0,0,0,0.08)" />
      {/* Head */}
      <circle cx="40" cy="32" r="23" fill={skinColor} />
      {/* Cheeks */}
      <ellipse cx="28" cy="36" rx="5" ry="3.5" fill={darken(skinColor, 15)} opacity="0.4" />
      <ellipse cx="52" cy="36" rx="5" ry="3.5" fill={darken(skinColor, 15)} opacity="0.4" />

      {/* Hair */}
      <path d="M18 26 Q20 12 40 10 Q60 12 62 26 Q58 18 40 17 Q22 18 18 26Z" fill="#5D3A1A" />

      {/* === GLASSES === */}
      {glasses === "round_glasses" && <RoundGlasses />}
      {glasses === "cool_shades" && <CoolShades />}
      {glasses === "star_glasses" && <StarGlasses />}
      {glasses === "heart_glasses" && <HeartGlasses />}

      {/* === FACE (on top of glasses base) === */}
      {/* Eyes whites */}
      <ellipse cx="33" cy="31" rx="5" ry="5.5" fill="white" />
      <ellipse cx="47" cy="31" rx="5" ry="5.5" fill="white" />
      {/* Pupils */}
      <circle cx="34" cy="32" r="3" fill="#1a1a2e" />
      <circle cx="48" cy="32" r="3" fill="#1a1a2e" />
      {/* Eye shine */}
      <circle cx="35" cy="31" r="1" fill="white" />
      <circle cx="49" cy="31" r="1" fill="white" />

      {/* Glasses overlay (frames go over eyes) */}
      {glasses === "round_glasses" && <RoundGlassesOverlay />}
      {glasses === "cool_shades" && <CoolShadesOverlay />}
      {glasses === "star_glasses" && <StarGlassesOverlay />}
      {glasses === "heart_glasses" && <HeartGlassesOverlay />}

      {/* Nose */}
      <ellipse cx="40" cy="36" rx="2.5" ry="1.5" fill={darkSkin} opacity="0.4" />
      {/* Mouth (smile) */}
      <path d="M34 41 Q40 46 46 41" stroke="#C0392B" strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* === HAT === */}
      {hat === "grad_cap" && <GradCap />}
      {hat === "crown" && <Crown />}
      {hat === "wizard_hat" && <WizardHat />}
      {hat === "beanie" && <Beanie />}
      {hat === "cat_ears" && <CatEars />}
      {hat === "party_hat" && <PartyHat />}
    </svg>
  );
}

function darken(hex: string, amount = 30): string {
  const num = parseInt(hex.replace("#", ""), 16);
  const r = Math.max(0, (num >> 16) - amount);
  const g = Math.max(0, ((num >> 8) & 0xff) - amount);
  const b = Math.max(0, (num & 0xff) - amount);
  return `rgb(${r},${g},${b})`;
}

/* ---- HATS ---- */
function GradCap() {
  return (
    <>
      <rect x="20" y="11" width="40" height="6" rx="2" fill="#1a1a2e" />
      <rect x="28" y="16" width="24" height="8" rx="3" fill="#1a1a2e" />
      <circle cx="40" cy="11" r="3" fill="#FFD700" />
      <line x1="40" y1="11" x2="56" y2="6" stroke="#FFD700" strokeWidth="1.5" />
      <circle cx="56" cy="6" r="2.5" fill="#FFD700" />
    </>
  );
}

function Crown() {
  return (
    <>
      <path d="M22 22 L26 10 L33 18 L40 8 L47 18 L54 10 L58 22 Z" fill="#FFD700" stroke="#F59E0B" strokeWidth="1" />
      <rect x="22" y="20" width="36" height="7" rx="2" fill="#FFD700" stroke="#F59E0B" strokeWidth="1" />
      <circle cx="33" cy="23" r="2.5" fill="#EF4444" />
      <circle cx="40" cy="23" r="2.5" fill="#8B5CF6" />
      <circle cx="47" cy="23" r="2.5" fill="#3B82F6" />
    </>
  );
}

function WizardHat() {
  return (
    <>
      <path d="M40 2 L28 26 L52 26 Z" fill="#7C3AED" />
      <ellipse cx="40" cy="26" rx="14" ry="5" fill="#5B21B6" />
      <circle cx="35" cy="15" r="2" fill="#FFD700" opacity="0.8" />
      <circle cx="44" cy="20" r="1.5" fill="#FFD700" opacity="0.8" />
      <circle cx="39" cy="8" r="1" fill="white" opacity="0.6" />
    </>
  );
}

function Beanie() {
  return (
    <>
      <ellipse cx="40" cy="16" rx="22" ry="12" fill="#EF4444" />
      <rect x="18" y="20" width="44" height="8" rx="3" fill="#DC2626" />
      <circle cx="40" cy="7" r="5" fill="#FCA5A5" />
      <line x1="40" y1="15" x2="40" y2="10" stroke="#FCA5A5" strokeWidth="1.5" />
    </>
  );
}

function CatEars() {
  return (
    <>
      <path d="M20 22 L16 8 L28 18 Z" fill="#EC4899" />
      <path d="M60 22 L64 8 L52 18 Z" fill="#EC4899" />
      <path d="M21 20 L18 10 L27 18 Z" fill="#FDB7D9" />
      <path d="M59 20 L62 10 L53 18 Z" fill="#FDB7D9" />
    </>
  );
}

function PartyHat() {
  return (
    <>
      <path d="M40 3 L28 24 L52 24 Z" fill="#F59E0B" />
      <ellipse cx="40" cy="24" rx="12" ry="4" fill="#D97706" />
      <circle cx="40" cy="3" r="3" fill="#EF4444" />
      <circle cx="32" cy="14" r="2" fill="#EC4899" />
      <circle cx="46" cy="18" r="2" fill="#8B5CF6" />
      <circle cx="36" cy="20" r="1.5" fill="#3B82F6" />
      <path d="M28 22 Q26 19 24 22" stroke="white" strokeWidth="1" fill="none" />
      <path d="M52 22 Q54 19 56 22" stroke="white" strokeWidth="1" fill="none" />
    </>
  );
}

/* ---- GLASSES ---- */
function RoundGlasses() {
  return null;
}
function RoundGlassesOverlay() {
  return (
    <>
      <circle cx="33" cy="31" r="5.5" stroke="#92400E" strokeWidth="1.5" fill="none" />
      <circle cx="47" cy="31" r="5.5" stroke="#92400E" strokeWidth="1.5" fill="none" />
      <line x1="38.5" y1="31" x2="41.5" y2="31" stroke="#92400E" strokeWidth="1.5" />
      <line x1="18" y1="29" x2="27.5" y2="30" stroke="#92400E" strokeWidth="1.5" />
      <line x1="52.5" y1="30" x2="62" y2="29" stroke="#92400E" strokeWidth="1.5" />
    </>
  );
}

function CoolShades() {
  return (
    <>
      <rect x="26" y="27" width="12" height="8" rx="3" fill="rgba(0,0,0,0.75)" />
      <rect x="42" y="27" width="12" height="8" rx="3" fill="rgba(0,0,0,0.75)" />
    </>
  );
}
function CoolShadesOverlay() {
  return (
    <>
      <rect x="26" y="27" width="12" height="8" rx="3" stroke="#1a1a1a" strokeWidth="1" fill="none" />
      <rect x="42" y="27" width="12" height="8" rx="3" stroke="#1a1a1a" strokeWidth="1" fill="none" />
      <line x1="38" y1="31" x2="42" y2="31" stroke="#1a1a1a" strokeWidth="1" />
      <line x1="17" y1="30" x2="26" y2="31" stroke="#1a1a1a" strokeWidth="1" />
      <line x1="54" y1="31" x2="63" y2="30" stroke="#1a1a1a" strokeWidth="1" />
    </>
  );
}

function StarGlasses() {
  return null;
}
function StarGlassesOverlay() {
  const StarPath = ({ cx, cy }: { cx: number; cy: number }) => (
    <path
      d={`M${cx},${cy - 5} L${cx + 1.5},${cy - 2} L${cx + 5},${cy - 1.5} L${cx + 2},${cy + 1} L${cx + 3},${cy + 5} L${cx},${cy + 3} L${cx - 3},${cy + 5} L${cx - 2},${cy + 1} L${cx - 5},${cy - 1.5} L${cx - 1.5},${cy - 2} Z`}
      fill="none" stroke="#F59E0B" strokeWidth="1.2"
    />
  );
  return (
    <>
      <StarPath cx={33} cy={31} />
      <StarPath cx={47} cy={31} />
      <line x1="38" y1="31" x2="42" y2="31" stroke="#F59E0B" strokeWidth="1.2" />
    </>
  );
}

function HeartGlasses() {
  return null;
}
function HeartGlassesOverlay() {
  const Heart = ({ cx, cy }: { cx: number; cy: number }) => (
    <path
      d={`M${cx},${cy + 3} C${cx},${cy + 3} ${cx - 5},${cy} ${cx - 5},${cy - 2} C${cx - 5},${cy - 4} ${cx - 3},${cy - 5} ${cx},${cy - 2} C${cx + 3},${cy - 5} ${cx + 5},${cy - 4} ${cx + 5},${cy - 2} C${cx + 5},${cy} ${cx},${cy + 3} ${cx},${cy + 3} Z`}
      fill="none" stroke="#EC4899" strokeWidth="1.2"
    />
  );
  return (
    <>
      <Heart cx={33} cy={32} />
      <Heart cx={47} cy={32} />
      <line x1="38" y1="31" x2="42" y2="31" stroke="#EC4899" strokeWidth="1.2" />
    </>
  );
}

/* ---- BODY ACCESSORIES ---- */
function BowTie() {
  return (
    <>
      <path d="M30 62 L37 67 L30 72 Z" fill="#EF4444" />
      <path d="M50 62 L43 67 L50 72 Z" fill="#EF4444" />
      <ellipse cx="40" cy="67" rx="4" ry="3" fill="#DC2626" />
    </>
  );
}

function GoldMedal() {
  return (
    <>
      <line x1="40" y1="58" x2="40" y2="68" stroke="#FFD700" strokeWidth="2" />
      <circle cx="40" cy="72" r="6" fill="#FFD700" stroke="#F59E0B" strokeWidth="1" />
      <text x="40" y="75" textAnchor="middle" fontSize="6" fill="#92400E" fontWeight="bold">1</text>
    </>
  );
}

function BackpackBack() {
  return (
    <>
      <rect x="55" y="58" width="18" height="26" rx="4" fill="#6366f1" opacity="0.9" />
      <rect x="57" y="61" width="14" height="10" rx="2" fill="#4F46E5" />
    </>
  );
}

function Cape() {
  return (
    <>
      <path d="M18 62 Q10 75 20 90 Q30 78 40 88 Q50 78 60 90 Q70 75 62 62" fill="#EF4444" opacity="0.9" />
    </>
  );
}

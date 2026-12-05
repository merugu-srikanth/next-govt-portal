import React from 'react';

interface EmblemProps {
  type: string;
  className?: string;
  size?: number;
}

export default function Emblem({ type, className = '', size = 48 }: EmblemProps) {
  switch (type.toLowerCase()) {
    case 'ashoka':
    case 'national':
    case 'brand':
    case 'sjh':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
          aria-label="Govt Career Alerts Emblem"
        >
          {/* Independent Education & Career Discovery Portal Emblem */}
          <defs>
            <linearGradient id="sjhShieldGrad" x1="12" y1="8" x2="88" y2="92" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1D4ED8" />
              <stop offset="100%" stopColor="#0B2545" />
            </linearGradient>
          </defs>
          <path
            d="M50 6L86 20V48C86 71 70 86 50 94C30 86 14 71 14 48V20L50 6Z"
            fill="url(#sjhShieldGrad)"
            stroke="#DBEAFE"
            strokeWidth="3"
          />
          {/* Tricolor Top Ribbon Accent */}
          <path d="M24 23H76" stroke="#F97316" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M28 28H72" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M32 33H68" stroke="#16A34A" strokeWidth="3.5" strokeLinecap="round" />
          {/* Graduation Cap / Career Compass Icon */}
          <path
            d="M50 40L72 50L50 60L28 50L50 40Z"
            fill="#FBBF24"
            stroke="#FEF3C7"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M36 55V66C36 70 42 74 50 74C58 74 64 70 64 66V55"
            stroke="#FFFFFF"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M70 52V67" stroke="#FBBF24" strokeWidth="2.5" strokeLinecap="round" />
          <circle cx="70" cy="69" r="2.5" fill="#FBBF24" />
        </svg>
      );

    case 'ts police':
    case 'tslprb':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          {/* Telangana Police Shield */}
          <path
            d="M50 8 L84 20 C84 56 68 82 50 92 C32 82 16 56 16 20 Z"
            fill="#1E3A8A"
            stroke="#F59E0B"
            strokeWidth="4"
          />
          {/* Inner Badge Border */}
          <path
            d="M50 14 L78 24 C78 54 64 76 50 85 C36 76 22 54 22 24 Z"
            fill="#0F172A"
          />
          {/* Gold Star */}
          <polygon
            points="50,26 54,38 67,38 56,46 60,58 50,50 40,58 44,46 33,38 46,38"
            fill="#FBBF24"
          />
          {/* Laurel Leaves */}
          <path
            d="M32 64 Q50 72 68 64"
            fill="none"
            stroke="#FBBF24"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <text x="50" y="77" textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#FFFFFF" letterSpacing="1">
            TS POLICE
          </text>
        </svg>
      );

    case 'tspsc':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          {/* TSPSC Circular Crest */}
          <circle cx="50" cy="50" r="46" fill="#065F46" stroke="#F59E0B" strokeWidth="3" />
          <circle cx="50" cy="50" r="38" fill="#F0FDF4" stroke="#047857" strokeWidth="2" />
          {/* Kakatiya Kala Thoranam Arch */}
          <path
            d="M30 68 L30 42 Q30 32 40 32 L60 32 Q70 32 70 42 L70 68"
            fill="none"
            stroke="#047857"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path
            d="M36 40 Q50 26 64 40"
            fill="none"
            stroke="#D97706"
            strokeWidth="3"
          />
          <circle cx="50" cy="48" r="5" fill="#DC2626" />
          <text x="50" y="78" textAnchor="middle" fontSize="8" fontWeight="900" fill="#065F46" letterSpacing="0.5">
            TSPSC
          </text>
        </svg>
      );

    case 'appsc':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          {/* APPSC Circular Emblem */}
          <circle cx="50" cy="50" r="46" fill="#047857" stroke="#FBBF24" strokeWidth="3" />
          <circle cx="50" cy="50" r="38" fill="#ECFDF5" stroke="#065F46" strokeWidth="1.5" />
          {/* Purna Kumbham Motif */}
          <path
            d="M38 46 C38 40 44 36 50 36 C56 36 62 40 62 46 C62 56 58 64 50 64 C42 64 38 56 38 46 Z"
            fill="#F59E0B"
            stroke="#B45309"
            strokeWidth="2"
          />
          {/* Mango leaves & coconut on top */}
          <circle cx="50" cy="32" r="5" fill="#78350F" />
          <path d="M43 34 Q50 22 57 34" fill="none" stroke="#15803D" strokeWidth="3" />
          <text x="50" y="78" textAnchor="middle" fontSize="8" fontWeight="900" fill="#065F46" letterSpacing="0.5">
            APPSC
          </text>
        </svg>
      );

    case 'ssc':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          {/* SSC Red Circular Emblem */}
          <circle cx="50" cy="50" r="46" fill="#991B1B" stroke="#FBBF24" strokeWidth="3" />
          <circle cx="50" cy="50" r="38" fill="#FEF2F2" stroke="#B91C1C" strokeWidth="2" />
          {/* Torch / Flame & Book of Knowledge */}
          <path
            d="M48 24 Q50 18 52 24 Q54 30 50 34 Q46 30 48 24 Z"
            fill="#DC2626"
            stroke="#F59E0B"
            strokeWidth="1.5"
          />
          <path
            d="M32 54 C38 48 48 48 50 52 C52 48 62 48 68 54 L68 64 C62 58 52 58 50 62 C48 58 38 58 32 64 Z"
            fill="#1E3A8A"
            stroke="#0F172A"
            strokeWidth="1.5"
          />
          <text x="50" y="78" textAnchor="middle" fontSize="9" fontWeight="900" fill="#991B1B" letterSpacing="1">
            SSC
          </text>
        </svg>
      );

    case 'railway':
    case 'rrb':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          {/* Indian Railways Red Wheel Emblem */}
          <circle cx="50" cy="50" r="46" fill="#B91C1C" stroke="#FFFFFF" strokeWidth="3" />
          <circle cx="50" cy="50" r="40" fill="#7F1D1D" stroke="#F59E0B" strokeWidth="2" />
          {/* Train Locomotive Front */}
          <rect x="36" y="32" width="28" height="28" rx="6" fill="#F8FAFC" stroke="#0F172A" strokeWidth="2" />
          <rect x="40" y="36" width="20" height="10" rx="2" fill="#0284C7" />
          {/* Headlight */}
          <circle cx="50" cy="52" r="3.5" fill="#FBBF24" stroke="#D97706" strokeWidth="1" />
          {/* Tracks / Cowcatcher */}
          <path d="M34 66 L66 66 M38 72 L62 72 M42 78 L58 78" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
          <text x="50" y="90" textAnchor="middle" fontSize="7.5" fontWeight="900" fill="#FFFFFF" letterSpacing="1">
            RAILWAYS
          </text>
        </svg>
      );

    case 'upsc':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          {/* UPSC Gold & Navy Crest */}
          <circle cx="50" cy="50" r="46" fill="#78350F" stroke="#FBBF24" strokeWidth="3" />
          <circle cx="50" cy="50" r="39" fill="#FFFBEB" stroke="#B45309" strokeWidth="1.5" />
          {/* Ashoka Lion Motif */}
          <path
            d="M38 32 C38 24 44 20 50 20 C56 20 62 24 62 32 C62 38 56 42 50 44 C44 42 38 38 38 32 Z"
            fill="#D97706"
          />
          <rect x="34" y="46" width="32" height="6" rx="2" fill="#1E3A8A" />
          <text x="50" y="66" textAnchor="middle" fontSize="10" fontWeight="900" fill="#78350F" letterSpacing="1.5">
            UPSC
          </text>
          <text x="50" y="78" textAnchor="middle" fontSize="6.5" fontWeight="bold" fill="#92400E">
            UNION PUBLIC SERVICE
          </text>
        </svg>
      );

    default:
      return (
        <div
          className={`w-12 h-12 rounded-2xl bg-blue-700 text-white flex items-center justify-center font-black text-xs shadow-xs ${className}`}
        >
          {type.slice(0, 4).toUpperCase()}
        </div>
      );
  }
}

// Student Illustration for Left Sidebar Promo Card
export function StudentIllustration({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Background Soft Glow */}
      <circle cx="80" cy="60" r="50" fill="#EFF6FF" />
      {/* Desk */}
      <rect x="20" y="92" width="120" height="6" rx="3" fill="#94A3B8" />
      {/* Student Body */}
      <circle cx="80" cy="38" r="14" fill="#FDBA74" />
      {/* Hair */}
      <path
        d="M66 36 C66 24 74 20 80 20 C86 20 94 24 94 36 C90 32 86 30 80 30 C74 30 70 32 66 36 Z"
        fill="#1E293B"
      />
      {/* Torso in Blue Shirt */}
      <path
        d="M62 60 C62 52 68 50 80 50 C92 50 98 52 98 60 L94 88 L66 88 Z"
        fill="#2563EB"
      />
      {/* Arms */}
      <path d="M64 56 L54 74 L68 84" fill="none" stroke="#2563EB" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M96 56 L106 74 L92 84" fill="none" stroke="#2563EB" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      {/* Laptop */}
      <rect x="64" y="68" width="32" height="20" rx="3" fill="#0F172A" />
      <rect x="67" y="71" width="26" height="14" rx="1.5" fill="#38BDF8" />
      {/* Glowing screen lines */}
      <line x1="70" y1="75" x2="84" y2="75" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
      <line x1="70" y1="79" x2="90" y2="79" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M56 88 L104 88 L100 92 L60 92 Z" fill="#64748B" />
      {/* Small floating success star */}
      <path d="M120 30 L122 35 L127 36 L123 40 L124 45 L120 42 L116 45 L117 40 L113 36 L118 35 Z" fill="#FBBF24" />
      <circle cx="38" cy="40" r="2.5" fill="#38BDF8" />
    </svg>
  );
}

// Charminar / Hyderabad Landmark Vector Silhouette for Hero Banner
export function CharminarGraphic({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Base Plinth */}
      <rect x="30" y="148" width="120" height="14" rx="2" fill="#CA8A04" opacity="0.85" />
      {/* Main Block */}
      <rect x="44" y="80" width="92" height="68" fill="#EAB308" opacity="0.9" />
      {/* Grand Arches */}
      <path
        d="M60 148 L60 106 Q90 82 120 106 L120 148 Z"
        fill="#FEF08A"
        opacity="0.95"
      />
      {/* Upper Gallery & Balconies */}
      <rect x="40" y="70" width="100" height="10" rx="1.5" fill="#A16207" />
      <rect x="46" y="58" width="88" height="12" fill="#CA8A04" />
      {/* Minarets (4 Pillars) */}
      {/* Left Tower 1 */}
      <rect x="36" y="36" width="12" height="112" rx="2" fill="#A16207" />
      <circle cx="42" cy="32" r="7" fill="#EAB308" />
      <path d="M42 22 L42 26" stroke="#713F12" strokeWidth="2" strokeLinecap="round" />
      {/* Left Tower 2 */}
      <rect x="52" y="44" width="8" height="26" fill="#CA8A04" />
      {/* Right Tower 2 */}
      <rect x="120" y="44" width="8" height="26" fill="#CA8A04" />
      {/* Right Tower 1 */}
      <rect x="132" y="36" width="12" height="112" rx="2" fill="#A16207" />
      <circle cx="138" cy="32" r="7" fill="#EAB308" />
      <path d="M138 22 L138 26" stroke="#713F12" strokeWidth="2" strokeLinecap="round" />
      {/* Center Domes */}
      <circle cx="90" cy="54" r="10" fill="#EAB308" />
      <path d="M90 40 L90 44" stroke="#713F12" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

// Clean & Modern Location Symbol for States (Replaces complex state emblems)
export function StateMapIcon({
  state,
  className = '',
  size = 36
}: {
  state: string;
  className?: string;
  size?: number;
}) {
  const norm = state.toLowerCase();

  // Pick themed color based on state
  let pinColor = '#2563EB'; // Blue
  let bgColor = '#EFF6FF';
  let borderColor = '#BFDBFE';

  if (norm.includes('telangana')) {
    pinColor = '#E11D48'; // Rose
    bgColor = '#FFF1F2';
    borderColor = '#FECDD3';
  } else if (norm.includes('andhra')) {
    pinColor = '#D97706'; // Amber
    bgColor = '#FFFBEB';
    borderColor = '#FDE68A';
  } else if (norm.includes('maharashtra')) {
    pinColor = '#2563EB'; // Blue
    bgColor = '#EFF6FF';
    borderColor = '#BFDBFE';
  } else if (norm.includes('karnataka')) {
    pinColor = '#059669'; // Emerald
    bgColor = '#ECFDF5';
    borderColor = '#A7F3D0';
  } else if (norm.includes('tamil')) {
    pinColor = '#9333EA'; // Purple
    bgColor = '#FAF5FF';
    borderColor = '#E9D5FF';
  } else if (norm.includes('uttar')) {
    pinColor = '#0284C7'; // Sky
    bgColor = '#F0F9FF';
    borderColor = '#BAE6FD';
  } else if (norm.includes('bihar')) {
    pinColor = '#EA580C'; // Orange
    bgColor = '#FFF7ED';
    borderColor = '#FFEDD5';
  } else if (norm.includes('bengal')) {
    pinColor = '#0D9488'; // Teal
    bgColor = '#F0FDFA';
    borderColor = '#CCFBF1';
  }

  return (
    <svg
      viewBox="0 0 40 40"
      width={size}
      height={size}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`drop-shadow-2xs transition-transform duration-200 hover:scale-110 ${className}`}
    >
      {/* Soft rounded background container */}
      <rect x="2" y="2" width="36" height="36" rx="10" fill={bgColor} stroke={borderColor} strokeWidth="1.5" />

      {/* Classic Location Pin Symbol */}
      <path
        d="M20 9C15.58 9 12 12.58 12 17C12 22.25 18.5 29.5 19.3 30.38C19.68 30.8 20.32 30.8 20.7 30.38C21.5 29.5 28 22.25 28 17C28 12.58 24.42 9 20 9Z"
        fill={pinColor}
        fillOpacity="0.2"
        stroke={pinColor}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Pin Center Circle */}
      <circle cx="20" cy="16.5" r="2.8" fill={pinColor} />
    </svg>
  );
}

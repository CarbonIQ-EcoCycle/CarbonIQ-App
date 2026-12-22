import React from "react";

interface IconProps {
  className?: string;
}

export function AsankaBrandMark({ className = "h-9 w-9" }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#35231B" />
      <path d="M9 22C9 28.5 14 32 20 32C26 32 31 28.5 31 22H9Z" fill="#A64226" />
      <path d="M12 24.5H28M14 27.5H26" stroke="#FAF6EF" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.65" />
      <path d="M20 20C20 13.5 24.5 9.5 30 9C29.5 14.5 26 19 20 20Z" fill="#D97706" />
      <path d="M20 20C19 14.5 15.5 11.5 11.5 11.5C12.5 16 15.5 19.2 20 20Z" fill="#C68425" />
      <path d="M20 20L27 12" stroke="#FAF6EF" strokeWidth="1.2" strokeLinecap="round" strokeOpacity="0.8" />
    </svg>
  );
}

export function EcoPackIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M4 13.5L6.5 19H17.5L20 13.5H4Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M5.5 13.5L7.5 9.5H16.5L18.5 13.5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M12 9.5C12 6.2 14.8 4 18.5 4C18 7.2 15.5 9.5 12 9.5Z" fill="#A64226" fillOpacity="0.35" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function AsankaBowlIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M3.5 11.5H20.5C20.5 16.5 16.8 19.5 12 19.5C7.2 19.5 3.5 16.5 3.5 11.5Z" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M7 14.2H17M9 16.7H15" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M14.5 11.5L18.2 5.2" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function BriquetteIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <polygon points="8,13 11.5,15 11.5,19 8,21 4.5,19 4.5,15" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <polygon points="16,13 19.5,15 19.5,19 16,21 12.5,19 12.5,15" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M12 3.5C14.2 6 15 8 15 9.6C15 11.3 13.7 12.5 12 12.5C10.3 12.5 9 11.3 9 9.6C9 8 9.8 6 12 3.5Z" fill="#C68425" fillOpacity="0.35" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function MarketBasketIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M7.5 10C7.5 6.8 9.5 4.5 12 4.5C14.5 4.5 16.5 6.8 16.5 10" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M4 10H20L18.2 19H5.8L4 10Z" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M8.5 10L9.5 19M15.5 10L14.5 19M5 14.5H19" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

export function MarketStallIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M3.5 9.5L5.2 5H18.8L20.5 9.5" fill="currentColor" fillOpacity="0.16" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M3.5 9.5C3.5 11 4.8 12 6.3 12C7.8 12 9 11 9.2 9.5C9.4 11 10.6 12 12 12C13.4 12 14.6 11 14.8 9.5C15 11 16.2 12 17.7 12C19.2 12 20.5 11 20.5 9.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M5.5 12V19.5H18.5V12" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9.5 19.5V15H14.5V19.5" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function BackhaulLoopIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M6.5 8.5A7 7 0 0 1 18.2 7.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M16 4.5L18.8 7.5L15.4 8.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M17.5 15.5A7 7 0 0 1 5.8 16.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M8 19.5L5.2 16.5L8.6 15.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="2.4" fill="currentColor" fillOpacity="0.25" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function SteamingBowlScanIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M4 8V5.5C4 4.7 4.7 4 5.5 4H8M16 4H18.5C19.3 4 20 4.7 20 5.5V8M20 16V18.5C20 19.3 19.3 20 18.5 20H16M8 20H5.5C4.7 20 4 19.3 4 18.5V16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M7.5 13H16.5C16.5 15.8 14.5 17.5 12 17.5C9.5 17.5 7.5 15.8 7.5 13Z" fill="currentColor" fillOpacity="0.22" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M10.2 10.5C10.2 9.4 10.8 9.2 10.8 8.2M13.8 10.5C13.8 9.4 14.4 9.2 14.4 8.2" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

export function PotterSealIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="8.5" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="12" r="5.5" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 2" />
      <path d="M9.3 12.2L11.2 14.1L14.9 10.1" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PalmSparkIcon({ className = "h-5 w-5" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M12 3L13.8 9.2L20 11L13.8 12.8L12 19L10.2 12.8L4 11L10.2 9.2L12 3Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M18.5 16L19.2 18L21.2 18.7L19.2 19.4L18.5 21.4L17.8 19.4L15.8 18.7L17.8 18L18.5 16Z" fill="currentColor" />
    </svg>
  );
}

export function AsankaTrimBar() {
  return (
    <div className="w-full h-2 overflow-hidden bg-[#A64226]" aria-hidden="true">
      <svg className="w-full h-full" preserveAspectRatio="none">
        <defs>
          <pattern id="asanka-weave" width="36" height="8" patternUnits="userSpaceOnUse">
            <rect width="36" height="8" fill="#A64226" />
            <path d="M0 4L6 0L12 4L6 8Z" fill="#C68425" fillOpacity="0.8" />
            <path d="M18 4L24 0L30 4L24 8Z" fill="#A64226" fillOpacity="0.9" />
            <circle cx="15" cy="4" r="1.2" fill="#FAF6EF" fillOpacity="0.7" />
            <circle cx="33" cy="4" r="1.2" fill="#FAF6EF" fillOpacity="0.7" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#asanka-weave)" />
      </svg>
    </div>
  );
}

export function ArtisanalHeroArt({ className = "w-full max-w-[260px] h-auto" }: IconProps) {
  return (
    <svg viewBox="0 0 280 150" fill="none" className={className} aria-hidden="true">
      <rect x="6" y="8" width="268" height="134" rx="18" fill="#F3E7D7" />
      <circle cx="222" cy="42" r="24" fill="#C68425" fillOpacity="0.22" />
      <ellipse cx="140" cy="122" rx="108" ry="11" fill="#E3D2BE" />

      {/* Waakye leaf bundle (left) */}
      <path d="M44 114C34 90 48 64 76 58C78 82 68 106 44 114Z" fill="#A64226" />
      <path d="M58 116C56 88 76 66 102 68C98 92 84 112 58 116Z" fill="#3B7A62" />
      <path d="M52 104L72 68M68 108L92 76" stroke="#FAF6EF" strokeWidth="1.4" strokeLinecap="round" strokeOpacity="0.65" />
      <path d="M48 104C62 102 74 106 84 112" stroke="#C68425" strokeWidth="2.4" strokeLinecap="round" />

      {/* Ribbed Fired Clay Asanka Bowl + Wooden Tapoli (center) */}
      <path d="M104 82H186C186 108 168 122 145 122C122 122 104 108 104 82Z" fill="#A64226" />
      <ellipse cx="145" cy="82" rx="41" ry="9" fill="#8B351D" />
      <ellipse cx="145" cy="82" rx="35" ry="6.5" fill="#C2593B" />
      <path d="M116 95C130 100 160 100 174 95M122 105C134 109 156 109 168 105M129 114C138 117 152 117 161 114" stroke="#FAF6EF" strokeWidth="1.5" strokeLinecap="round" strokeOpacity="0.55" />
      <path d="M150 83L175 43" stroke="#5A3320" strokeWidth="7" strokeLinecap="round" />
      <path d="M150 83L175 43" stroke="#7A4930" strokeWidth="3" strokeLinecap="round" />

      {/* Hexagonal Coconut-Shell Briquettes (right) */}
      <polygon points="212,92 225,99 225,113 212,120 199,113 199,99" fill="#2B211C" stroke="#FAF6EF" strokeWidth="1.3" />
      <polygon points="236,92 249,99 249,113 236,120 223,113 223,99" fill="#3B2D26" stroke="#FAF6EF" strokeWidth="1.3" />
      <polygon points="224,72 237,79 237,93 224,100 211,93 211,79" fill="#241914" stroke="#FAF6EF" strokeWidth="1.3" />
      <circle cx="224" cy="86" r="3" fill="#C68425" />
      <path d="M224 44C231 53 234 59 234 64C234 69.5 229.5 73 224 73C218.5 73 214 69.5 214 64C214 59 217 53 224 44Z" fill="#C68425" />
      <path d="M224 54C227.5 58.5 229 61.5 229 64.5C229 67.3 226.8 69.2 224 69.2C221.2 69.2 219 67.3 219 64.5C219 61.5 220.5 58.5 224 54Z" fill="#FAF6EF" fillOpacity="0.7" />
    </svg>
  );
}

export function EmptyBasketArt({ className = "w-28 h-24 mx-auto" }: IconProps) {
  return (
    <svg viewBox="0 0 120 100" fill="none" className={className} aria-hidden="true">
      <circle cx="60" cy="52" r="40" fill="#F3E7D7" />
      <path d="M40 46C40 31 49 21 60 21C71 21 80 31 80 46" stroke="#A64226" strokeWidth="3.5" strokeLinecap="round" />
      <path d="M26 46H94L86 80H34L26 46Z" fill="#C68425" fillOpacity="0.25" stroke="#241914" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M44 46L48 80M60 46V80M76 46L72 80M30 62H90" stroke="#A64226" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M68 44C70 34 79 29 88 30C86 38 78 44 68 44Z" fill="#A64226" />
    </svg>
  );
}

export function EmptySealArt({ className = "w-28 h-24 mx-auto" }: IconProps) {
  return (
    <svg viewBox="0 0 120 100" fill="none" className={className} aria-hidden="true">
      <circle cx="60" cy="50" r="38" fill="#F3E7D7" />
      <circle cx="60" cy="50" r="27" fill="#A64226" fillOpacity="0.14" stroke="#A64226" strokeWidth="2.5" />
      <circle cx="60" cy="50" r="20" stroke="#A64226" strokeWidth="1.5" strokeDasharray="3 3" />
      <path d="M46 53H74C74 62 68 67 60 67C52 67 46 62 46 53Z" fill="#A64226" />
      <path d="M60 51C60 43 65 37 73 36C72 44 67 50 60 51Z" fill="#A64226" />
    </svg>
  );
}
export function EcoCycleMark({ className = "h-9 w-9" }: IconProps) {
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="10" fill="#111317" />
      <path d="M11.5 16.5A9.5 9.5 0 0 1 28 13.5" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M25.5 10.2L28.8 14L24.5 15.6" stroke="#F59E0B" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M28.5 23.5A9.5 9.5 0 0 1 12 26.5" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M14.5 29.8L11.2 26L15.5 24.4" stroke="#D97706" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 25C20 18.8 23.6 15.5 28 15C27.4 20.2 24.4 24.2 20 25Z" fill="#F59E0B" />
    </svg>
  );
}

export function CsvManifestIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M6 3.5H14.5L18.5 7.5V20.5H6V3.5Z" fill="currentColor" fillOpacity="0.14" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M14 3.5V8H18.5" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M12 11.5V16.8M9.5 14.5L12 17L14.5 14.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PodChatIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path d="M5 18.5L6.3 14.8A7.5 7.5 0 1 1 9.5 17.8L5 18.5Z" fill="currentColor" fillOpacity="0.18" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9.5 11.2H14.5M9.5 13.8H12.8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function VerifiedCheckIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <rect x="4" y="4" width="16" height="16" rx="5" fill="currentColor" fillOpacity="0.15" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8.5 12.2L11 14.7L15.8 9.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

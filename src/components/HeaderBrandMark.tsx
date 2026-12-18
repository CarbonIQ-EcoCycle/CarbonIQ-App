import React from "react";

interface MarkProps {
  className?: string;
}

/** Fired Ghanaian clay asanka bowl cradling a sprouting leaf + subtle Sankofa curve */
export function HeaderBrandMark({ className = "h-9 w-9" }: MarkProps) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="11" fill="#35241D" stroke="#C88A3B" strokeOpacity="0.45" />
      {/* Sprouting leaf */}
      <path
        d="M20 20C20 13.5 23.8 9.2 29.2 8.5C28.8 14.2 25.4 18.8 20 20Z"
        fill="#4E9477"
      />
      <path
        d="M20 20C19.6 15.2 16.5 11.8 12.2 11.4C12.8 15.8 15.7 19.1 20 20Z"
        fill="#AEEDCB"
        fillOpacity="0.85"
      />
      {/* Fired terracotta asanka bowl with interior grinding ribs */}
      <path
        d="M8.5 20.5H31.5C30.8 27.2 26.2 31.5 20 31.5C13.8 31.5 9.2 27.2 8.5 20.5Z"
        fill="#A64226"
      />
      <path
        d="M11 21.5H29"
        stroke="#FAF6EF"
        strokeOpacity="0.45"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M14.5 24.5C16.2 26.3 18 27.2 20 27.2C22 27.2 23.8 26.3 25.5 24.5"
        stroke="#FAF6EF"
        strokeOpacity="0.55"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M15.5 31.5H24.5"
        stroke="#C88A3B"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Symmetric circular mark for switching to EcoCycle Field OS */
export function EcoCycleSwitchMark({ className = "h-5 w-5" }: MarkProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10.5" fill="#193B33" stroke="#AEEDCB" strokeOpacity="0.5" />
      <path
        d="M7.5 11.5A4.7 4.7 0 0 1 15.4 8.2"
        stroke="#AEEDCB"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M15.8 6.2L16.3 8.8L13.7 8.5" fill="#AEEDCB" />
      <path
        d="M16.5 12.5A4.7 4.7 0 0 1 8.6 15.8"
        stroke="#4E9477"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <path d="M8.2 17.8L7.7 15.2L10.3 15.5" fill="#4E9477" />
    </svg>
  );
}

export default HeaderBrandMark;
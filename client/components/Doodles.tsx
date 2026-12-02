export function HandUnderline({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 280 18"
      fill="none"
      aria-hidden="true"
      className={className}
      preserveAspectRatio="none"
    >
      <path
        d="M3 12.5C68 5.2 182 3.8 277 10.5"
        stroke="#E89B2D"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path
        d="M12 15.5C95 9.8 195 9.2 268 13.5"
        stroke="#B84A27"
        strokeWidth="2"
        strokeLinecap="round"
        strokeDasharray="6 6"
      />
    </svg>
  );
}

export function HandDivider({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 600 16"
      fill="none"
      aria-hidden="true"
      className={`w-full h-4 ${className}`}
      preserveAspectRatio="none"
    >
      <path
        d="M2 8.5C95 4.5 180 12.5 290 7.8C410 3.2 505 11.8 598 7.5"
        stroke="#14281D"
        strokeOpacity="0.28"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeDasharray="8 6"
      />
    </svg>
  );
}

export function CompassDoodle({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle cx="32" cy="32" r="24" stroke="#14281D" strokeWidth="2" strokeDasharray="5 4" />
      <circle cx="32" cy="32" r="18" stroke="#2B6E6B" strokeWidth="1.5" />
      <path
        d="M32 10V16M32 48V54M10 32H16M48 32H54"
        stroke="#14281D"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M26 38L30 28L40 24L36 34L26 38Z"
        fill="#E89B2D"
        stroke="#14281D"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="32" cy="32" r="2.2" fill="#14281D" />
    </svg>
  );
}

export function CurvedTrailArrow({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M2 14C14 6 30 6 43 13"
        stroke="#14281D"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="4 4"
      />
      <path
        d="M37 8L44 13.5L36 17"
        stroke="#B84A27"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

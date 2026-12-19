interface BrandMarkProps {
  className?: string;
  gold?: string;
  emerald?: string;
}

export function BrandMark({
  className = 'w-8 h-8',
  gold = '#C6A15B',
  emerald = '#0B3B2E',
}: BrandMarkProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="10"
        y="10"
        width="28"
        height="28"
        rx="2"
        stroke={gold}
        strokeWidth="2.2"
        fill={emerald}
      />
      <rect
        x="10"
        y="10"
        width="28"
        height="28"
        rx="2"
        transform="rotate(45 24 24)"
        stroke={gold}
        strokeWidth="2.2"
        fill={emerald}
        fillOpacity="0.92"
      />
      <circle cx="24" cy="24" r="6.5" stroke={gold} strokeWidth="2" />
      <circle cx="24" cy="24" r="2.2" fill={gold} />
    </svg>
  );
}

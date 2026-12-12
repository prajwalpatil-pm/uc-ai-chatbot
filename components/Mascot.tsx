export default function Mascot({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="31" fill="#E0F2FE" />
      <line x1="32" y1="9" x2="32" y2="16" stroke="#0C4A6E" strokeWidth="2.5" strokeLinecap="round" />
      <circle cx="32" cy="8" r="3" fill="#38BDF8" />
      <rect x="14" y="16" width="36" height="28" rx="12" fill="#fff" stroke="#0C4A6E" strokeWidth="2.5" />
      <rect x="19" y="23" width="26" height="14" rx="7" fill="#18181B" />
      <circle cx="26.5" cy="30" r="3" fill="#38BDF8" />
      <circle cx="37.5" cy="30" r="3" fill="#38BDF8" />
      <rect x="22" y="46" width="20" height="9" rx="4.5" fill="#fff" stroke="#0C4A6E" strokeWidth="2.5" />
      <circle cx="10" cy="30" r="3" fill="#38BDF8" /><circle cx="54" cy="30" r="3" fill="#38BDF8" />
    </svg>
  );
}

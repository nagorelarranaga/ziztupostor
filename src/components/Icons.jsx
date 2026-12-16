// Iconos de línea (estilo iOS) en lugar de emojis
const base = {
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
}

export const BackIcon = () => (
  <svg {...base} width="12" height="20" viewBox="0 0 12 20" strokeWidth="2.4">
    <path d="M10 2L2 10l8 8" />
  </svg>
)

export const ChevronIcon = () => (
  <svg {...base} width="8" height="13" viewBox="0 0 9 15" strokeWidth="2">
    <path d="M1.5 1.5l6 6-6 6" />
  </svg>
)

export const BoltIcon = ({ size = 20 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden
  >
    <path d="M13.5 2L4 13.5h6.5L9 22l10-12.5h-6.6L13.5 2z" />
  </svg>
)

export const LockIcon = ({ size = 14 }) => (
  <svg
    {...base}
    width={size}
    height={size * 1.25}
    viewBox="0 0 14 18"
    strokeWidth="1.9"
  >
    <rect x="1" y="8" width="12" height="9" rx="2" />
    <path d="M3.5 8V5.5a3.5 3.5 0 017 0V8" />
  </svg>
)

export const PhoneIcon = () => (
  <svg {...base} width="24" height="24" viewBox="0 0 24 24" strokeWidth="1.8">
    <rect x="6" y="2.5" width="12" height="19" rx="3" />
    <path d="M10.5 18.5h3" />
  </svg>
)

export const PhonesIcon = () => (
  <svg {...base} width="26" height="24" viewBox="0 0 26 24" strokeWidth="1.8">
    <rect x="2" y="4" width="9" height="16" rx="2.5" />
    <rect x="15" y="4" width="9" height="16" rx="2.5" />
    <path d="M11 12h4" />
  </svg>
)

export const CheckIcon = ({ size = 12 }) => (
  <svg
    {...base}
    width={size}
    height={size * 0.83}
    viewBox="0 0 12 10"
    strokeWidth="2.2"
  >
    <path d="M1.5 5l3 3 6-6.5" />
  </svg>
)

export const ShareIcon = () => (
  <svg {...base} width="15" height="17" viewBox="0 0 16 18" strokeWidth="1.8">
    <path d="M8 11V1.5M4.5 5L8 1.5 11.5 5" />
    <path d="M5 8H3a1.5 1.5 0 00-1.5 1.5v6A1.5 1.5 0 003 17h10a1.5 1.5 0 001.5-1.5v-6A1.5 1.5 0 0013 8h-2" />
  </svg>
)

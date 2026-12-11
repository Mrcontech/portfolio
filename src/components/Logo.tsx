/**
 * The Mrcontech mark ("Night shift"): a moon that is also a status light.
 * The mark is always the same; at night (Lagos time) the blue dot pulses —
 * shipping.
 * Source artwork: brand/logo/d-symbol.svg.
 */
export function Logo({ night = true, className = '' }: { night?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 256 256" aria-hidden="true" className={className}>
      <g fill="currentColor">
        <path
          d="M128.81 28 A100 100 0 1 0 221.66 163.05 A84 84 0 1 1 128.81 28Z"
        />
        <path
          fillRule="evenodd"
          d="M28 128 A100 100 0 1 0 228 128 A100 100 0 1 0 28 128Z M40 128 A88 88 0 1 1 216 128 A88 88 0 1 1 40 128Z"
        />
      </g>
      <defs>
        <linearGradient id="mrcontech-dot" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#a6c9a9" />
          <stop offset="1" stopColor="#8da7ff" />
        </linearGradient>
      </defs>
      <circle cx="168" cy="112" r="20" fill="url(#mrcontech-dot)" className={night ? 'animate-pulse' : ''} />
    </svg>
  )
}

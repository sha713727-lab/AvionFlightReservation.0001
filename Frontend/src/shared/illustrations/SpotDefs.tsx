/** Shared gradients for spot illustrations. Each SVG renders its own copy with a unique prefix. */
export function SpotDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-royal`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#3b7bf0" />
        <stop offset="1" stopColor="#1748b0" />
      </linearGradient>
      <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#e8f1ff" />
        <stop offset="1" stopColor="#d3e4ff" />
      </linearGradient>
      <linearGradient id={`${id}-gold`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#f2c66a" />
        <stop offset="1" stopColor="#c98f26" />
      </linearGradient>
      <filter id={`${id}-shadow`} x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#0b1b3a" floodOpacity="0.14" />
      </filter>
    </defs>
  )
}

export const SPOT = { ink: '#0b1b3a', royal: '#1e5bd8', sky: '#5aa9f6', gold: '#d9a441', mist: '#eef4ff', white: '#ffffff', line: '#c9d8f2', mint: '#1f9d6b' }

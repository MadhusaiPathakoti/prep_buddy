// One Tower of Hanoi disc, drawn as a rounded bar whose width grows with its size (shared by the game and its demo).
const COLORS = ['bg-rose-500', 'bg-orange-500', 'bg-amber-400', 'bg-emerald-500', 'bg-sky-500', 'bg-indigo-500', 'bg-purple-500', 'bg-pink-500']

export default function Disc({ size, discs, className = '' }: { size: number; discs: number; className?: string }) {
  // width from 28% (smallest) to 94% (largest) of the peg area
  const w = 28 + ((size - 1) / Math.max(1, discs - 1)) * 66
  return (
    <div className={`mx-auto h-5 rounded-full shadow-sm transition-transform duration-300 sm:h-6 ${COLORS[(size - 1) % COLORS.length]} ${className}`} style={{ width: `${w}%` }}>
      <span className="sr-only">disc {size}</span>
    </div>
  )
}

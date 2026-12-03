const EDGE_LAYERS = [2, 1, 0, -1, -2]

export default function Coin3D({
  size = 40,
  label = '25¢',
  backLabel = '★',
  className = '',
}: {
  size?: number
  label?: string
  backLabel?: string
  className?: string
}) {
  return (
    <span
      className={`coin3d ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.28) }}
      aria-hidden="true"
    >
      <span className="coin3d-face coin3d-front">
        <span className="coin3d-rim">
          <span className="coin3d-text">{label}</span>
        </span>
      </span>
      {EDGE_LAYERS.map((z) => (
        <span
          key={z}
          className="coin3d-edge"
          style={{ transform: `translateZ(${z}px)` }}
        />
      ))}
      <span className="coin3d-face coin3d-back">
        <span className="coin3d-rim">
          <span className="coin3d-text">{backLabel}</span>
        </span>
      </span>
    </span>
  )
}

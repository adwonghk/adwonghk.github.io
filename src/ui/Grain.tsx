import { useEffect, useRef } from 'react'

/** Animated film grain + speckles, generated once into a tile. */
export default function Grain() {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const size = 160
    const c = document.createElement('canvas')
    c.width = c.height = size
    const g = c.getContext('2d')!
    const img = g.createImageData(size, size)
    for (let i = 0; i < size * size; i++) {
      const v = Math.random() * 255
      img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v
      img.data[i * 4 + 3] = Math.random() < 0.012 ? 255 : 38
    }
    g.putImageData(img, 0, 0)
    if (ref.current) ref.current.style.backgroundImage = `url(${c.toDataURL()})`
  }, [])
  return <div className="grain" ref={ref} aria-hidden="true" />
}

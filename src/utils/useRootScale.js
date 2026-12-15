import { useEffect, useState } from 'react'

// Fator de escala atual da interface (font-size do <html> / 16). Serve pros
// valores em px que o Recharts exige (fontes dos eixos etc.), que não
// acompanham o rem sozinhos.
export function useRootScale() {
  const read = () =>
    typeof window === 'undefined'
      ? 1
      : parseFloat(getComputedStyle(document.documentElement).fontSize) / 16 || 1
  const [scale, setScale] = useState(read)

  useEffect(() => {
    const onResize = () => setScale(read())
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  return scale
}

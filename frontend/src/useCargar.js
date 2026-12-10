import { useCallback, useEffect, useState } from 'react'

// Carga datos del backend cuando se abre la pantalla.
// Uso: const { datos, error, cargando, recargar } = useCargar(() => api('/partidos'), [])
export function useCargar(pedir, dependencias) {
  const [datos, setDatos] = useState(null)
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(true)

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const recargar = useCallback(async () => {
    setCargando(true)
    setError('')
    try {
      setDatos(await pedir())
    } catch (e) {
      setError(e.message)
    } finally {
      setCargando(false)
    }
  }, dependencias)

  useEffect(() => {
    recargar()
  }, [recargar])

  return { datos, error, cargando, recargar }
}

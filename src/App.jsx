import { useState } from 'react'
import { PARTIDOS_DE_EJEMPLO } from './datos.js'
import Lista from './pantallas/Lista.jsx'
import Detalle from './pantallas/Detalle.jsx'
import MeSumo from './pantallas/MeSumo.jsx'
import Publicar from './pantallas/Publicar.jsx'

// App guarda dos cosas:
// 1. los partidos
// 2. qué pantalla se está mostrando y qué partido eligió el usuario
export default function App() {
  const [partidos, setPartidos] = useState(PARTIDOS_DE_EJEMPLO)
  const [pantalla, setPantalla] = useState('lista') // 'lista' | 'detalle' | 'meSumo' | 'publicar'
  const [idElegido, setIdElegido] = useState(null)

  const partidoElegido = partidos.find((p) => p.id === idElegido)

  function verPartido(id) {
    setIdElegido(id)
    setPantalla('detalle')
  }

  // Regla de negocio: al sumarse alguien, falta uno menos.
  // Cuando faltan llega a 0, el partido queda completo.
  // (En la Fase 2 esta regla la valida el servidor: POST /partidos/:id/jugadores)
  function sumarJugador(id) {
    setPartidos(
      partidos.map((p) => (p.id === id ? { ...p, faltan: p.faltan - 1 } : p))
    )
  }

  // (En la Fase 2: POST /partidos)
  function publicarPartido(datos) {
    const nuevo = { ...datos, id: Date.now() }
    setPartidos([nuevo, ...partidos])
    setPantalla('lista')
  }

  if (pantalla === 'detalle') {
    return (
      <Detalle
        partido={partidoElegido}
        alVolver={() => setPantalla('lista')}
        alSumarse={() => setPantalla('meSumo')}
      />
    )
  }

  if (pantalla === 'meSumo') {
    return (
      <MeSumo
        partido={partidoElegido}
        alVolver={() => setPantalla('detalle')}
        alConfirmar={() => sumarJugador(partidoElegido.id)}
        alTerminar={() => setPantalla('lista')}
      />
    )
  }

  if (pantalla === 'publicar') {
    return <Publicar alCancelar={() => setPantalla('lista')} alPublicar={publicarPartido} />
  }

  return (
    <Lista
      partidos={partidos}
      alElegirPartido={verPartido}
      alPublicar={() => setPantalla('publicar')}
    />
  )
}

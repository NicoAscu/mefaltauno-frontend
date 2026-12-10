import { useState } from 'react'
import { api } from '../api.js'
import { useCargar } from '../useCargar.js'
import { BarraVolver, Avatar, Aviso, Cargando } from '../componentes/Basicos.jsx'
import Icono from '../componentes/Icono.jsx'
import { hora, dia } from '../utilidades.js'

// Pantalla 9: después del partido, el organizador marca quién vino.
export default function Calificar({ id, irA }) {
  const { datos, error, cargando } = useCargar(() => api(`/partidos/${id}/postulaciones`), [id])
  const [marcas, setMarcas] = useState({}) // { idPostulacion: true | false }
  const [errorGuardar, setErrorGuardar] = useState('')
  const [guardando, setGuardando] = useState(false)

  const aceptados = datos?.postulaciones.filter((po) => po.estado === 'aceptada') ?? []
  // Lo marcado ahora, o lo que ya estaba guardado.
  const valorDe = (po) => (po.id in marcas ? marcas[po.id] : po.asistio)

  async function guardar() {
    setErrorGuardar('')
    setGuardando(true)
    try {
      for (const [postulacionId, asistio] of Object.entries(marcas)) {
        await api(`/postulaciones/${postulacionId}/asistencia`, { metodo: 'PATCH', datos: { asistio } })
      }
      irA('misPartidos')
    } catch (err) {
      setErrorGuardar(err.message)
      setGuardando(false)
    }
  }

  return (
    <div className="pantalla">
      <BarraVolver titulo="¿Quién vino?" alVolver={() => irA('misPartidos')} />
      <main className="contenido">
        {error && <Aviso tipo="error">{error}</Aviso>}
        {cargando && <Cargando />}
        {datos && (
          <>
            <div className="tarjeta fila-entre">
              <span>
                <span className="titulo-tarjeta">{datos.partido.cancha}</span>
                <span className="texto-suave chico">{dia(datos.partido.fecha_hora)} · {datos.partido.formato} · {aceptados.length} aceptados</span>
              </span>
              <span className="hora-grande">{hora(datos.partido.fecha_hora)}</span>
            </div>
            <p className="texto-suave">
              Marcá si cada jugador vino. Con esto se calcula su porcentaje de asistencia, que ven los próximos organizadores.
            </p>
            {aceptados.map((po) => (
              <div key={po.id} className="tarjeta fila">
                <Avatar nombre={po.jugador.nombre} />
                <strong className="crece">{po.jugador.nombre}</strong>
                <button className={valorDe(po) === true ? 'opcion-asistencia vino' : 'opcion-asistencia'}
                  aria-pressed={valorDe(po) === true} onClick={() => setMarcas({ ...marcas, [po.id]: true })}>
                  <Icono nombre="ok" tamaño={16} grosor={2.4} /> Vino
                </button>
                <button className={valorDe(po) === false ? 'opcion-asistencia no-vino' : 'opcion-asistencia'}
                  aria-pressed={valorDe(po) === false} onClick={() => setMarcas({ ...marcas, [po.id]: false })}>
                  <Icono nombre="cruz" tamaño={16} grosor={2.4} /> No vino
                </button>
              </div>
            ))}
            {errorGuardar && <Aviso tipo="error">{errorGuardar}</Aviso>}
            <div className="crece" />
            <button className="boton boton-oscuro" onClick={guardar}
              disabled={guardando || Object.keys(marcas).length === 0}>
              {guardando ? 'Guardando…' : 'Guardar asistencia'}
            </button>
          </>
        )}
      </main>
    </div>
  )
}

import { useState } from 'react'
import { api } from '../api.js'
import { useCargar } from '../useCargar.js'
import { BarraVolver, Avatar, Aviso, Cargando } from '../componentes/Basicos.jsx'
import Icono from '../componentes/Icono.jsx'
import { hora, dia, textoEdad, textoAsistencia, linkWhatsapp } from '../utilidades.js'

// Pantalla 8: el organizador revisa a los postulantes y los acepta o rechaza.
export default function MiPartido({ id, irA }) {
  const { datos, error, cargando, recargar } = useCargar(() => api(`/partidos/${id}/postulaciones`), [id])
  const [errorAccion, setErrorAccion] = useState('')

  async function responder(postulacionId, estado) {
    setErrorAccion('')
    try {
      await api(`/postulaciones/${postulacionId}`, { metodo: 'PATCH', datos: { estado } })
      await recargar()
    } catch (err) {
      setErrorAccion(err.message)
    }
  }

  if (!datos) {
    return (
      <div className="pantalla">
        <BarraVolver titulo="Mi partido" alVolver={() => irA('misPartidos')} />
        <main className="contenido">{error ? <Aviso tipo="error">{error}</Aviso> : cargando && <Cargando />}</main>
      </div>
    )
  }

  const { partido: p, postulaciones } = datos
  const pendientes = postulaciones.filter((x) => x.estado === 'pendiente')
  const aceptados = postulaciones.filter((x) => x.estado === 'aceptada')
  const rechazados = postulaciones.filter((x) => x.estado === 'rechazada')
  const yaSeJugo = p.estado === 'jugado' || p.estado === 'vencido'

  return (
    <div className="pantalla">
      <BarraVolver titulo="Mi partido" alVolver={() => irA('misPartidos')} />
      <main className="contenido">
        <section className="destacado degrade">
          <span className="fila-entre">
            <span>
              <span className="titulo-tarjeta">{p.cancha}</span>
              <span className="dato-chico">{dia(p.fecha_hora)} · {p.formato} · {textoEdad(p.categoria_edad)}</span>
            </span>
            <span className="hora-destacada">{hora(p.fecha_hora)}</span>
          </span>
          <span className="barra-cupos" aria-hidden="true">
            {Array.from({ length: p.cupos }, (_, i) => <span key={i} className={i < aceptados.length ? 'lleno' : ''} />)}
          </span>
          <span className="dato-chico">{aceptados.length} de {p.cupos} cupos cubiertos</span>
        </section>

        {p.estado === 'activo' && (
          <Aviso icono="reloj">Si a las {hora(p.fecha_hora)} no se completa, deja de mostrarse en el listado.</Aviso>
        )}
        {yaSeJugo && aceptados.length > 0 && (
          <button className="boton boton-oscuro" onClick={() => irA('calificar', p.id)}>Marcar quién vino</button>
        )}
        {errorAccion && <Aviso tipo="error">{errorAccion}</Aviso>}

        <h2 className="subtitulo fila-entre">Postulantes <small>{pendientes.length} por revisar</small></h2>
        {pendientes.length === 0 && <div className="vacio">No hay postulantes por revisar.</div>}
        {pendientes.map((po) => (
          <Postulante key={po.id} postulacion={po}>
            {!yaSeJugo && (
              <div className="dos-columnas">
                <button className="boton boton-secundario chico-alto" onClick={() => responder(po.id, 'rechazada')}>Rechazar</button>
                <button className="boton boton-principal chico-alto" onClick={() => responder(po.id, 'aceptada')}
                  disabled={p.faltan === 0}>Aceptar</button>
              </div>
            )}
          </Postulante>
        ))}

        <h2 className="subtitulo fila-entre">Aceptados <small>{aceptados.length}</small></h2>
        {aceptados.map((po) => (
          <Postulante key={po.id} postulacion={po}>
            <a className="aviso aviso-ok" href={linkWhatsapp(po.jugador.whatsapp)} target="_blank" rel="noreferrer">
              <Icono nombre="chat" tamaño={18} />
              <span>Aceptado · WhatsApp {po.jugador.whatsapp}</span>
            </a>
          </Postulante>
        ))}
        {rechazados.length > 0 && <p className="texto-suave chico">{rechazados.length} rechazado(s).</p>}
      </main>
    </div>
  )
}

function Postulante({ postulacion: po, children }) {
  const j = po.jugador
  return (
    <article className="tarjeta">
      <div className="fila">
        <Avatar nombre={j.nombre} />
        <span className="crece">
          <strong>{j.nombre}, {j.edad}</strong>
          <span className="texto-suave chico">{j.posicion} · {j.nivel}</span>
        </span>
        <span className="asistencia">
          <strong className={j.asistencia === null ? 'nuevo' : ''}>{textoAsistencia(j.asistencia)}</strong>
          <small>asistencia</small>
        </span>
      </div>
      {po.comentario && <p className="comentario">"{po.comentario}"</p>}
      {children}
    </article>
  )
}

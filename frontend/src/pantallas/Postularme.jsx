import { useState } from 'react'
import { api } from '../api.js'
import { useCargar } from '../useCargar.js'
import { BarraVolver, Avatar, Aviso, Cargando } from '../componentes/Basicos.jsx'
import { Campo } from '../componentes/Formulario.jsx'
import { hora, dia, precio, textoAsistencia } from '../utilidades.js'

const MAXIMO = 140

// Pantalla 5: postularse con un comentario opcional.
export default function Postularme({ id, usuario, irA }) {
  const { datos: p, error: errorCarga } = useCargar(() => api(`/partidos/${id}`), [id])
  const [comentario, setComentario] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function enviar() {
    setError('')
    setEnviando(true)
    try {
      await api(`/partidos/${id}/postulaciones`, { metodo: 'POST', datos: { comentario } })
      irA('misPartidos')
    } catch (err) {
      setError(err.detalles?.comentario ?? err.message)
      setEnviando(false)
    }
  }

  return (
    <div className="pantalla">
      <BarraVolver titulo="Postularme" alVolver={() => irA('detalle', id)} />
      <main className="contenido">
        {errorCarga && <Aviso tipo="error">{errorCarga}</Aviso>}
        {!p && !errorCarga && <Cargando />}
        {p && (
          <div className="tarjeta fila-entre">
            <span>
              <span className="titulo-tarjeta">{p.cancha}</span>
              <span className="texto-suave chico">{dia(p.fecha_hora)} · {p.formato} · {precio(p.valor)}</span>
            </span>
            <span className="hora-grande">{hora(p.fecha_hora)}</span>
          </div>
        )}

        <strong>Esto ve el organizador</strong>
        <div className="tarjeta fila">
          <Avatar nombre={usuario.nombre} />
          <span className="crece">
            <strong>{usuario.nombre}, {usuario.edad}</strong>
            <span className="texto-suave chico">{usuario.posicion} · {usuario.nivel}</span>
          </span>
          <span className="asistencia">
            <strong className={usuario.asistencia === null ? 'nuevo' : ''}>{textoAsistencia(usuario.asistencia)}</strong>
            <small>asistencia</small>
          </span>
        </div>

        <Campo etiqueta="Comentario (opcional)" tipo="area" value={comentario}
          onChange={(e) => setComentario(e.target.value.slice(0, MAXIMO))}
          placeholder="Ej.: Puedo atajar si hace falta, llego 20:50."
          ayuda={`${comentario.length}/${MAXIMO} · Contale algo que le sirva al organizador.`} />

        {error && <Aviso tipo="error">{error}</Aviso>}
        <div className="crece" />
        <button className="boton boton-principal" onClick={enviar} disabled={enviando || !p}>
          {enviando ? 'Enviando…' : 'Enviar postulación'}
        </button>
        <p className="centrado texto-suave chico">Vas a ver si te aceptaron en Mis partidos.</p>
      </main>
    </div>
  )
}

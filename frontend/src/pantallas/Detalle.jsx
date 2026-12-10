import { api } from '../api.js'
import { useCargar } from '../useCargar.js'
import { BarraVolver, Avatar, Aviso, Cargando, Estado } from '../componentes/Basicos.jsx'
import Icono from '../componentes/Icono.jsx'
import { hora, dia, textoEdad, precio, linkWhatsapp } from '../utilidades.js'

// Pantalla 4: detalle del partido y botón para postularse.
export default function Detalle({ id, irA }) {
  const { datos: p, error, cargando } = useCargar(() => api(`/partidos/${id}`), [id])

  return (
    <div className="pantalla">
      <BarraVolver titulo="Detalle del partido" alVolver={() => irA('partidos')} />
      <main className="contenido">
        {error && <Aviso tipo="error">{error}</Aviso>}
        {cargando && <Cargando />}
        {p && (
          <>
            <section className="portada-partido degrade">
              <div className="tags">
                <span className="tag tag-transparente">{p.formato}</span>
                <span className="tag tag-transparente">{textoEdad(p.categoria_edad)}</span>
                <span className="tag tag-transparente">{p.nivel}</span>
              </div>
              <h2 className="titulo-portada">{p.cancha}</h2>
              <div className="fila-entre abajo">
                <div>
                  <span className="dato-chico">{dia(p.fecha_hora)}</span>
                  <span className="hora-portada">{hora(p.fecha_hora)}</span>
                </div>
                <span className="pildora-blanca">
                  {p.estado === 'activo' ? `Faltan ${p.faltan} de ${p.cupos}` : p.estado === 'completo' ? 'Completo' : 'Cerrado'}
                </span>
              </div>
            </section>

            <ul className="lista-datos">
              <li><span className="icono-caja"><Icono nombre="pin" /></span>
                <span><small>Dónde</small><strong>{p.direccion}, {p.zona}</strong></span></li>
              <li><span className="icono-caja"><Icono nombre="plata" /></span>
                <span><small>Valor por jugador</small><strong>{precio(p.valor)} · se paga en la cancha</strong></span></li>
              <li><span className="icono-caja"><Icono nombre="reloj" /></span>
                <span><small>Se cierra</small><strong>A las {hora(p.fecha_hora)} si no se completa</strong></span></li>
            </ul>

            <div className="tarjeta fila">
              <Avatar nombre={p.organizador.nombre} color="coral" />
              <span className="crece">
                <strong>{p.soy_organizador ? 'Lo organizás vos' : `Organiza ${p.organizador.nombre}`}</strong>
              </span>
            </div>

            <Contacto partido={p} />

            <div className="crece" />
            <Accion partido={p} irA={irA} />
          </>
        )}
      </main>
    </div>
  )
}

// Regla: el WhatsApp del organizador aparece recién cuando te aceptan.
function Contacto({ partido }) {
  if (partido.soy_organizador) return null
  if (partido.organizador.whatsapp) {
    return (
      <a className="aviso aviso-ok" href={linkWhatsapp(partido.organizador.whatsapp)} target="_blank" rel="noreferrer">
        <Icono nombre="chat" tamaño={18} />
        <span>Te aceptaron. Escribile a {partido.organizador.nombre}: {partido.organizador.whatsapp}</span>
      </a>
    )
  }
  return <Aviso icono="candado">El WhatsApp del organizador se habilita cuando acepte tu postulación.</Aviso>
}

function Accion({ partido, irA }) {
  if (partido.soy_organizador) {
    return <button className="boton boton-oscuro" onClick={() => irA('miPartido', partido.id)}>Ver postulantes</button>
  }
  if (partido.mi_postulacion) {
    return (
      <div className="tarjeta fila-entre">
        <strong>Tu postulación</strong>
        <Estado estado={partido.mi_postulacion.estado} />
      </div>
    )
  }
  if (!partido.puedo_postularme) {
    return <button className="boton boton-desactivado" disabled>{partido.motivo}</button>
  }
  return <button className="boton boton-principal" onClick={() => irA('postularme', partido.id)}>Postularme</button>
}

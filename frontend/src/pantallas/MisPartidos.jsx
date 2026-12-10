import { api } from '../api.js'
import { useCargar } from '../useCargar.js'
import { Aviso, Cargando, Estado, Navegacion } from '../componentes/Basicos.jsx'
import Icono from '../componentes/Icono.jsx'
import { hora, dia, textoFaltan, linkWhatsapp } from '../utilidades.js'

// Pantalla 6: los partidos que organizo y el estado de mis postulaciones.
export default function MisPartidos({ irA, salir }) {
  const { datos, error, cargando } = useCargar(() => api('/mis-partidos'), [])

  return (
    <div className="pantalla">
      <header className="encabezado">
        <div className="fila-entre">
          <h1 className="titulo grande">Mis partidos</h1>
          <button className="link" onClick={salir}>Salir</button>
        </div>
        <p className="texto-suave chico">Acá ves si te aceptaron y los partidos que organizás. No hay notificaciones: entrá a revisar.</p>
      </header>

      <main className="contenido">
        {error && <Aviso tipo="error">{error}</Aviso>}
        {cargando && <Cargando />}
        {datos && (
          <>
            <h2 className="subtitulo">Organizo</h2>
            {datos.organizo.length === 0 && (
              <div className="vacio">
                Todavía no publicaste partidos.{' '}
                <button className="link" onClick={() => irA('publicar')}>Publicá un faltante</button>
              </div>
            )}
            {datos.organizo.map((p) => <PartidoQueOrganizo key={p.id} partido={p} irA={irA} />)}

            <h2 className="subtitulo">Me postulé</h2>
            {datos.postulaciones.length === 0 && <div className="vacio">Todavía no te postulaste a ningún partido.</div>}
            {datos.postulaciones.map((po) => <MiPostulacion key={po.id} postulacion={po} irA={irA} />)}
          </>
        )}
      </main>

      <Navegacion activa="misPartidos" irA={irA} />
    </div>
  )
}

function PartidoQueOrganizo({ partido: p, irA }) {
  const yaSeJugo = p.estado === 'jugado' || p.estado === 'vencido'
  // Después del partido, si hay aceptados sin calificar, se invita a marcar quién vino.
  if (yaSeJugo && p.sin_calificar > 0) {
    return (
      <button className="tarjeta fila" onClick={() => irA('calificar', p.id)}>
        <span className="icono-caja amarillo"><Icono nombre="estrella" /></span>
        <span className="crece">
          <strong>{p.cancha} · {dia(p.fecha_hora)} {hora(p.fecha_hora)}</strong>
          <span className="texto-suave chico">Marcá quién vino</span>
        </span>
        <Icono nombre="seguir" />
      </button>
    )
  }
  if (yaSeJugo) {
    return (
      <button className="tarjeta fila" onClick={() => irA('miPartido', p.id)}>
        <span className="crece">
          <strong>{p.cancha} · {dia(p.fecha_hora)} {hora(p.fecha_hora)}</strong>
          <span className="texto-suave chico">{p.estado === 'vencido' ? 'Se venció sin completarse' : 'Jugado y calificado'}</span>
        </span>
        <Icono nombre="seguir" />
      </button>
    )
  }
  return (
    <button className="destacado degrade fila" onClick={() => irA('miPartido', p.id)}>
      <span className="crece">
        <span className="titulo-tarjeta">{p.cancha} · {dia(p.fecha_hora)} {hora(p.fecha_hora)}</span>
        <span className="dato-chico">
          {p.estado === 'completo' ? 'Completo' : `${textoFaltan(p.faltan)} de ${p.cupos}`}
          {p.pendientes > 0 && ` · ${p.pendientes} por revisar`}
        </span>
      </span>
      <span className="boton-redondo blanco"><Icono nombre="seguir" grosor={2.4} /></span>
    </button>
  )
}

function MiPostulacion({ postulacion: po, irA }) {
  const p = po.partido
  let mensaje
  if (po.estado === 'aceptada') {
    mensaje = (
      <a className="aviso aviso-ok" href={linkWhatsapp(p.organizador.whatsapp)} target="_blank" rel="noreferrer">
        <Icono nombre="chat" tamaño={18} />
        <span>Escribile a {p.organizador.nombre}: {p.organizador.whatsapp}</span>
      </a>
    )
  } else if (po.estado === 'rechazada') {
    mensaje = <Aviso icono="cruz">No quedó lugar esta vez</Aviso>
  } else if (p.estado === 'vencido') {
    mensaje = <Aviso icono="reloj">El partido se venció sin respuesta</Aviso>
  } else {
    mensaje = <Aviso icono="reloj">El organizador todavía no respondió</Aviso>
  }

  return (
    <div className="tarjeta">
      <button className="fila-entre sin-estilo" onClick={() => irA('detalle', p.id)}>
        <span className="titulo-tarjeta">{p.cancha}</span>
        <Estado estado={po.estado} />
      </button>
      <span className="texto-suave chico">{dia(p.fecha_hora)} · {hora(p.fecha_hora)} · {p.formato}</span>
      {mensaje}
    </div>
  )
}

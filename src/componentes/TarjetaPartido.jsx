import EtiquetaNivel from './EtiquetaNivel.jsx'
import IconoUbicacion from './IconoUbicacion.jsx'
import { formatearFecha, textoFaltan } from '../utilidades.js'

// Una tarjeta de la lista. Al tocarla, se abre el detalle del partido.
export default function TarjetaPartido({ partido, alTocar }) {
  return (
    <button className="tarjeta" onClick={alTocar}>
      <div className="tarjeta-arriba">
        <span className="tarjeta-titulo">{partido.cancha}</span>
        <EtiquetaNivel nivel={partido.nivel} />
      </div>

      <div className="tarjeta-info">
        <span className="con-icono">
          <IconoUbicacion />
          {partido.direccion}
        </span>
        <span>
          {partido.barrio} · {formatearFecha(partido.fecha)}, {partido.hora}
        </span>
      </div>

      <div className="tarjeta-abajo">
        <span className="faltan">{textoFaltan(partido.faltan)}</span>
        <span className="link">Ver partido →</span>
      </div>
    </button>
  )
}

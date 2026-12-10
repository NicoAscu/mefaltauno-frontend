import Icono from './Icono.jsx'
import { hora, dia, textoFaltan, textoEdad, precio } from '../utilidades.js'

// Un partido del listado. Arriba la hora (lo que más se busca) y cuántos faltan.
export default function TarjetaPartido({ partido, alTocar }) {
  return (
    <button className="tarjeta tarjeta-partido" onClick={alTocar}>
      <div className="fila-entre">
        <span className="hora-grande">
          {hora(partido.fecha_hora)} <small>{dia(partido.fecha_hora)}</small>
        </span>
        <span className="tag tag-coral">{textoFaltan(partido.faltan)}</span>
      </div>
      <span className="titulo-tarjeta">{partido.cancha}</span>
      <span className="con-icono texto-suave">
        <Icono nombre="pin" tamaño={16} />
        {partido.zona} · {partido.direccion}
      </span>
      <div className="tags">
        <span className="tag tag-violeta">{partido.formato}</span>
        <span className="tag">{textoEdad(partido.categoria_edad)}</span>
        <span className="tag">{partido.nivel}</span>
        <span className="tag">{precio(partido.valor)}</span>
      </div>
    </button>
  )
}

import BotonVolver from '../componentes/BotonVolver.jsx'
import EtiquetaNivel from '../componentes/EtiquetaNivel.jsx'
import IconoUbicacion from '../componentes/IconoUbicacion.jsx'
import { formatearFecha, textoFaltan } from '../utilidades.js'

// Pantalla 2: todos los datos de un partido y el botón "Me sumo".
export default function Detalle({ partido, alVolver, alSumarse }) {
  const completo = partido.faltan === 0

  return (
    <div className="pantalla">
      <BotonVolver texto="Volver a partidos" alTocar={alVolver} />

      <main className="contenido">
        <div className="encabezado">
          <EtiquetaNivel nivel={partido.nivel} />
          <h1 className="titulo">{partido.cancha}</h1>
          <span className="con-icono direccion">
            <IconoUbicacion />
            {partido.direccion}, {partido.barrio}
          </span>
        </div>

        <dl className="grilla-datos">
          <div className="dato">
            <dt>Barrio</dt>
            <dd>{partido.barrio}</dd>
          </div>
          <div className="dato">
            <dt>Fecha</dt>
            <dd>{formatearFecha(partido.fecha)}</dd>
          </div>
          <div className="dato">
            <dt>Hora</dt>
            <dd>{partido.hora}</dd>
          </div>
          <div className="dato">
            <dt>Nivel</dt>
            <dd>{partido.nivel}</dd>
          </div>
        </dl>

        <div className="dato dato-lugares">
          <span>Lugares libres</span>
          <strong className={completo ? '' : 'faltan-texto'}>
            {completo ? 'Completo' : textoFaltan(partido.faltan)}
          </strong>
        </div>
      </main>

      <footer className="pie">
        {completo ? (
          <button className="boton boton-grande" disabled>
            Partido completo
          </button>
        ) : (
          <button className="boton boton-grande" onClick={alSumarse}>
            Me sumo
          </button>
        )}
      </footer>
    </div>
  )
}

import { useState } from 'react'
import { BARRIOS, NIVELES } from '../datos.js'
import TarjetaPartido from '../componentes/TarjetaPartido.jsx'

// Pantalla 1: partidos que buscan jugadores, con filtros por barrio y nivel.
export default function Lista({ partidos, alElegirPartido, alPublicar }) {
  const [barrio, setBarrio] = useState('Todos')
  const [nivel, setNivel] = useState('Todos')

  // Solo se muestran los partidos que todavía buscan gente
  // y que cumplen con los filtros elegidos.
  // (En la Fase 2 este filtro lo hace la API: GET /partidos?barrio=...&nivel=...)
  const partidosFiltrados = partidos
    .filter((p) => p.faltan > 0)
    .filter((p) => barrio === 'Todos' || p.barrio === barrio)
    .filter((p) => nivel === 'Todos' || p.nivel === nivel)

  return (
    <div className="pantalla">
      <header className="barra barra-inicio">
        <div className="fila">
          <span className="marca">Me Falta Uno</span>
          <button className="boton boton-chico" onClick={alPublicar}>
            + Publicar partido
          </button>
        </div>
        <p className="subtitulo">Partidos que buscan jugadores</p>
      </header>

      <div className="filtros">
        <label className="campo campo-chico">
          Barrio
          <select className="input" value={barrio} onChange={(e) => setBarrio(e.target.value)}>
            <option>Todos</option>
            {BARRIOS.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
        </label>

        <label className="campo campo-chico">
          Nivel
          <select className="input" value={nivel} onChange={(e) => setNivel(e.target.value)}>
            <option>Todos</option>
            {NIVELES.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
      </div>

      <main className="contenido">
        <p className="contador">
          {partidosFiltrados.length === 1
            ? '1 partido busca jugadores'
            : `${partidosFiltrados.length} partidos buscan jugadores`}
        </p>

        {partidosFiltrados.length === 0 && (
          <p className="vacio">No hay partidos con esos filtros. Probá con otro barrio o nivel.</p>
        )}

        {partidosFiltrados.map((p) => (
          <TarjetaPartido key={p.id} partido={p} alTocar={() => alElegirPartido(p.id)} />
        ))}
      </main>
    </div>
  )
}

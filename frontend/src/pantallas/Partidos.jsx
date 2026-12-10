import { useState } from 'react'
import { api } from '../api.js'
import { useCargar } from '../useCargar.js'
import { Logo, Avatar, Aviso, Cargando, Navegacion } from '../componentes/Basicos.jsx'
import TarjetaPartido from '../componentes/TarjetaPartido.jsx'
import { proximosDias, hora, dia } from '../utilidades.js'

// Pantalla 3: partidos que buscan jugadores, filtrados por día y zona.
// No hay notificaciones: el jugador entra acá a ver qué hay.
export default function Partidos({ usuario, zonas, irA }) {
  const dias = proximosDias(6)
  const [fecha, setFecha] = useState(dias[0].fecha)
  const [zona, setZona] = useState(usuario.zona_id)

  const filtro = new URLSearchParams({ fecha })
  if (zona) filtro.set('zona', zona)
  const { datos: partidos, error, cargando } = useCargar(() => api(`/partidos?${filtro}`), [fecha, zona])

  // Mi próximo partido: la postulación aceptada más cercana que todavía no se jugó.
  const { datos: mis } = useCargar(() => api('/mis-partidos'), [])
  const proximo = mis?.postulaciones
    .filter((p) => p.estado === 'aceptada' && new Date(p.partido.fecha_hora) > new Date())
    .sort((a, b) => new Date(a.partido.fecha_hora) - new Date(b.partido.fecha_hora))[0]

  const nombreZona = zonas.find((z) => z.id === zona)?.nombre ?? 'todas las zonas'
  const primerNombre = usuario.nombre.split(' ')[0]

  return (
    <div className="pantalla">
      <header className="encabezado fila-entre">
        <Logo />
        <Avatar nombre={usuario.nombre} />
      </header>

      <main className="contenido">
        <div>
          <p className="texto-suave">Hola, {primerNombre}</p>
          <h1 className="titulo">¿Dónde jugás?</h1>
        </div>

        {proximo && (
          <button className="destacado degrade" onClick={() => irA('detalle', proximo.partido.id)}>
            <span className="sobretitulo">Tu próximo partido</span>
            <span className="fila-entre">
              <span>
                <span className="titulo-tarjeta">{proximo.partido.cancha}</span>
                <span className="dato-chico">{dia(proximo.partido.fecha_hora)} · {proximo.partido.formato} · {proximo.partido.zona}</span>
              </span>
              <span className="hora-destacada">{hora(proximo.partido.fecha_hora)}</span>
            </span>
          </button>
        )}

        <div className="tira-dias" role="group" aria-label="Día">
          {dias.map((d) => (
            <button key={d.fecha} className={d.fecha === fecha ? 'dia dia-activo' : 'dia'}
              aria-pressed={d.fecha === fecha} onClick={() => setFecha(d.fecha)}>
              <strong>{d.numero}</strong>
              <span>{d.nombre}</span>
            </button>
          ))}
        </div>

        <div className="chips chips-scroll" role="group" aria-label="Zona">
          <button className={!zona ? 'chip chip-activo' : 'chip'} onClick={() => setZona(null)}>Todas</button>
          {zonas.map((z) => (
            <button key={z.id} className={z.id === zona ? 'chip chip-activo' : 'chip'}
              aria-pressed={z.id === zona} onClick={() => setZona(z.id)}>
              {z.nombre}
            </button>
          ))}
        </div>

        {error && <Aviso tipo="error">{error}</Aviso>}
        {cargando && <Cargando />}
        {!cargando && partidos && (
          <>
            <p className="fila-entre">
              <strong>{partidos.length === 1 ? '1 partido busca jugadores' : `${partidos.length} partidos buscan jugadores`}</strong>
              <span className="texto-suave chico">{nombreZona}</span>
            </p>
            {partidos.length === 0 && (
              <div className="vacio">
                No hay partidos ese día en {nombreZona}. Probá con otro día o{' '}
                <button className="link" onClick={() => irA('publicar')}>publicá uno</button>.
              </div>
            )}
            {partidos.map((p) => (
              <TarjetaPartido key={p.id} partido={p} alTocar={() => irA('detalle', p.id)} />
            ))}
          </>
        )}
      </main>

      <Navegacion activa="partidos" irA={irA} />
    </div>
  )
}

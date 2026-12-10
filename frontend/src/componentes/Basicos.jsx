// Piezas chicas que se repiten en muchas pantallas.
import Icono from './Icono.jsx'
import { iniciales } from '../utilidades.js'

export function Logo({ claro = false }) {
  return (
    <span className={claro ? 'logo logo-claro' : 'logo'}>
      ME FALTA <span className="logo-uno">1</span>
    </span>
  )
}

export function Avatar({ nombre, color = 'violeta' }) {
  return <span className={`avatar avatar-${color}`}>{iniciales(nombre)}</span>
}

const TEXTO_ESTADO = { pendiente: 'Pendiente', aceptada: 'Aceptada', rechazada: 'Rechazada', completo: 'Completo' }

export function Estado({ estado }) {
  return <span className={`estado estado-${estado}`}><span className="punto" />{TEXTO_ESTADO[estado]}</span>
}

export function Aviso({ tipo = 'info', icono, children }) {
  return (
    <div className={`aviso aviso-${tipo}`} role={tipo === 'error' ? 'alert' : undefined}>
      {icono && <Icono nombre={icono} tamaño={18} />}
      <span>{children}</span>
    </div>
  )
}

export function Cargando() {
  return <p className="cargando">Cargando…</p>
}

// Barra de arriba con botón para volver y título.
export function BarraVolver({ titulo, alVolver }) {
  return (
    <header className="barra-volver">
      <button className="boton-redondo" onClick={alVolver} aria-label="Volver">
        <Icono nombre="volver" grosor={2.4} />
      </button>
      <h1 className="titulo-barra">{titulo}</h1>
    </header>
  )
}

// Barra inferior. La sección activa es una píldora oscura con su nombre.
const SECCIONES = [
  { pantalla: 'partidos', texto: 'Partidos', icono: 'inicio' },
  { pantalla: 'publicar', texto: 'Publicar', icono: 'mas' },
  { pantalla: 'misPartidos', texto: 'Mis partidos', icono: 'calendario' },
]

export function Navegacion({ activa, irA }) {
  return (
    <nav className="navegacion">
      {SECCIONES.map((s) => (
        <button
          key={s.pantalla}
          className={s.pantalla === activa ? 'nav-item nav-activo' : 'nav-item'}
          onClick={() => irA(s.pantalla)}
          aria-label={s.texto}
          aria-current={s.pantalla === activa ? 'page' : undefined}
        >
          <Icono nombre={s.icono} tamaño={22} />
          {s.pantalla === activa && <span>{s.texto}</span>}
        </button>
      ))}
    </nav>
  )
}

// Piezas chicas que se repiten en muchas pantallas.
import Icono from './Icono.jsx'
import { iniciales } from '../utilidades.js'

// Ícono del logo: un "+1" (alguien que se suma al partido).
// claro = fondo blanco con el "+1" en degradé, para usar arriba del degradé.
export function MarcaLogo({ tamaño = 32, claro = false }) {
  const id = claro ? 'degrade-marca-claro' : 'degrade-marca'
  return (
    <svg width={tamaño} height={tamaño} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#5B5FE0" />
          <stop offset="1" stopColor="#FF4D5E" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill={claro ? '#FFFFFF' : `url(#${id})`} />
      <g fill={claro ? `url(#${id})` : '#FFFFFF'} transform="translate(4 0) skewX(-10)">
        <rect x="11" y="29" width="17" height="6" rx="2" />
        <rect x="16.5" y="23.5" width="6" height="17" rx="2" />
        <path d="M38 15 H47 V49 H39 V26 L33.5 29 V20.5 Z" />
      </g>
    </svg>
  )
}

export function Logo({ claro = false }) {
  return (
    <span className={claro ? 'logo logo-claro' : 'logo'} aria-label="Me Falta 1">
      <MarcaLogo tamaño={claro ? 40 : 34} claro={claro} />
      <span>ME FALTA <span className="logo-uno">1</span></span>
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

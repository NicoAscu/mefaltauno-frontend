// Barra de arriba con el botón para volver (se usa en 3 pantallas).
export default function BotonVolver({ texto, alTocar }) {
  return (
    <header className="barra">
      <button className="volver" onClick={alTocar}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 18l-6-6 6-6" />
        </svg>
        {texto}
      </button>
    </header>
  )
}

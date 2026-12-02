import { useState } from 'react'
import BotonVolver from '../componentes/BotonVolver.jsx'
import CampoTexto from '../componentes/CampoTexto.jsx'
import { formatearFecha } from '../utilidades.js'

// Pantalla 3: el jugador deja nombre y WhatsApp para sumarse.
export default function MeSumo({ partido, alVolver, alConfirmar, alTerminar }) {
  const [nombre, setNombre] = useState('')
  const [whatsapp, setWhatsapp] = useState('')
  const [errores, setErrores] = useState({})
  const [confirmado, setConfirmado] = useState(false)

  function confirmar() {
    // Validaciones (en la Fase 2 el servidor las repite y responde 400 si algo falla).
    const nuevosErrores = {}
    if (nombre.trim() === '') {
      nuevosErrores.nombre = 'Ingresá tu nombre.'
    }
    if (whatsapp.trim() === '') {
      nuevosErrores.whatsapp = 'Ingresá tu WhatsApp para que el organizador te pueda escribir.'
    } else if (!/^[0-9 ]{8,15}$/.test(whatsapp.trim())) {
      nuevosErrores.whatsapp = 'Usá solo números, por ejemplo 11 2345 6789.'
    }

    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length > 0) return

    alConfirmar()
    setConfirmado(true)
  }

  if (confirmado) {
    return (
      <div className="pantalla">
        <main className="contenido confirmacion">
          <div className="circulo-ok" aria-hidden="true">✓</div>
          <h1 className="titulo">¡Estás adentro!</h1>
          <p>
            Te sumaste al partido en {partido.cancha} ({partido.direccion}, {partido.barrio}):{' '}
            {formatearFecha(partido.fecha)} a las {partido.hora}. Escribile al organizador para
            coordinar.
          </p>
          <div className="dato dato-ancho">
            <span className="dato-etiqueta">WhatsApp del organizador</span>
            <span className="numero">{partido.whatsappOrganizador}</span>
          </div>
        </main>
        <footer className="pie">
          <button className="boton boton-grande boton-borde" onClick={alTerminar}>
            Volver a partidos
          </button>
        </footer>
      </div>
    )
  }

  return (
    <div className="pantalla">
      <BotonVolver texto="Volver al partido" alTocar={alVolver} />

      <main className="contenido">
        <div className="encabezado">
          <h1 className="titulo">Me sumo</h1>
          <p className="subtitulo">
            {partido.cancha} · {formatearFecha(partido.fecha)}, {partido.hora}
          </p>
        </div>

        <CampoTexto
          etiqueta="Tu nombre"
          placeholder="Ej.: Nico"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          error={errores.nombre}
        />
        <CampoTexto
          etiqueta="Tu WhatsApp"
          type="tel"
          placeholder="Ej.: 11 2345 6789"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          error={errores.whatsapp}
        />

        <p className="aclaracion">
          Solo el organizador va a ver tu WhatsApp, para coordinar el partido.
        </p>
      </main>

      <footer className="pie">
        <button className="boton boton-grande" onClick={confirmar}>
          Confirmar
        </button>
      </footer>
    </div>
  )
}

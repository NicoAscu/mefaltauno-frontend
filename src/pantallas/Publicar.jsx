import { useState } from 'react'
import { BARRIOS, NIVELES } from '../datos.js'
import BotonVolver from '../componentes/BotonVolver.jsx'
import CampoTexto from '../componentes/CampoTexto.jsx'
import { fechaDentroDe } from '../utilidades.js'

// Pantalla 4: el organizador publica un partido al que le faltan jugadores.
export default function Publicar({ alCancelar, alPublicar }) {
  const [cancha, setCancha] = useState('')
  const [direccion, setDireccion] = useState('')
  const [barrio, setBarrio] = useState('')
  const [fecha, setFecha] = useState('')
  const [hora, setHora] = useState('')
  const [nivel, setNivel] = useState('Intermedio')
  const [faltan, setFaltan] = useState(2)
  const [whatsapp, setWhatsapp] = useState('')
  const [errores, setErrores] = useState({})

  function publicar() {
    // Validaciones (en la Fase 2 el servidor las repite y responde 400 si algo falla).
    const nuevosErrores = {}
    if (cancha.trim() === '') nuevosErrores.cancha = 'Ingresá el nombre de la cancha.'
    if (direccion.trim() === '') nuevosErrores.direccion = 'Ingresá la dirección.'
    if (barrio === '') nuevosErrores.barrio = 'Elegí un barrio.'
    if (fecha === '') nuevosErrores.fecha = 'Elegí la fecha.'
    else if (fecha < fechaDentroDe(0)) nuevosErrores.fecha = 'La fecha ya pasó.'
    if (hora === '') nuevosErrores.hora = 'Elegí la hora.'
    if (!/^[0-9 ]{8,15}$/.test(whatsapp.trim())) {
      nuevosErrores.whatsapp = 'Ingresá tu WhatsApp, solo números.'
    }

    setErrores(nuevosErrores)
    if (Object.keys(nuevosErrores).length > 0) return

    alPublicar({
      cancha: cancha.trim(),
      direccion: direccion.trim(),
      barrio,
      fecha,
      hora,
      nivel,
      faltan,
      whatsappOrganizador: whatsapp.trim(),
    })
  }

  return (
    <div className="pantalla">
      <BotonVolver texto="Cancelar" alTocar={alCancelar} />

      <main className="contenido">
        <div className="encabezado">
          <h1 className="titulo">Publicar partido</h1>
          <p className="subtitulo">Contanos dónde juegan y cuántos les faltan.</p>
        </div>

        <CampoTexto
          etiqueta="Cancha"
          placeholder="Ej.: Cancha El Galpón"
          value={cancha}
          onChange={(e) => setCancha(e.target.value)}
          error={errores.cancha}
        />
        <CampoTexto
          etiqueta="Dirección"
          placeholder="Ej.: Av. Maipú 2400"
          value={direccion}
          onChange={(e) => setDireccion(e.target.value)}
          error={errores.direccion}
        />

        <label className="campo">
          Barrio
          <select
            className={errores.barrio ? 'input input-error' : 'input'}
            value={barrio}
            onChange={(e) => setBarrio(e.target.value)}
          >
            <option value="">Elegí un barrio</option>
            {BARRIOS.map((b) => (
              <option key={b}>{b}</option>
            ))}
          </select>
          {errores.barrio && <span className="error">{errores.barrio}</span>}
        </label>

        <div className="dos-columnas">
          <CampoTexto
            etiqueta="Fecha"
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            error={errores.fecha}
          />
          <CampoTexto
            etiqueta="Hora"
            type="time"
            value={hora}
            onChange={(e) => setHora(e.target.value)}
            error={errores.hora}
          />
        </div>

        <fieldset className="campo sin-borde">
          <legend>Nivel</legend>
          <div className="tres-columnas">
            {NIVELES.map((n) => (
              <button
                key={n}
                type="button"
                className={n === nivel ? 'opcion opcion-elegida' : 'opcion'}
                aria-pressed={n === nivel}
                onClick={() => setNivel(n)}
              >
                {n}
              </button>
            ))}
          </div>
        </fieldset>

        <div className="contador-faltan">
          <span>¿Cuántos faltan?</span>
          <div className="fila">
            <button
              type="button"
              className="boton-redondo"
              aria-label="Uno menos"
              onClick={() => setFaltan(Math.max(1, faltan - 1))}
            >
              −
            </button>
            <span className="numero">{faltan}</span>
            <button
              type="button"
              className="boton-redondo"
              aria-label="Uno más"
              onClick={() => setFaltan(Math.min(9, faltan + 1))}
            >
              +
            </button>
          </div>
        </div>

        <CampoTexto
          etiqueta="Tu WhatsApp (organizador)"
          type="tel"
          placeholder="Ej.: 11 5555 0123"
          value={whatsapp}
          onChange={(e) => setWhatsapp(e.target.value)}
          error={errores.whatsapp}
        />
      </main>

      <footer className="pie">
        <button className="boton boton-grande" onClick={publicar}>
          Publicar partido
        </button>
      </footer>
    </div>
  )
}

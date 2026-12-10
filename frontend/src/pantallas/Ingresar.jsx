import { useState } from 'react'
import { api } from '../api.js'
import { Logo, Aviso } from '../componentes/Basicos.jsx'
import { Campo } from '../componentes/Formulario.jsx'

// Pantalla 1: ingresar con email y contraseña.
export default function Ingresar({ alIngresar, irACrearCuenta }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  async function ingresar(e) {
    e.preventDefault()
    setError('')
    setEnviando(true)
    try {
      alIngresar(await api('/auth/login', { metodo: 'POST', datos: { email, password } }))
    } catch (err) {
      setError(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="pantalla">
      <section className="portada degrade">
        <Logo claro />
        <h1 className="titular">¿Te falta uno? ¿Querés jugar?</h1>
        <p>Partidos de tu zona, con gente de tu edad y tu nivel.</p>
      </section>

      <form className="contenido" onSubmit={ingresar}>
        <h2 className="titulo">Ingresá</h2>
        {error && <Aviso tipo="error">{error}</Aviso>}
        <Campo etiqueta="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
          placeholder="tunombre@mail.com" autoComplete="email" required />
        <Campo etiqueta="Contraseña" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password" required />
        <button className="boton boton-principal" disabled={enviando}>
          {enviando ? 'Ingresando…' : 'Ingresar'}
        </button>
        <p className="centrado texto-suave">
          ¿No tenés cuenta?{' '}
          <button type="button" className="link" onClick={irACrearCuenta}>Creá una</button>
        </p>
      </form>
    </div>
  )
}

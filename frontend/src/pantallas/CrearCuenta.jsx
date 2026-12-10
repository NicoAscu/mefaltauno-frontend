import { useState } from 'react'
import { api } from '../api.js'
import { BarraVolver, Aviso } from '../componentes/Basicos.jsx'
import { Campo, Opciones } from '../componentes/Formulario.jsx'
import { POSICIONES, NIVELES } from '../constantes.js'

// Pantalla 2: registro con zona, posición y nivel.
export default function CrearCuenta({ zonas, alIngresar, alVolver }) {
  const [datos, setDatos] = useState({
    nombre: '', fecha_nacimiento: '', whatsapp: '', zona_id: '',
    posicion: '', nivel: '', email: '', password: '',
  })
  const [errores, setErrores] = useState({})
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  // Cambia un solo dato del formulario.
  const cambiar = (campo) => (valor) => setDatos({ ...datos, [campo]: valor })
  const alEscribir = (campo) => (e) => cambiar(campo)(e.target.value)

  async function crear(e) {
    e.preventDefault()
    setError('')
    setErrores({})
    setEnviando(true)
    try {
      const respuesta = await api('/auth/registro', {
        metodo: 'POST',
        datos: { ...datos, zona_id: datos.zona_id ? Number(datos.zona_id) : null },
      })
      alIngresar(respuesta)
    } catch (err) {
      setError(err.message)
      setErrores(err.detalles)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="pantalla">
      <BarraVolver titulo="Crear cuenta" alVolver={alVolver} />
      <form className="contenido" onSubmit={crear} noValidate>
        <p className="texto-suave">Con estos datos los organizadores saben quién se quiere sumar.</p>
        {error && <Aviso tipo="error">{error}</Aviso>}

        <Campo etiqueta="Nombre y apellido" value={datos.nombre} onChange={alEscribir('nombre')}
          placeholder="Ej.: Julián Romero" error={errores.nombre} />
        <Campo etiqueta="Fecha de nacimiento" type="date" value={datos.fecha_nacimiento}
          onChange={alEscribir('fecha_nacimiento')} error={errores.fecha_nacimiento}
          ayuda="La app es para personas de 15 a 30 años. Tu edad define en qué partidos te podés postular." />
        <Campo etiqueta="WhatsApp" type="tel" value={datos.whatsapp} onChange={alEscribir('whatsapp')}
          placeholder="Ej.: 11 2345 6789" error={errores.whatsapp}
          ayuda="Solo lo ve un organizador cuando acepta tu postulación." />
        <Campo etiqueta="Zona" tipo="select" value={datos.zona_id} onChange={alEscribir('zona_id')} error={errores.zona_id}>
          <option value="">Elegí tu zona</option>
          {zonas.map((z) => <option key={z.id} value={z.id}>{z.nombre}</option>)}
        </Campo>
        <Opciones etiqueta="Posición" opciones={POSICIONES} valor={datos.posicion}
          alCambiar={cambiar('posicion')} error={errores.posicion} />
        <Opciones etiqueta="Nivel" opciones={NIVELES} valor={datos.nivel}
          alCambiar={cambiar('nivel')} error={errores.nivel} />
        <Campo etiqueta="Email" type="email" value={datos.email} onChange={alEscribir('email')}
          placeholder="tunombre@mail.com" error={errores.email} autoComplete="email" />
        <Campo etiqueta="Contraseña" type="password" value={datos.password} onChange={alEscribir('password')}
          error={errores.password} ayuda="Mínimo 6 caracteres." autoComplete="new-password" />

        <button className="boton boton-principal" disabled={enviando}>
          {enviando ? 'Creando…' : 'Crear cuenta'}
        </button>
      </form>
    </div>
  )
}

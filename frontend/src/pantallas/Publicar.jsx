import { useState } from 'react'
import { api } from '../api.js'
import { Aviso, Navegacion } from '../componentes/Basicos.jsx'
import { Campo, Opciones } from '../componentes/Formulario.jsx'
import { FORMATOS, NIVELES, CATEGORIAS_EDAD } from '../constantes.js'
import { fechaArgentina } from '../utilidades.js'

// Pantalla 7: publicar un faltante.
export default function Publicar({ usuario, zonas, irA }) {
  const [datos, setDatos] = useState({
    cancha: '', direccion: '', zona_id: String(usuario.zona_id), fecha: fechaArgentina(), hora: '',
    formato: 'F5', categoria_edad: '18-23', nivel: 'Intermedio', valor: '', cupos: 1,
  })
  const [errores, setErrores] = useState({})
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)

  const cambiar = (campo) => (valor) => setDatos({ ...datos, [campo]: valor })
  const alEscribir = (campo) => (e) => cambiar(campo)(e.target.value)

  async function publicar(e) {
    e.preventDefault()
    setError('')
    setErrores({})
    setEnviando(true)
    try {
      const partido = await api('/partidos', {
        metodo: 'POST',
        datos: { ...datos, zona_id: Number(datos.zona_id), valor: datos.valor === '' ? null : Number(datos.valor) },
      })
      irA('miPartido', partido.id)
    } catch (err) {
      setError(err.message)
      setErrores(err.detalles)
      setEnviando(false)
    }
  }

  return (
    <div className="pantalla">
      <header className="encabezado">
        <h1 className="titulo grande">Publicar faltante</h1>
        <p className="texto-suave chico">Contá dónde juegan y cuántos les faltan. Vos elegís a quién aceptar.</p>
      </header>

      <form className="contenido" onSubmit={publicar} noValidate>
        {error && <Aviso tipo="error">{error}</Aviso>}
        <Campo etiqueta="Cancha" value={datos.cancha} onChange={alEscribir('cancha')} placeholder="Ej.: Cancha Malaver" error={errores.cancha} />
        <Campo etiqueta="Dirección" value={datos.direccion} onChange={alEscribir('direccion')} placeholder="Ej.: Malaver 3000" error={errores.direccion} />
        <Campo etiqueta="Zona" tipo="select" value={datos.zona_id} onChange={alEscribir('zona_id')} error={errores.zona_id}>
          {zonas.map((z) => <option key={z.id} value={z.id}>{z.nombre}</option>)}
        </Campo>
        <div className="dos-columnas">
          <Campo etiqueta="Fecha" type="date" value={datos.fecha} onChange={alEscribir('fecha')} error={errores.fecha} />
          <Campo etiqueta="Hora" type="time" value={datos.hora} onChange={alEscribir('hora')} error={errores.hora} />
        </div>
        <Opciones etiqueta="Formato" opciones={FORMATOS} valor={datos.formato} alCambiar={cambiar('formato')} error={errores.formato} />
        <Opciones etiqueta="Categoría de edad" opciones={CATEGORIAS_EDAD} valor={datos.categoria_edad}
          alCambiar={cambiar('categoria_edad')} error={errores.categoria_edad}
          ayuda="Solo se van a poder postular jugadores de esa edad." />
        <Opciones etiqueta="Nivel" opciones={NIVELES} valor={datos.nivel} alCambiar={cambiar('nivel')} error={errores.nivel} />
        <Campo etiqueta="Valor aproximado por jugador ($)" type="number" min="0" value={datos.valor}
          onChange={alEscribir('valor')} placeholder="Ej.: 3500" error={errores.valor}
          ayuda="Se paga en mano en la cancha. La app no cobra nada." />

        <div className="contador">
          <strong>¿Cuántos faltan?</strong>
          <div className="fila">
            <button type="button" className="boton-redondo" aria-label="Uno menos"
              onClick={() => cambiar('cupos')(Math.max(1, datos.cupos - 1))}>−</button>
            <span className="numero">{datos.cupos}</span>
            <button type="button" className="boton-redondo oscuro" aria-label="Uno más"
              onClick={() => cambiar('cupos')(Math.min(10, datos.cupos + 1))}>+</button>
          </div>
        </div>
        {errores.cupos && <span className="error">{errores.cupos}</span>}

        <button className="boton boton-principal" disabled={enviando}>
          {enviando ? 'Publicando…' : 'Publicar faltante'}
        </button>
      </form>

      <Navegacion activa="publicar" irA={irA} />
    </div>
  )
}

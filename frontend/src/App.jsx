import { useEffect, useState } from 'react'
import { api, guardarToken, hayToken, cuandoExpireLaSesion } from './api.js'
import { Cargando } from './componentes/Basicos.jsx'
import Ingresar from './pantallas/Ingresar.jsx'
import CrearCuenta from './pantallas/CrearCuenta.jsx'
import Partidos from './pantallas/Partidos.jsx'
import Detalle from './pantallas/Detalle.jsx'
import Postularme from './pantallas/Postularme.jsx'
import MisPartidos from './pantallas/MisPartidos.jsx'
import Publicar from './pantallas/Publicar.jsx'
import MiPartido from './pantallas/MiPartido.jsx'
import Calificar from './pantallas/Calificar.jsx'

// App guarda tres cosas:
// 1. quién ingresó (usuario)
// 2. qué pantalla se muestra y, si hace falta, de qué partido (pantalla)
// 3. la lista de zonas, que la usan varias pantallas
export default function App() {
  const [usuario, setUsuario] = useState(null)
  const [revisandoSesion, setRevisandoSesion] = useState(hayToken())
  const [pantalla, setPantalla] = useState({ nombre: 'partidos', id: null })
  const [zonas, setZonas] = useState([])

  function irA(nombre, id = null) {
    setPantalla({ nombre, id })
    window.scrollTo(0, 0)
  }

  useEffect(() => {
    // Si el backend dice que la sesión no sirve más, se vuelve a la pantalla de ingreso.
    cuandoExpireLaSesion(() => setUsuario(null))
    api('/zonas').then(setZonas).catch(() => setZonas([]))
    // Si ya había ingresado antes, se recupera el usuario con el token guardado.
    if (hayToken()) {
      api('/auth/yo')
        .then(setUsuario)
        .catch(() => guardarToken(null))
        .finally(() => setRevisandoSesion(false))
    }
  }, [])

  function alIngresar({ usuario, token }) {
    guardarToken(token)
    setUsuario(usuario)
    irA('partidos')
  }

  async function salir() {
    await api('/auth/logout', { metodo: 'POST' }).catch(() => {})
    guardarToken(null)
    setUsuario(null)
    irA('ingresar')
  }

  if (revisandoSesion) return <div className="pantalla"><Cargando /></div>

  if (!usuario) {
    return pantalla.nombre === 'crearCuenta'
      ? <CrearCuenta zonas={zonas} alIngresar={alIngresar} alVolver={() => irA('ingresar')} />
      : <Ingresar alIngresar={alIngresar} irACrearCuenta={() => irA('crearCuenta')} />
  }

  const props = { usuario, zonas, irA, id: pantalla.id }
  switch (pantalla.nombre) {
    case 'detalle': return <Detalle {...props} />
    case 'postularme': return <Postularme {...props} />
    case 'misPartidos': return <MisPartidos {...props} salir={salir} />
    case 'publicar': return <Publicar {...props} />
    case 'miPartido': return <MiPartido {...props} />
    case 'calificar': return <Calificar {...props} />
    default: return <Partidos {...props} />
  }
}

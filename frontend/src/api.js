// Todas las llamadas al backend pasan por acá.
// El token de la sesión se guarda en el navegador (localStorage).

let alExpirarSesion = () => {}

export function cuandoExpireLaSesion(funcion) {
  alExpirarSesion = funcion
}

export function guardarToken(token) {
  if (token) localStorage.setItem('token', token)
  else localStorage.removeItem('token')
}

export function hayToken() {
  return Boolean(localStorage.getItem('token'))
}

// Ejemplos:
//   await api('/partidos')
//   await api('/partidos', { metodo: 'POST', datos: { cancha: '...' } })
// Si la respuesta es un error, tira una excepción con el mensaje del backend.
export async function api(ruta, { metodo = 'GET', datos } = {}) {
  const token = localStorage.getItem('token')
  const encabezados = {}
  if (datos) encabezados['Content-Type'] = 'application/json'
  if (token) encabezados.Authorization = `Bearer ${token}`

  let respuesta
  try {
    respuesta = await fetch(`/api${ruta}`, {
      method: metodo,
      headers: encabezados,
      body: datos ? JSON.stringify(datos) : undefined,
    })
  } catch {
    throw new Error('No hay conexión con el servidor')
  }

  if (respuesta.status === 204) return null
  const cuerpo = await respuesta.json().catch(() => null)

  if (!respuesta.ok) {
    if (respuesta.status === 401 && token) {
      guardarToken(null)
      alExpirarSesion()
    }
    const error = new Error(cuerpo?.error ?? 'Algo salió mal')
    error.status = respuesta.status
    error.detalles = cuerpo?.detalles ?? {}
    throw error
  }
  return cuerpo
}

// Funciones chicas para mostrar datos. Todo en hora de Argentina.
const ZONA = 'America/Argentina/Buenos_Aires'

// Fecha 'AAAA-MM-DD' de un momento, en Argentina.
export function fechaArgentina(momento = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: ZONA }).format(momento)
}

// '2026-12-10T00:00:00Z' → '21:00'
export function hora(fechaHora) {
  return new Intl.DateTimeFormat('es-AR', { timeZone: ZONA, hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(fechaHora))
}

// 'Hoy', 'Mañana' o 'sáb 12/12'
export function dia(fechaHora) {
  const d = new Date(fechaHora)
  const f = fechaArgentina(d)
  if (f === fechaArgentina()) return 'Hoy'
  if (f === fechaArgentina(new Date(Date.now() + 864e5))) return 'Mañana'
  if (f === fechaArgentina(new Date(Date.now() - 864e5))) return 'Ayer'
  const nombre = new Intl.DateTimeFormat('es-AR', { timeZone: ZONA, weekday: 'short' }).format(d).replace('.', '')
  const [, mes, numero] = f.split('-')
  return `${nombre} ${numero}/${mes}`
}

// Los próximos 'cantidad' días, para la tira de fechas.
export function proximosDias(cantidad = 6) {
  return Array.from({ length: cantidad }, (_, i) => {
    const d = new Date(Date.now() + i * 864e5)
    const fecha = fechaArgentina(d)
    const nombre = i === 0 ? 'Hoy' : new Intl.DateTimeFormat('es-AR', { timeZone: ZONA, weekday: 'short' }).format(d).replace('.', '')
    return { fecha, numero: fecha.slice(8), nombre }
  })
}

export const textoFaltan = (n) => (n === 1 ? 'Falta 1' : `Faltan ${n}`)
export const textoEdad = (categoria) => `${categoria.replace('-', ' a ')} años`
export const precio = (valor) => `$${valor.toLocaleString('es-AR')}`
export const iniciales = (nombre) => nombre.split(' ').map((p) => p[0]).slice(0, 2).join('').toUpperCase()
export const textoAsistencia = (porcentaje) => (porcentaje === null ? 'Nuevo' : `${porcentaje}%`)
// Link para abrir WhatsApp con ese número (código de Argentina: 549).
export const linkWhatsapp = (numero) => `https://wa.me/549${numero}`

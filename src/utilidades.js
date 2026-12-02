// Devuelve la fecha de hoy + 'dias' como 'AAAA-MM-DD' (hora local de Argentina).
export function fechaDentroDe(dias) {
  const fecha = new Date()
  fecha.setDate(fecha.getDate() + dias)
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')
  return `${fecha.getFullYear()}-${mes}-${dia}`
}

// Convierte '2026-12-02' en 'Hoy', 'Mañana' o '05/12'.
export function formatearFecha(fecha) {
  if (fecha === fechaDentroDe(0)) return 'Hoy'
  if (fecha === fechaDentroDe(1)) return 'Mañana'

  const [, mes, dia] = fecha.split('-')
  return `${dia}/${mes}`
}

// 'Falta 1' o 'Faltan 3'.
export function textoFaltan(faltan) {
  return faltan === 1 ? 'Falta 1' : `Faltan ${faltan}`
}

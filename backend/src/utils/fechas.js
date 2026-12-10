// Todo se maneja en hora de Argentina (UTC-3, sin horario de verano).
const ZONA_AR = '-03:00'

// '2026-12-10' + '21:00' → Date de ese momento en Argentina.
export function fechaHoraArgentina(fecha, hora) {
  return new Date(`${fecha}T${hora}:00${ZONA_AR}`)
}

// Rango de un día completo en Argentina: [00:00, 00:00 del día siguiente).
export function rangoDelDia(fecha) {
  const desde = new Date(`${fecha}T00:00:00${ZONA_AR}`)
  const hasta = new Date(desde.getTime() + 24 * 60 * 60 * 1000)
  return [desde.toISOString(), hasta.toISOString()]
}

// Edad que tiene alguien nacido en 'AAAA-MM-DD' en un momento dado.
export function edadEn(fechaNacimiento, momento = new Date()) {
  const [anio, mes, dia] = fechaNacimiento.split('-').map(Number)
  // Pasamos el momento a "fecha de Argentina" restando 3 horas.
  const ar = new Date(momento.getTime() - 3 * 60 * 60 * 1000)
  let edad = ar.getUTCFullYear() - anio
  const yaCumplio =
    ar.getUTCMonth() + 1 > mes || (ar.getUTCMonth() + 1 === mes && ar.getUTCDate() >= dia)
  if (!yaCumplio) edad--
  return edad
}

// Rango de edad de cada categoría de partido.
export const CATEGORIAS_EDAD = {
  '15-17': [15, 17],
  '18-23': [18, 23],
  '24-30': [24, 30],
}

// Los datos de la base pueden venir como Date o como texto: los pasamos a ISO.
export function aISO(valor) {
  return new Date(valor).toISOString()
}

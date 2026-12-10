import { consultaUna } from './db.js'
import { aISO, edadEn, CATEGORIAS_EDAD } from './utils/fechas.js'

// Consulta base de un partido: trae la zona, el organizador y cuántos aceptados tiene.
export const SELECT_PARTIDO = `
  SELECT p.id, p.organizador_id, o.nombre AS organizador, o.whatsapp AS organizador_whatsapp,
         p.cancha, p.direccion, p.zona_id, z.nombre AS zona, p.fecha_hora, p.formato,
         p.categoria_edad, p.nivel, p.valor, p.cupos,
         (SELECT COUNT(*) FROM postulaciones a
           WHERE a.partido_id = p.id AND a.estado = 'aceptada') AS aceptados
    FROM partidos p
    JOIN zonas z ON z.id = p.zona_id
    JOIN usuarios o ON o.id = p.organizador_id`

// Estado de un partido (no se guarda: se calcula):
//   activo   → todavía no empezó y le faltan jugadores
//   completo → no le quedan cupos
//   vencido  → llegó la hora y no se llenó (deja de mostrarse en el listado)
//   jugado   → llegó la hora y estaba completo
export function estadoDe(faltan, fechaHora) {
  const empezo = new Date(fechaHora) <= new Date()
  if (faltan <= 0) return empezo ? 'jugado' : 'completo'
  return empezo ? 'vencido' : 'activo'
}

// Pasa una fila de la base al formato que recibe el frontend.
// El WhatsApp del organizador solo se incluye si corresponde verlo.
export function formatearPartido(fila, { conWhatsapp = false } = {}) {
  const faltan = Math.max(0, Number(fila.cupos) - Number(fila.aceptados))
  const fechaHora = aISO(fila.fecha_hora)
  return {
    id: fila.id,
    cancha: fila.cancha,
    direccion: fila.direccion,
    zona_id: fila.zona_id,
    zona: fila.zona,
    fecha_hora: fechaHora,
    formato: fila.formato,
    categoria_edad: fila.categoria_edad,
    nivel: fila.nivel,
    valor: Number(fila.valor),
    cupos: Number(fila.cupos),
    faltan,
    estado: estadoDe(faltan, fechaHora),
    organizador: {
      id: fila.organizador_id,
      nombre: fila.organizador,
      whatsapp: conWhatsapp ? fila.organizador_whatsapp : null,
    },
  }
}

export async function buscarPartido(id, opciones) {
  const fila = await consultaUna(`${SELECT_PARTIDO} WHERE p.id = $1`, [id])
  return fila ? formatearPartido(fila, opciones) : null
}

// Devuelve por qué un usuario NO se puede postular (o null si puede),
// junto con el código HTTP que corresponde.
export function motivoParaNoPostularse(partido, usuario, miPostulacion) {
  if (partido.organizador.id === usuario.id) return [403, 'No te podés postular a tu propio partido']
  if (miPostulacion) return [409, 'Ya te postulaste a este partido']
  if (partido.estado === 'completo') return [409, 'El partido ya está completo']
  if (partido.estado !== 'activo') return [409, 'El partido ya empezó']
  const [min, max] = CATEGORIAS_EDAD[partido.categoria_edad]
  const edad = edadEn(usuario.fecha_nacimiento, new Date(partido.fecha_hora))
  if (edad < min || edad > max) return [403, `Este partido es para jugadores de ${min} a ${max} años`]
  return null
}

import { Router } from 'express'
import { consulta, consultaUna } from '../db.js'
import { ErrorHttp, manejar } from '../middlewares/errores.js'
import { Validador, idDeRuta } from '../validaciones.js'
import { buscarPartido } from '../partidos.js'

const router = Router()

// Busca la postulación y controla que quien pide sea el organizador del partido.
async function postulacionDelOrganizador(id, usuarioId) {
  const postulacion = await consultaUna(
    'SELECT id, partido_id, estado FROM postulaciones WHERE id = $1',
    [id]
  )
  if (!postulacion) throw new ErrorHttp(404, 'La postulación no existe')
  const partido = await buscarPartido(postulacion.partido_id)
  if (partido.organizador.id !== usuarioId) {
    throw new ErrorHttp(403, 'Solo el organizador del partido puede hacer esto')
  }
  return { postulacion, partido }
}

// PATCH /api/postulaciones/:id   body: { "estado": "aceptada" | "rechazada" }
// Al aceptar se ocupa un cupo. Cuando no quedan, el partido pasa a "completo".
router.patch('/:id', manejar(async (req, res) => {
  const id = idDeRuta(req.params.id)
  const v = new Validador(req.body)
  const estado = v.opcion('estado', ['aceptada', 'rechazada'])
  v.terminar()

  const { postulacion, partido } = await postulacionDelOrganizador(id, req.usuario.id)
  if (postulacion.estado !== 'pendiente') throw new ErrorHttp(409, 'Esta postulación ya fue respondida')
  if (partido.estado === 'vencido' || partido.estado === 'jugado') throw new ErrorHttp(409, 'El partido ya empezó')
  if (estado === 'aceptada' && partido.faltan === 0) throw new ErrorHttp(409, 'El partido ya está completo')

  await consulta('UPDATE postulaciones SET estado = $1 WHERE id = $2', [estado, id])

  // Si con este aceptado se llenó el partido, los que seguían esperando quedan rechazados.
  const actualizado = await buscarPartido(partido.id, { conWhatsapp: true })
  if (actualizado.faltan === 0) {
    await consulta(
      `UPDATE postulaciones SET estado = 'rechazada' WHERE partido_id = $1 AND estado = 'pendiente'`,
      [partido.id]
    )
  }
  res.json({ id, estado, partido: actualizado })
}))

// PATCH /api/postulaciones/:id/asistencia   body: { "asistio": true | false }
// Calificación después del partido: ¿vino o no vino?
router.patch('/:id/asistencia', manejar(async (req, res) => {
  const id = idDeRuta(req.params.id)
  const asistio = req.body?.asistio
  if (typeof asistio !== 'boolean') {
    throw new ErrorHttp(400, 'Hay datos inválidos', { asistio: 'Tiene que ser true o false' })
  }

  const { postulacion, partido } = await postulacionDelOrganizador(id, req.usuario.id)
  if (postulacion.estado !== 'aceptada') throw new ErrorHttp(409, 'Solo se califica a jugadores aceptados')
  if (new Date(partido.fecha_hora) > new Date()) throw new ErrorHttp(409, 'El partido todavía no se jugó')

  await consulta('UPDATE postulaciones SET asistio = $1 WHERE id = $2', [asistio, id])
  res.json({ id, asistio })
}))

export default router

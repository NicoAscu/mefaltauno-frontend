import { consultaUna } from '../db.js'
import { ErrorHttp, manejar } from './errores.js'

// Exige que el pedido traiga un token de sesión válido:
//   Authorization: Bearer <token>
// Si está todo bien, deja el usuario en req.usuario. Si no, responde 401.
export const requiereLogin = manejar(async (req, res, next) => {
  const encabezado = req.get('Authorization') ?? ''
  const token = encabezado.startsWith('Bearer ') ? encabezado.slice(7) : ''
  if (!/^[a-f0-9]{64}$/.test(token)) throw new ErrorHttp(401, 'Tenés que ingresar')

  const usuario = await consultaUna(
    `SELECT u.id, u.nombre, u.fecha_nacimiento
       FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
      WHERE s.token = $1`,
    [token]
  )
  if (!usuario) throw new ErrorHttp(401, 'Tu sesión expiró, volvé a ingresar')

  req.usuario = usuario
  req.token = token
  next()
})

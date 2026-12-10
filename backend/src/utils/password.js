import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'

// Las contraseñas nunca se guardan tal cual: se guarda un "hash".
// Usamos scrypt, que viene incluido en Node (no hace falta instalar nada).
// Formato guardado: "sal:hash" (los dos en hexadecimal).

export function hashearPassword(password) {
  const sal = randomBytes(16).toString('hex')
  const hash = scryptSync(password, sal, 64).toString('hex')
  return `${sal}:${hash}`
}

export function verificarPassword(password, guardado) {
  const [sal, hash] = guardado.split(':')
  const hashIngresado = scryptSync(password, sal, 64)
  return timingSafeEqual(hashIngresado, Buffer.from(hash, 'hex'))
}

// Token al azar para la sesión (64 caracteres).
export function nuevoToken() {
  return randomBytes(32).toString('hex')
}

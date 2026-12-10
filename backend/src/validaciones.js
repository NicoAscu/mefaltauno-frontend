import { ErrorHttp } from './middlewares/errores.js'

export const POSICIONES = ['Arquero', 'Defensor', 'Mediocampista', 'Delantero']
export const NIVELES = ['Principiante', 'Intermedio', 'Avanzado']
export const FORMATOS = ['F5', 'F7', 'F8', 'F11']

// Junta los errores de un formulario y, si hay alguno, responde 400 con todos.
// Uso:
//   const v = new Validador(req.body)
//   const nombre = v.texto('nombre', { min: 2, max: 60 })
//   v.terminar()
export class Validador {
  constructor(datos) {
    this.datos = datos ?? {}
    this.errores = {}
  }

  error(campo, mensaje) {
    if (!this.errores[campo]) this.errores[campo] = mensaje
  }

  // Texto: se limpia (sin espacios de más ni < >) y se controla el largo.
  texto(campo, { min = 1, max = 100, opcional = false } = {}) {
    const valor = this.datos[campo]
    if (valor === undefined || valor === null || valor === '') {
      if (!opcional) this.error(campo, 'Es obligatorio')
      return ''
    }
    if (typeof valor !== 'string') {
      this.error(campo, 'Tiene que ser texto')
      return ''
    }
    const limpio = valor.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim()
    if (limpio.length < min) this.error(campo, `Tiene que tener al menos ${min} caracteres`)
    if (limpio.length > max) this.error(campo, `Puede tener hasta ${max} caracteres`)
    return limpio
  }

  email(campo) {
    const valor = this.texto(campo, { min: 5, max: 120 }).toLowerCase()
    if (valor && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) this.error(campo, 'No es un email válido')
    return valor
  }

  // WhatsApp: solo números (se aceptan espacios y guiones, se guardan solo los dígitos).
  whatsapp(campo) {
    const valor = this.texto(campo, { min: 8, max: 20 })
    const digitos = valor.replace(/[\s-]/g, '')
    if (valor && !/^\d{8,15}$/.test(digitos)) this.error(campo, 'Tiene que tener entre 8 y 15 números')
    return digitos
  }

  // Valor que tiene que estar en una lista cerrada.
  opcion(campo, opciones) {
    const valor = this.datos[campo]
    if (!opciones.includes(valor)) {
      this.error(campo, `Tiene que ser uno de: ${opciones.join(', ')}`)
      return null
    }
    return valor
  }

  entero(campo, { min, max }) {
    if (this.datos[campo] === undefined || this.datos[campo] === null || this.datos[campo] === '') {
      this.error(campo, 'Es obligatorio')
      return null
    }
    const valor = Number(this.datos[campo])
    if (!Number.isInteger(valor)) {
      this.error(campo, 'Tiene que ser un número entero')
      return null
    }
    if (valor < min || valor > max) this.error(campo, `Tiene que estar entre ${min} y ${max}`)
    return valor
  }

  // Fecha 'AAAA-MM-DD' que exista de verdad (no 31/02).
  fecha(campo) {
    const valor = this.datos[campo]
    if (typeof valor !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) {
      this.error(campo, 'Tiene que tener el formato AAAA-MM-DD')
      return null
    }
    const d = new Date(`${valor}T00:00:00Z`)
    if (Number.isNaN(d.getTime()) || d.toISOString().slice(0, 10) !== valor) {
      this.error(campo, 'No es una fecha válida')
      return null
    }
    return valor
  }

  // Hora 'HH:MM' de 00:00 a 23:59.
  hora(campo) {
    const valor = this.datos[campo]
    if (typeof valor !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(valor)) {
      this.error(campo, 'Tiene que tener el formato HH:MM')
      return null
    }
    return valor
  }

  terminar() {
    if (Object.keys(this.errores).length > 0) {
      throw new ErrorHttp(400, 'Hay datos inválidos', this.errores)
    }
  }
}

// Convierte un parámetro de la URL (:id) en número; si no es válido, 404.
export function idDeRuta(valor) {
  const id = Number(valor)
  if (!Number.isInteger(id) || id <= 0) throw new ErrorHttp(404, 'No existe')
  return id
}

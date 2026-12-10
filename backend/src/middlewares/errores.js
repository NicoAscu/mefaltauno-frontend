// Error con código HTTP. Se usa así: throw new ErrorHttp(404, 'El partido no existe')
export class ErrorHttp extends Error {
  constructor(status, mensaje, detalles) {
    super(mensaje)
    this.status = status
    this.detalles = detalles
  }
}

// Envuelve una ruta async para que, si tira un error, llegue al manejador de abajo.
export const manejar = (ruta) => (req, res, next) => {
  Promise.resolve(ruta(req, res, next)).catch(next)
}

// Ruta que no existe → 404.
export function rutaNoEncontrada(req, res) {
  res.status(404).json({ error: 'Esa ruta no existe' })
}

// Manejador central de errores: todas las excepciones terminan acá.
export function manejadorDeErrores(error, req, res, next) {
  // JSON mal escrito en el body del pedido.
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'El cuerpo del pedido no es un JSON válido' })
  }
  if (error instanceof ErrorHttp) {
    return res.status(error.status).json({ error: error.message, detalles: error.detalles })
  }
  // Error inesperado: se registra en la consola y no se le muestran detalles al usuario.
  console.error(error)
  res.status(500).json({ error: 'Error interno del servidor' })
}

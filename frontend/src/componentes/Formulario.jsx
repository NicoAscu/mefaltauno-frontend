// Campos de formulario con etiqueta, ayuda y mensaje de error.

// tipo: 'texto' (input), 'select' (desplegable, las opciones van como children) o 'area' (textarea)
export function Campo({ etiqueta, error, ayuda, tipo = 'texto', children, ...props }) {
  const clase = error ? 'caja caja-error' : 'caja'
  return (
    <label className="campo">
      <span className="etiqueta">{etiqueta}</span>
      {tipo === 'select' && <select className={clase} {...props}>{children}</select>}
      {tipo === 'area' && <textarea className={clase} rows={4} {...props} />}
      {tipo === 'texto' && <input className={clase} {...props} />}
      {error && <span className="error">{error}</span>}
      {!error && ayuda && <span className="ayuda">{ayuda}</span>}
    </label>
  )
}

// Grupo de chips para elegir una opción.
// opciones: ['F5', 'F7'] o [{ valor: '18-23', texto: '18 a 23' }]
export function Opciones({ etiqueta, opciones, valor, alCambiar, error, ayuda }) {
  return (
    <fieldset className="campo sin-borde">
      <legend className="etiqueta">{etiqueta}</legend>
      <div className="chips">
        {opciones.map((o) => {
          const v = typeof o === 'string' ? o : o.valor
          const texto = typeof o === 'string' ? o : o.texto
          return (
            <button
              type="button"
              key={v}
              className={v === valor ? 'chip chip-activo' : 'chip'}
              aria-pressed={v === valor}
              onClick={() => alCambiar(v)}
            >
              {texto}
            </button>
          )
        })}
      </div>
      {error && <span className="error">{error}</span>}
      {!error && ayuda && <span className="ayuda">{ayuda}</span>}
    </fieldset>
  )
}

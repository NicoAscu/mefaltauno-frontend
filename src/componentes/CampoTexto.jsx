// Campo de formulario con su etiqueta y, si hay, el mensaje de error abajo.
export default function CampoTexto({ etiqueta, error, ...propsDelInput }) {
  return (
    <label className="campo">
      {etiqueta}
      <input className={error ? 'input input-error' : 'input'} {...propsDelInput} />
      {error && <span className="error">{error}</span>}
    </label>
  )
}

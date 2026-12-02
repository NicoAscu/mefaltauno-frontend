// Etiqueta de color según el nivel. El color de cada nivel está en estilos.css.
export default function EtiquetaNivel({ nivel }) {
  return <span className={`etiqueta etiqueta-${nivel.toLowerCase()}`}>{nivel}</span>
}

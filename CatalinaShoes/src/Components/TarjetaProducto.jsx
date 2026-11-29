import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  obtenerNombreProducto,
  obtenerPrecioProducto,
  obtenerImagenProducto,
  obtenerAltProducto,
  obtenerNombreCategoria,
} from '../Services/productosService';

export default function TarjetaProducto({
  producto,
  categorias = [],
  t,
  formatearMoneda,
  onAgregar,
}) {
  const [agregado, setAgregado] = useState(false);

  useEffect(() => {
    if (!agregado) return;
    const id = setTimeout(() => setAgregado(false), 1400);
    return () => clearTimeout(id);
  }, [agregado]);

  const nombreVisible = obtenerNombreProducto(producto);
  const altVisible = obtenerAltProducto(producto);
  const categoriaVisible = obtenerNombreCategoria(producto, categorias);
  const precio = obtenerPrecioProducto(producto);
  const imagen = obtenerImagenProducto(producto);
  const sinStock = Number(producto.stock) <= 0;

  const manejarClic = () => {
    if (sinStock) return;
    onAgregar(producto);
    setAgregado(true);
  };

  return (
    <article className="tarjeta-producto">
      <Link to={`/producto/${producto.id}`} className="enlace-imagen-producto">
        <img
          src={imagen}
          alt={altVisible}
          loading="lazy"
          decoding="async"
          width="640"
          height="480"
        />
      </Link>

      <div className="cuerpo-tarjeta-producto">
        <div className="meta-tarjeta-producto">
          <span className="etiqueta-categoria">{categoriaVisible}</span>
          {producto.brand && <span className="marca-producto">{producto.brand}</span>}
        </div>

        <h3>
          <Link to={`/producto/${producto.id}`} className="enlace-titulo-producto">
            {nombreVisible}
          </Link>
        </h3>

        <p className="precio-producto">{formatearMoneda(precio)}</p>

        {typeof producto.stock === 'number' && (
          <p className={`stock-producto ${sinStock ? 'agotado' : ''}`}>
            {sinStock ? t.ui37 : t.stockPares.replace('{cantidad}', producto.stock)}
          </p>
        )}

        <div className="acciones-tarjeta-producto">
          <button
            type="button"
            className={`boton boton-principal boton-agregar ${agregado ? 'esta-agregado' : ''}`}
            disabled={sinStock}
            aria-label={
              agregado
                ? (t.productoAgregado || '').replace('{producto}', nombreVisible)
                : `${t.agregarAlCarrito}: ${nombreVisible}`
            }
            onClick={manejarClic}
          >
            {sinStock ? t.ui36 : agregado ? t.botonAgregado : t.agregarAlCarrito}
          </button>

          <Link to={`/producto/${producto.id}`} className="boton boton-contorno boton-detalle">
            {t.ui35}
          </Link>
        </div>
      </div>
    </article>
  );
}

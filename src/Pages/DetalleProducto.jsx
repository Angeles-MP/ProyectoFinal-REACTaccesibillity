import { useState, useEffect } from 'react';
import { Link, useParams, useOutletContext } from 'react-router-dom';
import {
  obtenerProductoPorId,
  obtenerNombreProducto,
  obtenerPrecioProducto,
  obtenerImagenProducto,
  obtenerAltProducto,
  obtenerNombreCategoria,
} from '../Services/productosService';
import MensajeEstado from '../Components/MensajeEstado';

export default function DetalleProducto() {
  const { id } = useParams();
  const { t, categorias, agregarAlCarrito, formatearMoneda } = useOutletContext();

  const [producto, setProducto] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [tallaSeleccionada, setTallaSeleccionada] = useState(null);
  const [agregado, setAgregado] = useState(false);
  const [reintento, setReintento] = useState(0);

  useEffect(() => {
    let cancelado = false;
    obtenerProductoPorId(id)
      .then((data) => {
        if (cancelado) return;
        setProducto(data);
        setError('');
        if (Array.isArray(data.sizes) && data.sizes.length > 0) {
          setTallaSeleccionada(data.sizes[0]);
        }
      })
      .catch((err) => {
        if (cancelado) return;
        setError(err.message || 'No se pudo cargar el detalle del zapato.');
        setProducto(null);
      })
      .finally(() => {
        if (!cancelado) setCargando(false);
      });

    return () => {
      cancelado = true;
    };
  }, [id, reintento]);

  const reintentarCarga = () => {
    setCargando(true);
    setError('');
    setReintento((n) => n + 1);
  };

  useEffect(() => {
    if (!agregado) return;
    const timer = setTimeout(() => setAgregado(false), 1500);
    return () => clearTimeout(timer);
  }, [agregado]);

  const nombreVisible = obtenerNombreProducto(producto);
  const altVisible = obtenerAltProducto(producto);
  const categoriaVisible = obtenerNombreCategoria(producto, categorias);
  const precio = obtenerPrecioProducto(producto);
  const imagen = obtenerImagenProducto(producto);
  const sinStock = producto && Number(producto.stock) <= 0;

  return (
    <main id="contenido-principal" className="contenido-pagina" data-pagina="detalle-producto">
      <section className="intro-pagina">
        <p className="sobretitulo">CATALINA SHOES</p>
        <h1>{producto ? nombreVisible : 'Detalle del producto'}</h1>
        <p>Consulta especificaciones, marca, disponibilidad, tallas y categoría del calzado.</p>
      </section>

      <section className="seccion-contenido seccion-detalle">
        <div className="migas-detalle">
          <Link to="/catalogo" className="enlace-texto">
            &larr; Volver al catálogo
          </Link>
        </div>

        <MensajeEstado
          cargando={cargando}
          error={error}
          mensajeCarga="Cargando detalle del zapato desde shoe-store-api..."
          onReintentar={reintentarCarga}
        />

        {!cargando && !error && producto && (
          <article className="tarjeta-detalle">
            <div className="detalle-imagen">
              <img
                src={imagen}
                alt={altVisible}
                width="640"
                height="480"
                decoding="async"
              />
            </div>

            <div className="detalle-info">
              <div className="meta-tarjeta-producto">
                <span className="etiqueta-categoria">{categoriaVisible}</span>
                {producto.destacado && <span className="etiqueta-destacado">Destacado</span>}
              </div>

              <h2>{nombreVisible}</h2>
              {producto.brand && (
                <p className="detalle-marca">
                  Marca: <strong>{producto.brand}</strong>
                </p>
              )}

              <p className="detalle-precio">{formatearMoneda(precio)}</p>

              <p className="detalle-descripcion">
                {producto.description || 'Calzado diseñado para combinar comodidad, durabilidad y estilo.'}
              </p>

              <dl className="especificaciones-detalle">
                <div>
                  <dt>Colores</dt>
                  <dd>
                    {Array.isArray(producto.colors) && producto.colors.length > 0
                      ? producto.colors.join(', ')
                      : 'No especificado'}
                  </dd>
                </div>
                <div>
                  <dt>Género</dt>
                  <dd>{producto.gender || 'Unisex'}</dd>
                </div>
                <div>
                  <dt>Disponibilidad</dt>
                  <dd>{sinStock ? 'Agotado' : `${producto.stock ?? 0} pares`}</dd>
                </div>
              </dl>

              {Array.isArray(producto.sizes) && producto.sizes.length > 0 && (
                <div className="selector-tallas">
                  <span className="titulo-tallas">Tallas disponibles:</span>
                  <div className="lista-tallas" role="group" aria-label="Seleccionar talla">
                    {producto.sizes.map((talla) => (
                      <button
                        key={talla}
                        type="button"
                        className={`chip-talla ${tallaSeleccionada === talla ? 'activa' : ''}`}
                        aria-pressed={tallaSeleccionada === talla}
                        onClick={() => setTallaSeleccionada(talla)}
                      >
                        {talla}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="acciones-detalle">
                <button
                  type="button"
                  className={`boton boton-principal ${agregado ? 'esta-agregado' : ''}`}
                  disabled={sinStock}
                  onClick={() => {
                    agregarAlCarrito(producto);
                    setAgregado(true);
                  }}
                >
                  {sinStock ? 'Sin stock' : agregado ? t.botonAgregado : t.agregarAlCarrito}
                </button>

                <Link to={`/gestion?editar=${producto.id}`} className="boton boton-contorno">
                  Editar en gestión
                </Link>
              </div>
            </div>
          </article>
        )}
      </section>
    </main>
  );
}

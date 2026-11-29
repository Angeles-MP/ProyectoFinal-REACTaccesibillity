import { useState, useMemo } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import TarjetaProducto from '../Components/TarjetaProducto';
import BuscadorFiltros from '../Components/BuscadorFiltros';
import MensajeEstado from '../Components/MensajeEstado';
import { obtenerNombreProducto, obtenerPrecioProducto } from '../Services/productosService';

export default function Catalogo() {
  const {
    t,
    productos,
    categorias,
    cargandoApi,
    errorApi,
    recargarDatos,
    agregarAlCarrito,
    formatearMoneda,
  } = useOutletContext();

  const [searchParams, setSearchParams] = useSearchParams();
  const [busqueda, setBusqueda] = useState('');
  const categoriaSeleccionada = searchParams.get('categoria') || '';
  const [orden, setOrden] = useState('defecto');
  const [aviso, setAviso] = useState('');

  const productosFiltrados = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    const filtrados = productos.filter((prod) => {
      const nombre = obtenerNombreProducto(prod).toLowerCase();
      const marca = (prod.brand || '').toLowerCase();
      const categoriaProd = String(prod.category || '').toLowerCase();
      const coincideBusqueda = !termino || nombre.includes(termino) || marca.includes(termino);
      const coincideCategoria =
        !categoriaSeleccionada || categoriaProd === String(categoriaSeleccionada).toLowerCase();
      return coincideBusqueda && coincideCategoria;
    });

    if (orden === 'precio-asc') {
      return [...filtrados].sort((a, b) => obtenerPrecioProducto(a) - obtenerPrecioProducto(b));
    }
    if (orden === 'precio-desc') {
      return [...filtrados].sort((a, b) => obtenerPrecioProducto(b) - obtenerPrecioProducto(a));
    }
    if (orden === 'nombre-asc') {
      return [...filtrados].sort((a, b) =>
        obtenerNombreProducto(a).localeCompare(obtenerNombreProducto(b))
      );
    }
    return filtrados;
  }, [productos, busqueda, categoriaSeleccionada, orden]);

  const manejarAgregar = (producto) => {
    agregarAlCarrito(producto);
    const nombre = obtenerNombreProducto(producto);
    setAviso((t.productoAgregado || '').replace('{producto}', nombre));
  };

  const manejarCambioCategoria = (nuevaCategoria) => {
    if (nuevaCategoria) {
      setSearchParams({ categoria: nuevaCategoria });
    } else {
      setSearchParams({});
    }
  };

  return (
    <main id="contenido-principal" className="contenido-pagina" data-pagina="catalogo">
      <section className="intro-pagina">
        <p className="sobretitulo">CATALINA SHOES</p>
        <h1>{t.tituloCatalogo}</h1>
        <p>{t.introCatalogo}</p>
      </section>

      <section className="seccion-contenido seccion-catalogo" aria-label={t.etiquetaCatalogo}>
        <div className="cabecera-catalogo-acciones">
          <BuscadorFiltros
            busqueda={busqueda}
            onBusquedaChange={setBusqueda}
            categoriaSeleccionada={categoriaSeleccionada}
            onCategoriaChange={manejarCambioCategoria}
            categorias={categorias}
            orden={orden}
            onOrdenChange={setOrden}
            onLimpiar={() => {
              setBusqueda('');
              manejarCambioCategoria('');
              setOrden('defecto');
            }}
            totalResultados={productosFiltrados.length}
          />
          <div className="enlace-gestion-rapida">
            <Link to="/gestion" className="boton boton-contorno">
              Administrar calzado
            </Link>
          </div>
        </div>

        <MensajeEstado
          cargando={cargandoApi}
          error={errorApi}
          mensajeCarga="Cargando catálogo desde shoe-store-api..."
          onReintentar={recargarDatos}
        />

        {!cargandoApi && !errorApi && productosFiltrados.length === 0 ? (
          <div className="carrito-vacio">
            <p>No encontramos zapatos que coincidan con tu búsqueda o categoría.</p>
          </div>
        ) : (
          <div className="cuadricula-productos">
            {productosFiltrados.map((prod) => (
              <TarjetaProducto
                key={prod.id}
                producto={prod}
                categorias={categorias}
                t={t}
                formatearMoneda={formatearMoneda}
                onAgregar={manejarAgregar}
              />
            ))}
          </div>
        )}

        <p className="solo-lector" id="estado-catalogo" role="status" aria-live="polite">
          {aviso}
        </p>
      </section>
    </main>
  );
}

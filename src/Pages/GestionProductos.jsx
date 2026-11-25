import { useState, useMemo } from 'react';
import { Link, useOutletContext, useSearchParams } from 'react-router-dom';
import {
  crearProducto,
  actualizarProducto,
  eliminarProducto,
  obtenerNombreProducto,
  obtenerPrecioProducto,
  obtenerImagenProducto,
  obtenerNombreCategoria,
} from '../Services/productosService';
import IndicadoresResumen from '../Components/IndicadoresResumen';
import BuscadorFiltros from '../Components/BuscadorFiltros';
import FormularioProducto from '../Components/FormularioProducto';
import ModalConfirmacion from '../Components/ModalConfirmacion';
import MensajeEstado from '../Components/MensajeEstado';

export default function GestionProductos() {
  const {
    productos,
    categorias,
    cargandoApi,
    errorApi,
    recargarDatos,
    formatearMoneda,
  } = useOutletContext();

  const [searchParams, setSearchParams] = useSearchParams();
  const [busqueda, setBusqueda] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('');
  const [orden, setOrden] = useState('defecto');
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [productoEliminar, setProductoEliminar] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [errorAccion, setErrorAccion] = useState('');
  const [mensajeExito, setMensajeExito] = useState('');

  const idEditarQuery = searchParams.get('editar');
  const productoEditar =
    productoSeleccionado ||
    (idEditarQuery
      ? productos.find((p) => String(p.id) === String(idEditarQuery)) || null
      : null);

  const productosFiltrados = useMemo(() => {
    const term = busqueda.trim().toLowerCase();
    const lista = productos.filter((p) => {
      const nombre = obtenerNombreProducto(p).toLowerCase();
      const marca = (p.brand || '').toLowerCase();
      const cat = String(p.category || '').toLowerCase();
      const coincideTexto = !term || nombre.includes(term) || marca.includes(term);
      const coincideCat = !categoriaFiltro || cat === String(categoriaFiltro).toLowerCase();
      return coincideTexto && coincideCat;
    });

    if (orden === 'precio-asc') {
      return [...lista].sort((a, b) => obtenerPrecioProducto(a) - obtenerPrecioProducto(b));
    }
    if (orden === 'precio-desc') {
      return [...lista].sort((a, b) => obtenerPrecioProducto(b) - obtenerPrecioProducto(a));
    }
    if (orden === 'nombre-asc') {
      return [...lista].sort((a, b) =>
        obtenerNombreProducto(a).localeCompare(obtenerNombreProducto(b))
      );
    }
    return lista;
  }, [productos, busqueda, categoriaFiltro, orden]);

  const manejarGuardar = async (payload) => {
    setGuardando(true);
    setErrorAccion('');
    setMensajeExito('');
    try {
      if (productoEditar) {
        await actualizarProducto(productoEditar.id, payload);
        setMensajeExito(`Zapato "${payload.name}" actualizado correctamente.`);
        setProductoSeleccionado(null);
        if (searchParams.has('editar')) {
          setSearchParams({});
        }
      } else {
        await crearProducto(payload);
        setMensajeExito(`Zapato "${payload.name}" registrado correctamente en la API.`);
      }
      await recargarDatos();
      return true;
    } catch (err) {
      setErrorAccion(err.message || 'No se pudo guardar el producto.');
      return false;
    } finally {
      setGuardando(false);
    }
  };

  const confirmarEliminacion = async () => {
    if (!productoEliminar) return;
    setEliminando(true);
    setErrorAccion('');
    setMensajeExito('');
    try {
      await eliminarProducto(productoEliminar.id);
      const nombre = obtenerNombreProducto(productoEliminar);
      if (productoEditar && String(productoEditar.id) === String(productoEliminar.id)) {
        setProductoSeleccionado(null);
        if (searchParams.has('editar')) setSearchParams({});
      }
      setProductoEliminar(null);
      setMensajeExito(`Zapato "${nombre}" eliminado correctamente.`);
      await recargarDatos();
    } catch (err) {
      setErrorAccion(err.message || 'No se pudo eliminar el producto.');
    } finally {
      setEliminando(false);
    }
  };

  return (
    <main id="contenido-principal" className="contenido-pagina" data-pagina="gestion">
      <section className="intro-pagina">
        <p className="sobretitulo">GESTIÓN COMERCIAL</p>
        <h1>Administración de Calzado</h1>
        <p>Registra, consulta, actualiza y elimina zapatos conectados en tiempo real a shoe-store-api.</p>
      </section>

      <section className="seccion-contenido seccion-gestion">
        <IndicadoresResumen
          productos={productos}
          categorias={categorias}
          formatearMoneda={formatearMoneda}
        />

        <MensajeEstado
          cargando={cargandoApi}
          error={errorAccion || errorApi}
          exito={mensajeExito}
          mensajeCarga="Sincronizando catálogo de zapatos y categorías..."
          onReintentar={recargarDatos}
          onCerrarExito={() => setMensajeExito('')}
        />

        <div className="layout-gestion">
          <div className="panel-gestion-formulario">
            <FormularioProducto
              key={productoEditar?.id || 'nuevo-producto'}
              productoEditar={productoEditar}
              categorias={categorias}
              guardando={guardando}
              onGuardar={manejarGuardar}
              onCancelarEdicion={() => {
                setProductoSeleccionado(null);
                if (searchParams.has('editar')) setSearchParams({});
              }}
            />
          </div>

          <div className="panel-gestion-tabla">
            <div className="cabecera-tabla-gestion">
              <h2>Listado de productos ({productosFiltrados.length})</h2>
              <Link to="/categorias" className="boton boton-contorno boton-pequeno">
                Gestionar categorías
              </Link>
            </div>

            <BuscadorFiltros
              busqueda={busqueda}
              onBusquedaChange={setBusqueda}
              categoriaSeleccionada={categoriaFiltro}
              onCategoriaChange={setCategoriaFiltro}
              categorias={categorias}
              orden={orden}
              onOrdenChange={setOrden}
              onLimpiar={() => {
                setBusqueda('');
                setCategoriaFiltro('');
                setOrden('defecto');
              }}
              totalResultados={productosFiltrados.length}
            />

            {productosFiltrados.length === 0 ? (
              <p className="estado-vacio-gestion">
                No se encontraron zapatos que coincidan con los criterios de búsqueda.
              </p>
            ) : (
              <div className="contenedor-tabla-responsive">
                <table className="tabla-gestion">
                  <thead>
                    <tr>
                      <th scope="col">Modelo</th>
                      <th scope="col">Categoría</th>
                      <th scope="col">Precio</th>
                      <th scope="col">Stock</th>
                      <th scope="col">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {productosFiltrados.map((prod) => {
                      const nombreVisible = obtenerNombreProducto(prod);
                      const catVisible = obtenerNombreCategoria(prod, categorias);
                      return (
                        <tr key={prod.id}>
                          <td>
                            <div className="celda-producto-gestion">
                              <img
                                src={obtenerImagenProducto(prod)}
                                alt={prod.alt || nombreVisible}
                                width="56"
                                height="56"
                                loading="lazy"
                                decoding="async"
                              />
                              <div>
                                <strong>{nombreVisible}</strong>
                                <span className="subtexto-tabla">{prod.brand || 'Catalina Shoes'}</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <span className="etiqueta-categoria">{catVisible}</span>
                          </td>
                          <td>{formatearMoneda(obtenerPrecioProducto(prod))}</td>
                          <td>{typeof prod.stock === 'number' ? `${prod.stock} u.` : '—'}</td>
                          <td>
                            <div className="acciones-fila-gestion">
                              <Link
                                to={`/producto/${prod.id}`}
                                className="boton boton-discreto boton-pequeno"
                              >
                                Ver
                              </Link>
                              <button
                                type="button"
                                className="boton boton-contorno boton-pequeno"
                                onClick={() => {
                                  setProductoSeleccionado(prod);
                                  window.scrollTo({ top: 180, behavior: 'smooth' });
                                }}
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                className="boton boton-peligro boton-pequeno"
                                onClick={() => setProductoEliminar(prod)}
                              >
                                Eliminar
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </section>

      <ModalConfirmacion
        abierto={Boolean(productoEliminar)}
        titulo="Confirmar eliminación"
        mensaje={`¿Estás seguro de eliminar el zapato "${obtenerNombreProducto(productoEliminar)}"? Esta acción no se puede deshacer.`}
        cargando={eliminando}
        onConfirmar={confirmarEliminacion}
        onCancelar={() => setProductoEliminar(null)}
      />
    </main>
  );
}

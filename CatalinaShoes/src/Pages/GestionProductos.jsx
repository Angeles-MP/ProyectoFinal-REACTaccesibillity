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
    t,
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
        setMensajeExito(t.zapatoupdated.replace('{nombre}', payload.name));
        setProductoSeleccionado(null);
        if (searchParams.has('editar')) {
          setSearchParams({});
        }
      } else {
        await crearProducto(payload);
        setMensajeExito(t.zapatoregistered.replace('{nombre}', payload.name));
      }
      await recargarDatos();
      return true;
    } catch (err) {
      setErrorAccion(err.message || t.ui126);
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
      setMensajeExito(t.zapatodeleted.replace('{nombre}', nombre));
      await recargarDatos();
    } catch (err) {
      setErrorAccion(err.message || t.ui127);
    } finally {
      setEliminando(false);
    }
  };

  return (
    <main id="contenido-principal" className="contenido-pagina" data-pagina="gestion">
      <section className="intro-pagina">
        <p className="sobretitulo">{t.ui3}</p>
        <h1>{t.ui4}</h1>
        <p>{t.ui100}</p>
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
          mensajeCarga={t.ui110}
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
              <h2>{t.ui129} ({productosFiltrados.length})</h2>
              <Link to="/categorias" className="boton boton-contorno boton-pequeno">
                {t.ui101}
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
                {t.ui102}
              </p>
            ) : (
              <div className="contenedor-tabla-responsive">
                <table className="tabla-gestion">
                  <thead>
                    <tr>
                      <th scope="col">{t.ui20}</th>
                      <th scope="col">{t.ui21}</th>
                      <th scope="col">{t.ui22}</th>
                      <th scope="col">Stock</th>
                      <th scope="col">{t.ui23}</th>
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
                                {t.ui88}
                              </Link>
                              <button
                                type="button"
                                className="boton boton-contorno boton-pequeno"
                                onClick={() => {
                                  setProductoSeleccionado(prod);
                                  window.scrollTo({ top: 180, behavior: 'smooth' });
                                }}
                              >
                                {t.ui87}
                              </button>
                              <button
                                type="button"
                                className="boton boton-peligro boton-pequeno"
                                onClick={() => setProductoEliminar(prod)}
                              >
                                {t.ui77}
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
        titulo={t.ui92}
        mensaje={t.confirmarZapato.replace('{nombre}', obtenerNombreProducto(productoEliminar))}
        cargando={eliminando}
        onConfirmar={confirmarEliminacion}
        onCancelar={() => setProductoEliminar(null)}
      />
    </main>
  );
}

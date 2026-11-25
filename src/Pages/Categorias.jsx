import { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  crearCategoria,
  actualizarCategoria,
  eliminarCategoria,
} from '../Services/categoriasService';
import FormularioCategoria from '../Components/FormularioCategoria';
import ModalConfirmacion from '../Components/ModalConfirmacion';
import MensajeEstado from '../Components/MensajeEstado';
import { obtenerNombreCategoria } from '../Services/productosService';

export default function Categorias() {
  const {
    productos,
    categorias,
    cargandoApi,
    errorApi,
    recargarDatos,
  } = useOutletContext();

  const [categoriaEditar, setCategoriaEditar] = useState(null);
  const [categoriaEliminar, setCategoriaEliminar] = useState(null);
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [errorAccion, setErrorAccion] = useState('');
  const [mensajeExito, setMensajeExito] = useState('');

  const contarProductosPorCategoria = (catId) =>
    productos.filter(
      (p) => String(p.category || '').toLowerCase() === String(catId).toLowerCase()
    ).length;

  const manejarGuardar = async (payload) => {
    setGuardando(true);
    setErrorAccion('');
    setMensajeExito('');
    try {
      if (categoriaEditar) {
        await actualizarCategoria(categoriaEditar.id, payload);
        setMensajeExito(`Categoría "${payload.name}" actualizada correctamente.`);
        setCategoriaEditar(null);
      } else {
        await crearCategoria(payload);
        setMensajeExito(`Categoría "${payload.name}" registrada correctamente.`);
      }
      await recargarDatos();
      return true;
    } catch (err) {
      setErrorAccion(err.message || 'No se pudo guardar la categoría.');
      return false;
    } finally {
      setGuardando(false);
    }
  };

  const solicitarEliminar = (cat) => {
    const cantidad = contarProductosPorCategoria(cat.id);
    if (cantidad > 0) {
      setErrorAccion(
        `No puedes eliminar "${obtenerNombreCategoria(cat, categorias)}" porque tiene ${cantidad} zapato(s) asociado(s). Reasigna o elimina esos productos primero.`
      );
      setMensajeExito('');
      return;
    }
    setErrorAccion('');
    setCategoriaEliminar(cat);
  };

  const confirmarEliminacion = async () => {
    if (!categoriaEliminar) return;
    setEliminando(true);
    setErrorAccion('');
    setMensajeExito('');
    try {
      await eliminarCategoria(categoriaEliminar.id);
      const nombre = obtenerNombreCategoria(categoriaEliminar, categorias);
      if (categoriaEditar && String(categoriaEditar.id) === String(categoriaEliminar.id)) {
        setCategoriaEditar(null);
      }
      setCategoriaEliminar(null);
      setMensajeExito(`Categoría "${nombre}" eliminada correctamente.`);
      await recargarDatos();
    } catch (err) {
      setErrorAccion(err.message || 'No se pudo eliminar la categoría.');
    } finally {
      setEliminando(false);
    }
  };

  return (
    <main id="contenido-principal" className="contenido-pagina" data-pagina="categorias">
      <section className="intro-pagina">
        <p className="sobretitulo">GESTIÓN DE CATEGORÍAS</p>
        <h1>Categorías de Calzado</h1>
        <p>Administra las líneas y estilos de zapatos disponibles para el catálogo y los formularios.</p>
      </section>

      <section className="seccion-contenido seccion-gestion">
        <MensajeEstado
          cargando={cargandoApi}
          error={errorAccion || errorApi}
          exito={mensajeExito}
          mensajeCarga="Cargando categorías desde shoe-store-api..."
          onReintentar={recargarDatos}
          onCerrarExito={() => setMensajeExito('')}
        />

        <div className="layout-gestion">
          <div className="panel-gestion-formulario">
            <FormularioCategoria
              key={categoriaEditar?.id || 'nueva-categoria'}
              categoriaEditar={categoriaEditar}
              categoriasExistentes={categorias}
              guardando={guardando}
              onGuardar={manejarGuardar}
              onCancelarEdicion={() => setCategoriaEditar(null)}
            />
          </div>

          <div className="panel-gestion-tabla">
            <div className="cabecera-tabla-gestion">
              <h2>Categorías registradas ({categorias.length})</h2>
              <Link to="/gestion" className="boton boton-contorno boton-pequeno">
                Ir a Gestión de Zapatos
              </Link>
            </div>

            {categorias.length === 0 ? (
              <p className="estado-vacio-gestion">No hay categorías registradas todavía.</p>
            ) : (
              <div className="cuadricula-categorias">
                {categorias.map((cat) => {
                  const totalProductos = contarProductosPorCategoria(cat.id);
                  const nombreVisible = obtenerNombreCategoria(cat, categorias);
                  return (
                    <article key={cat.id} className="tarjeta-categoria">
                      <div className="cabecera-tarjeta-categoria">
                        <h3>{nombreVisible}</h3>
                        <span className="badge-cantidad-categoria">
                          {totalProductos} {totalProductos === 1 ? 'zapato' : 'zapatos'}
                        </span>
                      </div>
                      <p>{cat.description || 'Sin descripción registrada.'}</p>
                      <div className="acciones-fila-gestion">
                        <Link
                          to={`/catalogo?categoria=${encodeURIComponent(cat.id)}`}
                          className="boton boton-discreto boton-pequeno"
                        >
                          Ver calzado
                        </Link>
                        <button
                          type="button"
                          className="boton boton-contorno boton-pequeno"
                          onClick={() => setCategoriaEditar(cat)}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="boton boton-peligro boton-pequeno"
                          onClick={() => solicitarEliminar(cat)}
                        >
                          Eliminar
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>

      <ModalConfirmacion
        abierto={Boolean(categoriaEliminar)}
        titulo="Confirmar eliminación de categoría"
        mensaje={`¿Deseas eliminar la categoría "${obtenerNombreCategoria(categoriaEliminar, categorias)}"?`}
        cargando={eliminando}
        onConfirmar={confirmarEliminacion}
        onCancelar={() => setCategoriaEliminar(null)}
      />
    </main>
  );
}

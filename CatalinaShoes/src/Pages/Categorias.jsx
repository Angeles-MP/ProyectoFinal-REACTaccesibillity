const descripcionesOriginales = {"sneakers": "Zapatillas urbanas y modelos icónicos de estilo lifestyle.", "running": "Calzado deportivo con amortiguación avanzada para entrenamiento y carrera.", "casual": "Diseños clásicos, cómodos y versátiles para el uso diario.", "boots": "Botas resistentes de cuero y gamuza para todo tipo de terreno."};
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
    t,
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
        setMensajeExito(t.categoriaupdated.replace('{nombre}', payload.name));
        setCategoriaEditar(null);
      } else {
        await crearCategoria(payload);
        setMensajeExito(t.categoriaregistered.replace('{nombre}', payload.name));
      }
      await recargarDatos();
      return true;
    } catch (err) {
      setErrorAccion(err.message || t.ui123);
      return false;
    } finally {
      setGuardando(false);
    }
  };

  const solicitarEliminar = (cat) => {
    const cantidad = contarProductosPorCategoria(cat.id);
    if (cantidad > 0) {
      setErrorAccion(
        t.categoriaEnUso.replace('{nombre}', obtenerNombreCategoria(cat, categorias)).replace('{cantidad}', cantidad)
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
      setMensajeExito(t.categoriadeleted.replace('{nombre}', nombre));
      await recargarDatos();
    } catch (err) {
      setErrorAccion(err.message || t.ui124);
    } finally {
      setEliminando(false);
    }
  };

  return (
    <main id="contenido-principal" className="contenido-pagina" data-pagina="categorias">
      <section className="intro-pagina">
        <p className="sobretitulo">{t.ui5}</p>
        <h1>{t.ui6}</h1>
        <p>{t.ui82}</p>
      </section>

      <section className="seccion-contenido seccion-gestion">
        <MensajeEstado
          cargando={cargandoApi}
          error={errorAccion || errorApi}
          exito={mensajeExito}
          mensajeCarga={t.ui108}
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
              <h2>{t.ui130} ({categorias.length})</h2>
              <Link to="/gestion" className="boton boton-contorno boton-pequeno">
                {t.ui84}
              </Link>
            </div>

            {categorias.length === 0 ? (
              <p className="estado-vacio-gestion">{t.ui83}</p>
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
                          {totalProductos} {totalProductos === 1 ? t.ui89 : t.ui90}
                        </span>
                      </div>
                      <p>{(cat.description === descripcionesOriginales[cat.id] ? t['descripcionCategoria_' + cat.id] : cat.description) || t.ui85}</p>
                      <div className="acciones-fila-gestion">
                        <Link
                          to={`/catalogo?categoria=${encodeURIComponent(cat.id)}`}
                          className="boton boton-discreto boton-pequeno"
                        >
                          {t.ui86}
                        </Link>
                        <button
                          type="button"
                          className="boton boton-contorno boton-pequeno"
                          onClick={() => setCategoriaEditar(cat)}
                        >
                          {t.ui87}
                        </button>
                        <button
                          type="button"
                          className="boton boton-peligro boton-pequeno"
                          onClick={() => solicitarEliminar(cat)}
                        >
                          {t.ui77}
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
        titulo={t.ui91}
        mensaje={t.confirmarCategoria.replace('{nombre}', obtenerNombreCategoria(categoriaEliminar, categorias))}
        cargando={eliminando}
        onConfirmar={confirmarEliminacion}
        onCancelar={() => setCategoriaEliminar(null)}
      />
    </main>
  );
}

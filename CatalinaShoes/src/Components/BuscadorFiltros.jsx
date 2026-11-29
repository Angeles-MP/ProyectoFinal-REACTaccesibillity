import { useOutletContext } from 'react-router-dom';
import { obtenerNombreCategoria } from '../Services/productosService';

export default function BuscadorFiltros({
  busqueda,
  onBusquedaChange,
  categoriaSeleccionada,
  onCategoriaChange,
  categorias = [],
  orden,
  onOrdenChange,
  onLimpiar,
  totalResultados,
}) {
  const { t } = useOutletContext();
  const hayFiltros = Boolean(busqueda.trim() || categoriaSeleccionada || (orden && orden !== 'defecto'));

  return (
    <div className="barra-filtros" role="search" aria-label={t.ui7}>
      <div className="campo-filtro campo-busqueda">
        <label htmlFor="filtro-busqueda">{t.ui8}</label>
        <input
          id="filtro-busqueda"
          type="search"
          placeholder={t.ui9}
          value={busqueda}
          onChange={(e) => onBusquedaChange(e.target.value)}
        />
      </div>

      <div className="campo-filtro">
        <label htmlFor="filtro-categoria">{t.ui10}</label>
        <select
          id="filtro-categoria"
          value={categoriaSeleccionada}
          onChange={(e) => onCategoriaChange(e.target.value)}
        >
          <option value="">{t.ui11}</option>
          {categorias.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {obtenerNombreCategoria(cat, categorias)}
            </option>
          ))}
        </select>
      </div>

      {onOrdenChange && (
        <div className="campo-filtro">
          <label htmlFor="filtro-orden">{t.ui12}</label>
          <select
            id="filtro-orden"
            value={orden}
            onChange={(e) => onOrdenChange(e.target.value)}
          >
            <option value="defecto">{t.ui13}</option>
            <option value="precio-asc">{t.ui14}</option>
            <option value="precio-desc">{t.ui15}</option>
            <option value="nombre-asc">{t.ui16}</option>
          </select>
        </div>
      )}

      <div className="resumen-filtros">
        <span className="contador-resultados">
          {totalResultados} {totalResultados === 1 ? t.ui18 : t.ui19}
        </span>
        {hayFiltros && (
          <button type="button" className="boton boton-discreto boton-pequeno" onClick={onLimpiar}>
            {t.ui17}
          </button>
        )}
      </div>
    </div>
  );
}

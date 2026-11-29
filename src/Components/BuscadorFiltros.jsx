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
  const hayFiltros = Boolean(busqueda.trim() || categoriaSeleccionada || (orden && orden !== 'defecto'));

  return (
    <div className="barra-filtros" role="search" aria-label="Buscar y filtrar calzado">
      <div className="campo-filtro campo-busqueda">
        <label htmlFor="filtro-busqueda">Buscar zapato por nombre o marca</label>
        <input
          id="filtro-busqueda"
          type="search"
          placeholder="Ej. Air Max 90, Nike, Adidas..."
          value={busqueda}
          onChange={(e) => onBusquedaChange(e.target.value)}
        />
      </div>

      <div className="campo-filtro">
        <label htmlFor="filtro-categoria">Filtrar por categoría</label>
        <select
          id="filtro-categoria"
          value={categoriaSeleccionada}
          onChange={(e) => onCategoriaChange(e.target.value)}
        >
          <option value="">Todas las categorías</option>
          {categorias.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {obtenerNombreCategoria(cat, categorias)}
            </option>
          ))}
        </select>
      </div>

      {onOrdenChange && (
        <div className="campo-filtro">
          <label htmlFor="filtro-orden">Ordenar por</label>
          <select
            id="filtro-orden"
            value={orden}
            onChange={(e) => onOrdenChange(e.target.value)}
          >
            <option value="defecto">Orden predeterminado</option>
            <option value="precio-asc">Menor precio</option>
            <option value="precio-desc">Mayor precio</option>
            <option value="nombre-asc">Nombre (A-Z)</option>
          </select>
        </div>
      )}

      <div className="resumen-filtros">
        <span className="contador-resultados">
          {totalResultados} {totalResultados === 1 ? 'resultado' : 'resultados'}
        </span>
        {hayFiltros && (
          <button type="button" className="boton boton-discreto boton-pequeno" onClick={onLimpiar}>
            Limpiar filtros
          </button>
        )}
      </div>
    </div>
  );
}

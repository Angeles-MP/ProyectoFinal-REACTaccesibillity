import { obtenerPrecioProducto } from '../Services/productosService';

export default function IndicadoresResumen({
  productos = [],
  categorias = [],
  formatearMoneda,
  compacto = false,
}) {
  const totalProductos = productos.length;
  const totalCategorias = categorias.length;
  const stockTotal = productos.reduce((acc, p) => acc + (Number(p.stock) || 0), 0);
  const valorInventario = productos.reduce(
    (acc, p) => acc + obtenerPrecioProducto(p) * (Number(p.stock) || 0),
    0
  );
  const marcasUnicas = new Set(productos.map((p) => p.brand).filter(Boolean)).size;

  const tarjetas = compacto
    ? [
        { etiqueta: 'Modelos disponibles', valor: totalProductos },
        { etiqueta: 'Categorías activas', valor: totalCategorias },
        { etiqueta: 'Pares en stock', valor: stockTotal },
        { etiqueta: 'Marcas en catálogo', valor: marcasUnicas },
      ]
    : [
        { etiqueta: 'Zapatos registrados', valor: totalProductos },
        { etiqueta: 'Categorías activas', valor: totalCategorias },
        { etiqueta: 'Unidades en stock', valor: stockTotal },
        {
          etiqueta: 'Valor de inventario',
          valor: formatearMoneda ? formatearMoneda(valorInventario) : `S/ ${valorInventario.toFixed(2)}`,
        },
      ];

  return (
    <section className="panel-indicadores" aria-label="Indicadores generales del catálogo">
      <div className="cuadricula-indicadores">
        {tarjetas.map((item) => (
          <article key={item.etiqueta} className="tarjeta-indicador">
            <span className="indicador-etiqueta">{item.etiqueta}</span>
            <strong className="indicador-valor">{item.valor}</strong>
          </article>
        ))}
      </div>
    </section>
  );
}

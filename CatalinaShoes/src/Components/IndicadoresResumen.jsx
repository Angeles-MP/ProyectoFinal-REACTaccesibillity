import { useOutletContext } from 'react-router-dom';
import { obtenerPrecioProducto } from '../Services/productosService';

export default function IndicadoresResumen({
  productos = [],
  categorias = [],
  formatearMoneda,
  compacto = false,
}) {
  const { t } = useOutletContext();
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
        { etiqueta: t.ui66, valor: totalProductos },
        { etiqueta: t.ui67, valor: totalCategorias },
        { etiqueta: t.ui68, valor: stockTotal },
        { etiqueta: t.ui69, valor: marcasUnicas },
      ]
    : [
        { etiqueta: t.ui70, valor: totalProductos },
        { etiqueta: t.ui67, valor: totalCategorias },
        { etiqueta: t.ui71, valor: stockTotal },
        {
          etiqueta: t.ui72,
          valor: formatearMoneda ? formatearMoneda(valorInventario) : `S/ ${valorInventario.toFixed(2)}`,
        },
      ];

  return (
    <section className="panel-indicadores" aria-label={t.ui73}>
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

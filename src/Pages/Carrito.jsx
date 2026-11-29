import { useState, useEffect } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { obtenerNombreProducto, obtenerPrecioProducto } from '../Services/productosService';

const INFO_REGIONES = {
  'es-PE': { zonaHoraria: 'America/Lima', ciudad: 'Lima', codigo: 'PEN' },
  'en-US': { zonaHoraria: 'America/New_York', ciudad: 'New York', codigo: 'USD' },
  'es-ES': { zonaHoraria: 'Europe/Madrid', ciudad: 'Madrid', codigo: 'EUR' },
};

export default function Carrito() {
  const {
    t,
    region,
    formatoActual,
    setRegionMonetaria,
    productos,
    carrito,
    cambiarCantidad,
    quitarProducto,
    vaciarCarrito,
    formatearMoneda,
  } = useOutletContext();

  const [estadoAviso, setEstadoAviso] = useState('');
  const [ahora, setAhora] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setAhora(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const datosReg = INFO_REGIONES[formatoActual] || INFO_REGIONES['es-PE'];
  const esIngles = region.startsWith('en');

  const nombrePais = new Intl.DisplayNames([esIngles ? 'en' : 'es'], {
    type: 'region',
  }).of(formatoActual.slice(-2));

  const nombreCiudad =
    !esIngles && formatoActual === 'en-US' ? 'Nueva York' : datosReg.ciudad;

  const fechaTexto = new Intl.DateTimeFormat(formatoActual, {
    dateStyle: 'long',
    timeZone: datosReg.zonaHoraria,
  }).format(ahora);

  const horaTexto = new Intl.DateTimeFormat(formatoActual, {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: datosReg.zonaHoraria,
  }).format(ahora);

  const totalGeneral = carrito.reduce((suma, item) => {
    const prod = productos.find((p) => String(p.id) === String(item.id));
    return prod ? suma + obtenerPrecioProducto(prod) * item.qty : suma;
  }, 0);

  return (
    <main id="contenido-principal" className="contenido-pagina" data-pagina="carrito">
      <section className="intro-pagina">
        <p className="sobretitulo">CATALINA SHOES</p>
        <h1>{t.tituloCarrito}</h1>
        <p>{t.introCarrito}</p>
      </section>

      <section className="seccion-carrito" aria-labelledby="encabezado-carrito">
        <h2 className="solo-lector" id="encabezado-carrito">
          {t.tituloCarrito}
        </h2>

        <section className="adaptacion-regional" aria-labelledby="titulo-adaptacion-regional">
          <h3 id="titulo-adaptacion-regional">{t.tituloAdaptacionRegional}</h3>
          <label htmlFor="region">{t.etiquetaRegion}</label>
          <select
            id="region"
            value={formatoActual}
            onChange={(e) => setRegionMonetaria(e.target.value)}
          >
            <option value="es-PE">{t.regionPeru}</option>
            <option value="en-US">{t.regionEstadosUnidos}</option>
            <option value="es-ES">{t.regionEspana}</option>
          </select>
          <p className="datos-region" aria-live="polite">
            <span>
              {(esIngles ? 'Regional format: ' : 'Formato regional de ') +
                nombrePais +
                ` (${datosReg.codigo})`}
            </span>{' '}
            · <time dateTime={ahora.toISOString()}>{fechaTexto}</time> ·{' '}
            <span>{(esIngles ? 'Time in ' : 'Hora de ') + nombreCiudad}</span>:{' '}
            <time dateTime={ahora.toISOString()}>{horaTexto}</time>
          </p>
        </section>

        <div id="contenido-carrito">
          {carrito.length === 0 ? (
            <p className="carrito-vacio">{t.carritoVacio}</p>
          ) : (
            <>
              <table className="tabla-carrito">
                <caption className="solo-lector">{t.tituloCarrito}</caption>
                <thead>
                  <tr>
                    <th scope="col">{t.producto}</th>
                    <th scope="col">{t.precio}</th>
                    <th scope="col">{t.cantidad}</th>
                    <th scope="col">{t.subtotal}</th>
                    <th scope="col">{t.quitar}</th>
                  </tr>
                </thead>
                <tbody>
                  {carrito.map((item) => {
                    const p = productos.find((prod) => String(prod.id) === String(item.id));
                    if (!p) return null;
                    const nombreProducto = obtenerNombreProducto(p);
                    return (
                      <tr key={p.id}>
                        <th scope="row">
                          <Link to={`/producto/${p.id}`} className="enlace-texto">
                            {nombreProducto}
                          </Link>
                        </th>
                        <td>{formatearMoneda(obtenerPrecioProducto(p))}</td>
                        <td>
                          <div className="controles-cantidad">
                            <button
                              type="button"
                              className="boton-cantidad"
                              aria-label={`${t.cantidad} - ${nombreProducto}`}
                              disabled={item.qty <= 1}
                              onClick={() => {
                                cambiarCantidad(p.id, -1);
                                setEstadoAviso(t.cantidadActualizada);
                              }}
                            >
                              −
                            </button>
                            <span>
                              {new Intl.NumberFormat(formatoActual).format(item.qty)}
                            </span>
                            <button
                              type="button"
                              className="boton-cantidad"
                              aria-label={`${t.cantidad} + ${nombreProducto}`}
                              onClick={() => {
                                cambiarCantidad(p.id, 1);
                                setEstadoAviso(t.cantidadActualizada);
                              }}
                            >
                              +
                            </button>
                          </div>
                        </td>
                        <td>{formatearMoneda(obtenerPrecioProducto(p) * item.qty)}</td>
                        <td>
                          <button
                            type="button"
                            className="boton-quitar"
                            aria-label={`${t.quitar} ${nombreProducto}`}
                            onClick={() => {
                              quitarProducto(p.id);
                              setEstadoAviso(
                                (t.productoQuitado || '').replace('{producto}', nombreProducto)
                              );
                            }}
                          >
                            <span aria-hidden="true">🗑️</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              <div className="total-carrito">
                <span>{t.total}</span>
                <strong>{formatearMoneda(totalGeneral)}</strong>
              </div>
            </>
          )}
        </div>

        <div className="acciones-carrito">
          <Link className="boton boton-contorno" to="/catalogo">
            {t.seguirComprando}
          </Link>
          <button
            className="boton boton-discreto"
            type="button"
            id="vaciar-carrito"
            disabled={carrito.length === 0}
            onClick={() => {
              vaciarCarrito();
              setEstadoAviso(t.carritoVaciado);
            }}
          >
            {t.vaciarCarrito}
          </button>
          <Link className="boton boton-principal" to="/formulario">
            {t.continuarPedido}
          </Link>
        </div>

        <p className="solo-lector" id="estado-carrito" role="status" aria-live="polite">
          {estadoAviso}
        </p>
      </section>
    </main>
  );
}
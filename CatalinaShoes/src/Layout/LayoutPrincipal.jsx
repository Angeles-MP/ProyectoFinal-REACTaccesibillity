import { useState, useEffect, useRef, useCallback } from 'react';
import { Outlet, Link, NavLink } from 'react-router-dom';
import WidgetAccesibilidad from '../Components/WidgetAccesibilidad';
import { obtenerProductos } from '../Services/productosService';
import { obtenerCategorias } from '../Services/categoriasService';
import es from '../Data/es.json';
import en from '../Data/en.json';

const MONEDAS_POR_REGION = {
  'es-PE': { codigo: 'PEN', solesPorUnidad: 1 },
  'en-US': { codigo: 'USD', solesPorUnidad: 3.404 },
  'es-ES': { codigo: 'EUR', solesPorUnidad: 4.0 },
};

const NOMBRES_IDIOMA = {
  'es-PE': 'Español (Perú)',
  'en-US': 'English (United States)',
  'es-ES': 'Español (España)',
};

export default function LayoutPrincipal() {
  const [region, setRegion] = useState(() => {
    const guardado = localStorage.getItem('catalina-locale');
    return ['es-PE', 'en-US', 'es-ES'].includes(guardado) ? guardado : 'es-PE';
  });

  const [regionMonetaria, setRegionMonetaria] = useState(() => {
    const guardado = localStorage.getItem('catalina-region-monetaria');
    return Object.hasOwn(MONEDAS_POR_REGION, guardado) ? guardado : null;
  });

  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [cargandoApi, setCargandoApi] = useState(true);
  const [errorApi, setErrorApi] = useState('');

  const [carrito, setCarrito] = useState(() => {
    try {
      const guardado = JSON.parse(localStorage.getItem('catalina-cart') || '[]');
      return Array.isArray(guardado) ? guardado : [];
    } catch {
      return [];
    }
  });

  const [menuAbierto, setMenuAbierto] = useState(false);
  const [idiomasAbierto, setIdiomasAbierto] = useState(false);
  const selectorIdiomaRef = useRef(null);

  const t = region.startsWith('en') ? en : es;

  // 1. Carga los productos y categorías desde la archivo JSON local mediante Fetch
  const recargarDatos = useCallback(async () => {
    setCargandoApi(true);
    setErrorApi('');
    try {
      const [listaProductos, listaCategorias] = await Promise.all([
        obtenerProductos(),
        obtenerCategorias(),
      ]);
      setProductos(Array.isArray(listaProductos) ? listaProductos : []);
      setCategorias(Array.isArray(listaCategorias) ? listaCategorias : []);
    } catch (err) {
      setErrorApi(err.message || 'Error cargando datos desde la API local de zapatos.');
    } finally {
      setCargandoApi(false);
    }
  }, []);

  useEffect(() => {
    let cancelado = false;
    Promise.all([obtenerProductos(), obtenerCategorias()])
      .then(([listaProductos, listaCategorias]) => {
        if (cancelado) return;
        setProductos(Array.isArray(listaProductos) ? listaProductos : []);
        setCategorias(Array.isArray(listaCategorias) ? listaCategorias : []);
        setErrorApi('');
      })
      .catch((err) => {
        if (cancelado) return;
        setErrorApi(err.message || 'Error cargando datos desde la API local de zapatos.');
      })
      .finally(() => {
        if (!cancelado) setCargandoApi(false);
      });

    return () => {
      cancelado = true;
    };
  }, []);

  // 2. Sincroniza el idioma en <html> y título
  useEffect(() => {
    document.documentElement.lang = region;
    document.title = t.tituloSitio;
    localStorage.setItem('catalina-locale', region);
  }, [region, t.tituloSitio]);

  // 3. Guarda el carrito en localStorage
  useEffect(() => {
    localStorage.setItem('catalina-cart', JSON.stringify(carrito));
  }, [carrito]);

  // 4. Guarda la moneda si el usuario eligió una específica en Carrito
  useEffect(() => {
    if (regionMonetaria) {
      localStorage.setItem('catalina-region-monetaria', regionMonetaria);
    }
  }, [regionMonetaria]);

  // 5. Cierra el menú de idiomas al hacer clic fuera o presionar Escape
  useEffect(() => {
    const cerrarFuera = (e) => {
      if (selectorIdiomaRef.current && !selectorIdiomaRef.current.contains(e.target)) {
        setIdiomasAbierto(false);
      }
    };
    const cerrarEscape = (e) => {
      if (e.key === 'Escape') setIdiomasAbierto(false);
    };
    document.addEventListener('click', cerrarFuera);
    document.addEventListener('keydown', cerrarEscape);
    return () => {
      document.removeEventListener('click', cerrarFuera);
      document.removeEventListener('keydown', cerrarEscape);
    };
  }, []);

  const formatoActual = regionMonetaria ?? region;

  const formatearMoneda = (valorEnSoles) => {
    const { codigo, solesPorUnidad } = MONEDAS_POR_REGION[formatoActual];
    return new Intl.NumberFormat(formatoActual, {
      style: 'currency',
      currency: codigo,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(valorEnSoles / solesPorUnidad);
  };

  const agregarAlCarrito = (producto) => {
    setCarrito((prev) => {
      const existe = prev.find((item) => String(item.id) === String(producto.id));
      if (existe) {
        return prev.map((item) =>
          String(item.id) === String(producto.id) ? { ...item, qty: item.qty + 1 } : item
        );
      }
      return [...prev, { id: producto.id, qty: 1 }];
    });
  };

  const cambiarCantidad = (id, delta) => {
    setCarrito((prev) =>
      prev.map((item) =>
        String(item.id) === String(id) ? { ...item, qty: Math.max(1, item.qty + delta) } : item
      )
    );
  };

  const quitarProducto = (id) => {
    setCarrito((prev) => prev.filter((item) => String(item.id) !== String(id)));
  };

  const vaciarCarrito = () => {
    setCarrito([]);
  };

  const totalArticulos = carrito.reduce((acc, item) => acc + item.qty, 0);

  return (
    <>
      <a className="enlace-salto" href="#contenido-principal">
        {t.saltarContenido}
      </a>

      <header className="encabezado-sitio">
        <div className="interior-encabezado">
          <Link className="marca" to="/" aria-label={t.inicioMarca}>
            <img src="/media/Imagenes/logo.png" alt="" aria-hidden="true" width="64" height="64" />
            <span>CATALINA SHOES</span>
          </Link>

          <button
            className={`boton-menu ${menuAbierto ? 'activo' : ''}`}
            id="boton-menu"
            type="button"
            aria-label={t.ui33}
            aria-expanded={menuAbierto}
            aria-controls="menu-principal"
            onClick={() => setMenuAbierto((prev) => !prev)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>

          <nav
            className={`navegacion-principal ${menuAbierto ? 'abierto' : ''}`}
            id="menu-principal"
            aria-label={t.navegacionPrincipal}
          >
            <NavLink to="/" end onClick={() => setMenuAbierto(false)}>
              {t.inicio}
            </NavLink>
            <NavLink to="/catalogo" onClick={() => setMenuAbierto(false)}>
              {t.catalogo}
            </NavLink>
            <NavLink to="/gestion" onClick={() => setMenuAbierto(false)}>
              {t.ui1}
            </NavLink>
            <NavLink to="/categorias" onClick={() => setMenuAbierto(false)}>
              {t.ui2}
            </NavLink>
            <NavLink to="/nosotros" onClick={() => setMenuAbierto(false)}>
              {t.nosotros}
            </NavLink>
            <NavLink
              to="/carrito"
              aria-label={(t.contadorCarrito || '').replace('{cantidad}', totalArticulos)}
              onClick={() => setMenuAbierto(false)}
            >
              <span>{t.carrito}</span>{' '}
              <span className="contador-carrito" aria-hidden="true">
                {totalArticulos}
              </span>
            </NavLink>
            <NavLink to="/formulario" onClick={() => setMenuAbierto(false)}>
              {t.formulario}
            </NavLink>
          </nav>

          <div className="control-idioma">
            <div
              className={`selector-idioma ${idiomasAbierto ? 'esta-abierto' : ''}`}
              ref={selectorIdiomaRef}
            >
              <button
                className="boton-idioma"
                id="boton-idioma"
                type="button"
                aria-haspopup="true"
                aria-expanded={idiomasAbierto}
                aria-controls="menu-idiomas"
                onClick={() => setIdiomasAbierto((prev) => !prev)}
              >
                <span className="solo-lector">{t.idioma}</span>
                <span className="bandera-idioma" data-bandera={region} aria-hidden="true"></span>
                <span id="idioma-actual" className="solo-lector">
                  {NOMBRES_IDIOMA[region]}
                </span>
                <svg aria-hidden="true" viewBox="0 0 20 20">
                  <path d="m5 7 5 5 5-5" />
                </svg>
              </button>

              <div
                className="menu-idiomas"
                id="menu-idiomas"
                role="group"
                aria-label={t.idioma}
                hidden={!idiomasAbierto}
              >
                {(['es-PE', 'en-US', 'es-ES']).map((cod) => (
                  <button
                    key={cod}
                    type="button"
                    className="opcion-idioma"
                    data-region={cod}
                    lang={cod.startsWith('en') ? 'en' : 'es'}
                    aria-pressed={region === cod}
                    onClick={() => {
                      setRegion(cod);
                      setIdiomasAbierto(false);
                    }}
                  >
                    <span className="bandera-idioma" data-bandera={cod} aria-hidden="true"></span>
                    <span className="solo-lector">{NOMBRES_IDIOMA[cod]}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </header>

      <Outlet
        context={{
          t,
          region,
          formatoActual,
          setRegionMonetaria,
          productos,
          categorias,
          cargandoApi,
          errorApi,
          recargarDatos,
          carrito,
          agregarAlCarrito,
          cambiarCantidad,
          quitarProducto,
          vaciarCarrito,
          formatearMoneda,
        }}
      />

      <footer className="pie-sitio">
        <div className="interior-pie">
          <div className="pie-columnas">
            <section>
              <h2>CATALINA SHOES</h2>
              <p>{t.pieDescripcion}</p>
            </section>
            <nav aria-label={t.pieNavegacion}>
              <h2>{t.pieNavegacion}</h2>
              <Link to="/">{t.inicio}</Link>
              <Link to="/catalogo">{t.catalogo}</Link>
              <Link to="/nosotros">{t.nosotros}</Link>
              <Link to="/carrito">{t.carrito}</Link>
            </nav>
            <section>
              <h2>{t.pieContacto}</h2>
              <p>{t.saludoWhatsApp}</p>
              <a href="https://wa.me/51957379419" target="_blank" rel="noreferrer" aria-label={t.etiquetaWhatsApp}>WhatsApp</a>
              <Link to="/formulario">{t.formulario}</Link>
            </section>
          </div>
          <p className="pie-derechos">{t.textoPie}</p>
        </div>
      </footer>

      <div className="control-whatsapp">
        <span className="etiqueta-contacto">{t.etiquetaContacto}</span>
        <a
          className="boton-whatsapp"
          href="https://wa.me/51957379419"
          target="_blank"
          rel="noreferrer"
          aria-label={t.etiquetaWhatsApp}
        >
          <svg aria-hidden="true" viewBox="0 0 24 24" focusable="false">
            <path
              d="M20.1 3.9A11.4 11.4 0 0 0 2.2 17.6L1 23l5.5-1.2A11.4 11.4 0 0 0 20.1 3.9ZM12 20.5a8.5 8.5 0 0 1-4.3-1.2l-.3-.2-3.2.7.7-3.1-.2-.3A8.5 8.5 0 1 1 12 20.5Z"
              fill="currentColor"
            />
            <path
              d="M16.7 13.8c-.3-.2-1.7-.9-2-.9s-.5-.2-.7.2-.8.9-.9 1.1-.3.2-.6.1a7 7 0 0 1-2.1-1.3 7.8 7.8 0 0 1-1.4-1.8c-.1-.3 0-.4.1-.6l.5-.6c.2-.2.2-.3.3-.5.1-.2 0-.4 0-.5s-.7-1.6-1-2.2c-.2-.5-.5-.4-.7-.4h-.6c-.2 0-.5.1-.8.4s-1 1-1 2.3 1 2.6 1.1 2.8c.1.2 2 3.1 4.9 4.3 2.4 1 2.9.8 3.4.7.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.1-1.4-.1-.1-.3-.2-.6-.4Z"
              fill="currentColor"
            />
          </svg>
        </a>
      </div>

      <WidgetAccesibilidad idioma={region} />
    </>
  );
}

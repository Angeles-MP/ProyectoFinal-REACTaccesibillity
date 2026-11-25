import { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import TarjetaProducto from '../Components/TarjetaProducto';
import IndicadoresResumen from '../Components/IndicadoresResumen';
import MensajeEstado from '../Components/MensajeEstado';
import { obtenerNombreProducto } from '../Services/productosService';

export default function Inicio() {
  const {
    t,
    productos,
    categorias,
    cargandoApi,
    errorApi,
    recargarDatos,
    agregarAlCarrito,
    formatearMoneda,
  } = useOutletContext();
  const [aviso, setAviso] = useState('');

  const destacados = productos.filter((p) => p.destacado);

  const manejarAgregar = (producto) => {
    agregarAlCarrito(producto);
    const nombre = obtenerNombreProducto(producto);
    setAviso((t.productoAgregado || '').replace('{producto}', nombre));
  };

  return (
    <main id="contenido-principal" className="contenido-pagina" data-pagina="inicio">
      <section className="portada" aria-labelledby="titulo-portada">
        <div className="texto-portada">
          <p className="sobretitulo">{t.sobretituloPortada}</p>
          <h1 id="titulo-portada">{t.tituloPortada}</h1>
          <p>{t.textoPortada}</p>
          <div className="acciones-portada">
            <Link className="boton boton-claro" to="/catalogo">
              {t.comprarAhora}
            </Link>
            <Link className="boton boton-contorno-claro" to="/gestion">
              Gestión comercial
            </Link>
          </div>
          <p className="solo-lector" id="estado-catalogo" role="status" aria-live="polite">
            {aviso}
          </p>
        </div>
      </section>

      <section className="seccion-contenido" aria-labelledby="titulo-destacados">
        <IndicadoresResumen
          productos={productos}
          categorias={categorias}
          formatearMoneda={formatearMoneda}
          compacto
        />

        <div className="encabezado-seccion">
          <div>
            <h2 id="titulo-destacados">{t.destacados}</h2>
            <p>{t.textoDestacados}</p>
          </div>
        </div>

        <MensajeEstado
          cargando={cargandoApi}
          error={errorApi}
          mensajeCarga="Cargando colección destacada..."
          onReintentar={recargarDatos}
        />

        <div className="cuadricula-productos cuadricula-destacados">
          {destacados.map((prod) => (
            <TarjetaProducto
              key={prod.id}
              producto={prod}
              categorias={categorias}
              t={t}
              formatearMoneda={formatearMoneda}
              onAgregar={manejarAgregar}
            />
          ))}
        </div>

        <div className="accion-catalogo-destacado">
          <Link className="boton boton-principal" to="/catalogo">
            {t.verTodo}
          </Link>
        </div>
      </section>

      <section className="seccion-equipo" aria-labelledby="titulo-equipo">
        <div className="cabecera-equipo">
          <h2 id="titulo-equipo">{t.tituloEquipo}</h2>
          <p>{t.introEquipo}</p>
        </div>
        <ul className="cuadricula-integrantes" role="list">
          <li>
            <article className="tarjeta-integrante" tabIndex="0" aria-labelledby="integrante-yensi">
              <img
                className="foto-integrante"
                src="/media/Imagenes/persona3.png"
                alt="Retrato de la programadora Yensi Bautista"
                width="112"
                height="112"
                loading="lazy"
                decoding="async"
              />
              <h3 className="integrante-nombre" id="integrante-yensi">Programadora Yensi Bautista</h3>
              <p className="integrante-cargo">Diseñadora &amp; Estudiante</p>
              <p className="integrante-descripcion">Apasionada por la programación y por transformar ideas en soluciones digitales.</p>
            </article>
          </li>
          <li>
            <article className="tarjeta-integrante" tabIndex="0" aria-labelledby="integrante-mileva">
              <img
                className="foto-integrante"
                src="/media/Imagenes/persona1.jpeg"
                alt="Retrato de la programadora Mileva Portilla"
                width="112"
                height="112"
                loading="lazy"
                decoding="async"
              />
              <h3 className="integrante-nombre" id="integrante-mileva">Programadora Mileva Portilla</h3>
              <p className="integrante-cargo">Diseñadora &amp; Estudiante</p>
              <p className="integrante-descripcion">Apasionada por descubrir nuevas formas de solucionar problemas mediante la tecnología.</p>
            </article>
          </li>
          <li>
            <article className="tarjeta-integrante" tabIndex="0" aria-labelledby="integrante-priya">
              <img
                className="foto-integrante"
                src="/media/Imagenes/persona3.jpeg"
                alt="Retrato de la programadora Priya Navarro"
                width="112"
                height="112"
                loading="lazy"
                decoding="async"
              />
              <h3 className="integrante-nombre" id="integrante-priya">Programador Priya Navarro</h3>
              <p className="integrante-cargo">Diseñador &amp; Estudiante</p>
              <p className="integrante-descripcion">Apasionada por enfrentar nuevos retos y convertir mis conocimientos en proyectos innovadores.</p>
            </article>
          </li>
        </ul>
      </section>
    </main>
  );
}

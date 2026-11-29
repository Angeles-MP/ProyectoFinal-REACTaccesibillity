import { useState, useEffect, useRef } from 'react';
import { Link, useOutletContext } from 'react-router-dom';

const BASE_URL = import.meta.env.BASE_URL;

const FOTOS_CARRUSEL = [
  `${BASE_URL}media/Imagenes/banner1.png`,
  `${BASE_URL}media/Imagenes/banner2.png`,
  `${BASE_URL}media/Imagenes/banner3.png`,
  `${BASE_URL}media/Imagenes/banner4.png`,
  `${BASE_URL}media/Imagenes/banner5.png`,
  `${BASE_URL}media/Imagenes/banner6.png`,
];

export default function Nosotros() {
  const { t, region } = useOutletContext();
  const [indice, setIndice] = useState(0);
  const [pausado, setPausado] = useState(false);
  const cajaRef = useRef(null);
  const videoRef = useRef(null);

  const mover = (paso) => {
    setIndice(
      (prev) =>
        (prev + paso + FOTOS_CARRUSEL.length) %
        FOTOS_CARRUSEL.length
    );
  };

  useEffect(() => {
    if (pausado) return;

    const tiempo = setInterval(() => {
      setIndice(
        (prev) => (prev + 1) % FOTOS_CARRUSEL.length
      );
    }, 3000);

    return () => clearInterval(tiempo);
  }, [pausado]);

  // Sincroniza los subtítulos según el idioma seleccionado
  useEffect(() => {
    const video = videoRef.current;

    if (!video) return;

    const idioma = region.startsWith('en') ? 'en' : 'es';

    Array.from(video.textTracks).forEach((track) => {
      track.mode =
        track.language === idioma ? 'showing' : 'disabled';
    });
  }, [region]);

  return (
    <main
      id="contenido-principal"
      className="contenido-pagina"
      data-pagina="nosotros"
    >
      <section
        className="intro-pagina"
        aria-labelledby="titulo-nosotros"
      >
        <p className="sobretitulo">CATALINA SHOES</p>
        <h1 id="titulo-nosotros">{t.tituloNosotros}</h1>
        <p>{t.introNosotros}</p>
      </section>

      <section
        ref={cajaRef}
        className="caja"
        aria-label={t.galeriaNosotros}
        onMouseEnter={() => setPausado(true)}
        onMouseLeave={() => {
          if (
            cajaRef.current &&
            !cajaRef.current.contains(document.activeElement)
          ) {
            setPausado(false);
          }
        }}
        onFocus={() => setPausado(true)}
        onBlur={(e) => {
          if (
            cajaRef.current &&
            !cajaRef.current.contains(e.relatedTarget)
          ) {
            setPausado(false);
          }
        }}
      >
        <img
          id="banner"
          src={FOTOS_CARRUSEL[indice]}
          alt={t.altCarruselUno}
          width="1000"
          height="350"
          decoding="async"
        />

        <button
          type="button"
          className="izquierda"
          onClick={() => mover(-1)}
          aria-label={t.imagenAnterior}
        >
          &#10094;
        </button>

        <button
          type="button"
          className="derecha"
          onClick={() => mover(1)}
          aria-label={t.imagenSiguiente}
        >
          &#10095;
        </button>
      </section>

      <section
        className="historia-nosotros"
        aria-labelledby="titulo-historia"
      >
        <div className="historia-texto">
          <h2 id="titulo-historia">{t.tituloHistoria}</h2>
          <p>{t.textoHistoria}</p>
          <p>{t.textoHistoriaDos}</p>

          <Link
            to="/catalogo"
            className="boton boton-principal"
          >
            {t.botonConoceMas}
          </Link>
        </div>

        <div className="historia-imagen">
          <img
            src={`${BASE_URL}media/Imagenes/historia.jpg`}
            alt="Presentación de calzado de Catalina Shoes"
            width="600"
            height="400"
            loading="lazy"
            decoding="async"
          />
        </div>
      </section>

      <section
        className="seccion-multimedia-nosotros"
        id="multimedia"
        aria-labelledby="titulo-multimedia"
      >
        <div className="multimedia-cabecera">
          <p className="sobretitulo">
            {t.sobretituloColeccion}
          </p>

          <h2 id="titulo-multimedia">
            {t.tituloMultimedia}
          </h2>

          <p>{t.introMultimedia}</p>
        </div>

        <div className="multimedia-columnas">
          <div>
            <video
              ref={videoRef}
              controls
              preload="metadata"
              playsInline
              width="100%"
              id="video-nosotros"
              aria-label={t.ariaVideoNosotros}
            >
              <source
                src={`${BASE_URL}media/videos/videogaleriazptos.mp4`}
                type="video/mp4"
              />

              <track
                src={`${BASE_URL}media/videos/subtitulos-es.vtt`}
                kind="subtitles"
                srcLang="es"
                label="Español"
                default
              />

              <track
                src={`${BASE_URL}media/videos/subtitulos-en.vtt`}
                kind="subtitles"
                srcLang="en"
                label="English"
              />

              Tu navegador no permite reproducir este video.
            </video>
          </div>

          <article className="descripcion-video">
            <h3>{t.tituloVideo}</h3>
            <p>{t.textoVideoDescripcion}</p>
          </article>
        </div>

        <aside className="transcripcion">
          <h4>{t.tituloTranscripcion}</h4>
          <p>{t.textoTranscripcion}</p>
        </aside>
      </section>

      <section
        className="compromiso-nosotros"
        aria-labelledby="titulo-compromiso"
      >
        <h2 id="titulo-compromiso">
          {t.tituloCompromiso}
        </h2>

        <p className="texto-compromiso">
          {t.textoCompromiso}
        </p>

        <div className="lista-compromiso">
          <article className="elemento-compromiso">
            <div className="icono-compromiso">
              <svg viewBox="0 0 40 40" aria-hidden="true">
                <path d="M20 4 4 12l16 24 16-24L20 4Z" />
                <path d="m4 12 32 0M14 12l6 24 6-24M14 12l6-8 6 8" />
              </svg>
            </div>

            <div>
              <h3>{t.calidad}</h3>
              <p>{t.textoCalidad}</p>
            </div>
          </article>

          <article className="elemento-compromiso">
            <div className="icono-compromiso">
              <svg viewBox="0 0 40 40" aria-hidden="true">
                <path d="M20 34S4 24 4 13a9 9 0 0 1 16-5 9 9 0 0 1 16 5c0 11-16 21-16 21Z" />
              </svg>
            </div>

            <div>
              <h3>{t.estilo}</h3>
              <p>{t.textoEstilo}</p>
            </div>
          </article>

          <article className="elemento-compromiso">
            <div className="icono-compromiso">
              <svg viewBox="0 0 40 40" aria-hidden="true">
                <path d="m4 19 8-8 7 2 5-5 12 12-8 9-7-2-5 5-12-13Z" />
                <path d="m13 14 8 8M18 11l10 10M10 21l8 9M25 8l-5 6" />
              </svg>
            </div>

            <div>
              <h3>{t.innovacion}</h3>
              <p>{t.textoInnovacion}</p>
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
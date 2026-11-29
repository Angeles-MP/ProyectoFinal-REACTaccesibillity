import { useState, useEffect, useRef } from 'react';
import es from '../Data/es.json';
import en from '../Data/en.json';

export default function WidgetAccesibilidad({ idioma = 'es-PE' }) {
  const t = idioma === 'en-US' ? en : es;

  const [abierto, setAbierto] = useState(false);
  const [tamanoTexto, setTamanoTexto] = useState(
    () => Number(localStorage.getItem('catalina-acc-size')) || 100
  );
  const [altoContraste, setAltoContraste] = useState(
    () => localStorage.getItem('catalina-acc-contraste') === '1'
  );
  const [escalaGrises, setEscalaGrises] = useState(
    () => localStorage.getItem('catalina-acc-grises') === '1'
  );
  const [subrayarEnlaces, setSubrayarEnlaces] = useState(
    () => localStorage.getItem('catalina-acc-enlaces') === '1'
  );

  const contenedorRef = useRef(null);
  const botonRef = useRef(null);

  // Aplica los estilos al <html> y guarda en localStorage cada vez que cambia un estado
  useEffect(() => {
    const html = document.documentElement;
    html.style.fontSize = `${tamanoTexto}%`;
    html.classList.toggle('acc-alto-contraste', altoContraste);
    html.classList.toggle('acc-escala-grises', escalaGrises);
    html.classList.toggle('acc-subrayar-enlaces', subrayarEnlaces);

    localStorage.setItem('catalina-acc-size', String(tamanoTexto));
    localStorage.setItem('catalina-acc-contraste', altoContraste ? '1' : '0');
    localStorage.setItem('catalina-acc-grises', escalaGrises ? '1' : '0');
    localStorage.setItem('catalina-acc-enlaces', subrayarEnlaces ? '1' : '0');
  }, [tamanoTexto, altoContraste, escalaGrises, subrayarEnlaces]);

  // Cierra el panel al hacer clic fuera o presionar Escape
  useEffect(() => {
    const manejarClicFuera = (e) => {
      if (abierto && contenedorRef.current && !contenedorRef.current.contains(e.target)) {
        setAbierto(false);
      }
    };

    const manejarTecla = (e) => {
      if (e.key === 'Escape' && abierto) {
        setAbierto(false);
        botonRef.current?.focus();
      }
    };

    document.addEventListener('click', manejarClicFuera);
    document.addEventListener('keydown', manejarTecla);
    return () => {
      document.removeEventListener('click', manejarClicFuera);
      document.removeEventListener('keydown', manejarTecla);
    };
  }, [abierto]);

  const restablecerTodo = () => {
    setTamanoTexto(100);
    setAltoContraste(false);
    setEscalaGrises(false);
    setSubrayarEnlaces(false);
    localStorage.removeItem('catalina-acc-size');
    localStorage.removeItem('catalina-acc-contraste');
    localStorage.removeItem('catalina-acc-grises');
    localStorage.removeItem('catalina-acc-enlaces');
  };

  return (
    <div className="control-accesibilidad" ref={contenedorRef}>
      <button
        ref={botonRef}
        className="boton-accesibilidad"
        id="boton-accesibilidad"
        type="button"
        aria-label={t.ariaBotonAccesibilidad}
        aria-expanded={abierto}
        aria-controls="panel-accesibilidad"
        onClick={() => setAbierto((prev) => !prev)}
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" width="26" height="26" fill="currentColor">
          <path d="M12 2a2 2 0 1 1 0 4 2 2 0 0 1 0-4Zm9 7h-6v13h-2v-6h-2v6H9V9H3V7h18v2Z" />
        </svg>
      </button>

      <div
        className="panel-accesibilidad"
        id="panel-accesibilidad"
        role="region"
        aria-label={t.ariaPanelAccesibilidad}
        hidden={!abierto}
      >
        <div className="cabecera-accesibilidad">
          <h3>{t.tituloAccesibilidad}</h3>
          <button
            type="button"
            id="cerrar-accesibilidad"
            aria-label={t.ariaCerrarAccesibilidad}
            onClick={() => setAbierto(false)}
          >
            &times;
          </button>
        </div>

        <div className="opciones-accesibilidad">
          <button
            type="button"
            onClick={() => setTamanoTexto((prev) => Math.min(130, prev + 10))}
          >
            {t.accAumentarTexto}
          </button>
          <button
            type="button"
            onClick={() => setTamanoTexto((prev) => Math.max(80, prev - 10))}
          >
            {t.accDisminuirTexto}
          </button>
          <button
            type="button"
            className={altoContraste ? 'activo' : ''}
            onClick={() => setAltoContraste((prev) => !prev)}
          >
            {t.accAltoContraste}
          </button>
          <button
            type="button"
            className={escalaGrises ? 'activo' : ''}
            onClick={() => setEscalaGrises((prev) => !prev)}
          >
            {t.accEscalaGrises}
          </button>
          <button
            type="button"
            className={subrayarEnlaces ? 'activo' : ''}
            onClick={() => setSubrayarEnlaces((prev) => !prev)}
          >
            {t.accSubrayarEnlaces}
          </button>
          <button
            type="button"
            className="boton-reiniciar-acc"
            onClick={restablecerTodo}
          >
            {t.accRestablecer}
          </button>
        </div>
      </div>
    </div>
  );
}
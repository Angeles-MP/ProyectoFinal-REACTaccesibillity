import { useOutletContext } from 'react-router-dom';
import { useEffect } from 'react';

export default function ModalConfirmacion({
  abierto,
  titulo,
  mensaje,
  textoConfirmar,
  textoCancelar,
  cargando = false,
  onConfirmar,
  onCancelar,
}) {
  const { t } = useOutletContext();
  useEffect(() => {
    if (!abierto) return;
    const manejarEscape = (e) => {
      if (e.key === 'Escape' && !cargando) {
        onCancelar();
      }
    };
    document.addEventListener('keydown', manejarEscape);
    return () => document.removeEventListener('keydown', manejarEscape);
  }, [abierto, cargando, onCancelar]);

  if (!abierto) return null;

  return (
    <div
      className="modal-fondo"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && !cargando) onCancelar();
      }}
    >
      <div
        className="modal-caja"
        role="dialog"
        aria-modal="true"
        aria-labelledby="titulo-modal-confirmacion"
      >
        <h3 id="titulo-modal-confirmacion">{titulo || t.ui76}</h3>
        <p>{mensaje}</p>
        <div className="modal-acciones">
          <button
            type="button"
            className="boton boton-discreto"
            disabled={cargando}
            onClick={onCancelar}
          >
            {textoCancelar || t.ui78}
          </button>
          <button
            type="button"
            className="boton boton-peligro"
            disabled={cargando}
            onClick={onConfirmar}
          >
            {cargando ? t.ui79 : (textoConfirmar || t.ui77)}
          </button>
        </div>
      </div>
    </div>
  );
}


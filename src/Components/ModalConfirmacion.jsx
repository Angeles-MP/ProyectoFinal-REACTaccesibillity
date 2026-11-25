import { useEffect } from 'react';

export default function ModalConfirmacion({
  abierto,
  titulo = 'Confirmar acción',
  mensaje,
  textoConfirmar = 'Eliminar',
  textoCancelar = 'Cancelar',
  cargando = false,
  onConfirmar,
  onCancelar,
}) {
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
        <h3 id="titulo-modal-confirmacion">{titulo}</h3>
        <p>{mensaje}</p>
        <div className="modal-acciones">
          <button
            type="button"
            className="boton boton-discreto"
            disabled={cargando}
            onClick={onCancelar}
          >
            {textoCancelar}
          </button>
          <button
            type="button"
            className="boton boton-peligro"
            disabled={cargando}
            onClick={onConfirmar}
          >
            {cargando ? 'Eliminando...' : textoConfirmar}
          </button>
        </div>
      </div>
    </div>
  );
}


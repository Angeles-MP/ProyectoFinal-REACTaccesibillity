import { useOutletContext } from 'react-router-dom';
export default function MensajeEstado({
  cargando = false,
  error = '',
  exito = '',
  mensajeCarga,
  onReintentar,
  onCerrarExito,
}) {
  const { t } = useOutletContext();
  if (!cargando && !error && !exito) return null;

  return (
    <div className="mensajes-estado" aria-live="polite" aria-atomic="true">
      {cargando && (
        <div className="alerta-estado alerta-carga" role="status">
          <span className="spinner-carga" aria-hidden="true"></span>
          <span>{mensajeCarga || t.ui106}</span>
        </div>
      )}

      {error && (
        <div className="alerta-estado alerta-error" role="alert">
          <div>
            <strong>{t.ui34}</strong> {error}
          </div>
          {onReintentar && (
            <button type="button" className="boton boton-contorno boton-pequeno" onClick={onReintentar}>
              {t.ui75}
            </button>
          )}
        </div>
      )}

      {exito && (
        <div className="alerta-estado alerta-exito" role="status">
          <span>{exito}</span>
          {onCerrarExito && (
            <button
              type="button"
              className="boton-cerrar-alerta"
              aria-label={t.ui74}
              onClick={onCerrarExito}
            >
              &times;
            </button>
          )}
        </div>
      )}
    </div>
  );
}


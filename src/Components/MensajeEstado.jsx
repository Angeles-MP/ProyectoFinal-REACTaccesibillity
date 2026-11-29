export default function MensajeEstado({
  cargando = false,
  error = '',
  exito = '',
  mensajeCarga = 'Cargando información desde la API de zapatos...',
  onReintentar,
  onCerrarExito,
}) {
  if (!cargando && !error && !exito) return null;

  return (
    <div className="mensajes-estado" aria-live="polite" aria-atomic="true">
      {cargando && (
        <div className="alerta-estado alerta-carga" role="status">
          <span className="spinner-carga" aria-hidden="true"></span>
          <span>{mensajeCarga}</span>
        </div>
      )}

      {error && (
        <div className="alerta-estado alerta-error" role="alert">
          <div>
            <strong>Ocurrió un problema:</strong> {error}
          </div>
          {onReintentar && (
            <button type="button" className="boton boton-contorno boton-pequeno" onClick={onReintentar}>
              Reintentar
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
              aria-label="Cerrar notificación"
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


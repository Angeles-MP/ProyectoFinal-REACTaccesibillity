import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { registrarCliente } from '../Services/clientesService';

export default function Formulario() {
  const { t } = useOutletContext();

  const [valores, setValores] = useState({
    nombres: '',
    apellidos: '',
    telefono: '',
    correo: '',
  });

  const [errores, setErrores] = useState({});
  const [estadoEnvio, setEstadoEnvio] = useState('');
  const [enviando, setEnviando] = useState(false);
  const [errorApi, setErrorApi] = useState('');

  const validarCampo = (nombre, valor) => {
    const limpio = valor.trim();
    if (!limpio) {
      if (nombre === 'nombres') return 'errorNombres';
      if (nombre === 'apellidos') return 'errorApellidos';
      if (nombre === 'telefono') return 'errorTelefono';
      if (nombre === 'correo') return 'errorCorreo';
    }
    if (nombre === 'telefono' && !/^\d{9}$/.test(limpio)) {
      return 'errorTelefono';
    }
    if (nombre === 'correo' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(limpio)) {
      return 'errorCorreo';
    }
    return '';
  };

  const manejarCambio = (e) => {
    const { name } = e.target;
    let { value } = e.target;

    if (name === 'telefono') {
      value = value.replace(/\D/g, '').slice(0, 9);
    }

    setValores((prev) => ({ ...prev, [name]: value }));
    setErrores((prev) => ({ ...prev, [name]: validarCampo(name, value) }));
  };

  const manejarBlur = (e) => {
    const { name, value } = e.target;
    setErrores((prev) => ({ ...prev, [name]: validarCampo(name, value) }));
  };

  const manejarSubmit = async (e) => {
    e.preventDefault();
    setErrorApi('');

    const nuevosErrores = {
      nombres: validarCampo('nombres', valores.nombres),
      apellidos: validarCampo('apellidos', valores.apellidos),
      telefono: validarCampo('telefono', valores.telefono),
      correo: validarCampo('correo', valores.correo),
    };

    setErrores(nuevosErrores);

    const hayErrores = Object.values(nuevosErrores).some(Boolean);
    if (hayErrores) {
      setEstadoEnvio('errorFormulario');
      return;
    }

    setEnviando(true);
    try {
      await registrarCliente({
        nombres: valores.nombres.trim(),
        apellidos: valores.apellidos.trim(),
        telefono: valores.telefono.trim(),
        correo: valores.correo.trim(),
      });
      setValores({ nombres: '', apellidos: '', telefono: '', correo: '' });
      setErrores({});
      setEstadoEnvio('confirmacion');
    } catch (err) {
      setErrorApi(err.message || 'No se pudo registrar la solicitud.');
      setEstadoEnvio('');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main id="contenido-principal" className="contenido-pagina" data-pagina="formulario">
      <section className="intro-pagina">
        <p className="sobretitulo">CATALINA SHOES</p>
        <h1>{t.tituloFormulario}</h1>
        <p>{t.introFormulario}</p>
      </section>

      <section className="panel-formulario" aria-labelledby="encabezado-formulario">
        <h2 className="solo-lector" id="encabezado-formulario">
          {t.tituloFormulario}
        </h2>

        <form id="formulario-cliente" onSubmit={manejarSubmit} noValidate>
          <div className="campo-formulario">
            <label htmlFor="nombres">
              <span>{t.nombres}</span> <span aria-hidden="true">*</span>
            </label>
            <input
              id="nombres"
              name="nombres"
              type="text"
              autoComplete="given-name"
              required
              value={valores.nombres}
              onChange={manejarCambio}
              onBlur={manejarBlur}
              aria-invalid={Boolean(errores.nombres)}
              aria-describedby="error-nombres"
            />
            <span className="error-campo" id="error-nombres">
              {errores.nombres ? t[errores.nombres] : ''}
            </span>
          </div>

          <div className="campo-formulario">
            <label htmlFor="apellidos">
              <span>{t.apellidos}</span> <span aria-hidden="true">*</span>
            </label>
            <input
              id="apellidos"
              name="apellidos"
              type="text"
              autoComplete="family-name"
              required
              value={valores.apellidos}
              onChange={manejarCambio}
              onBlur={manejarBlur}
              aria-invalid={Boolean(errores.apellidos)}
              aria-describedby="error-apellidos"
            />
            <span className="error-campo" id="error-apellidos">
              {errores.apellidos ? t[errores.apellidos] : ''}
            </span>
          </div>

          <div className="campo-formulario">
            <label htmlFor="telefono">
              <span>{t.telefono}</span> <span aria-hidden="true">*</span>
            </label>
            <input
              id="telefono"
              name="telefono"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              pattern="[0-9]{9}"
              minLength="9"
              maxLength="9"
              required
              value={valores.telefono}
              onChange={manejarCambio}
              onBlur={manejarBlur}
              aria-invalid={Boolean(errores.telefono)}
              aria-describedby="ayuda-telefono error-telefono"
            />
            <small id="ayuda-telefono">{t.ayudaTelefono}</small>
            <span className="error-campo" id="error-telefono">
              {errores.telefono ? t[errores.telefono] : ''}
            </span>
          </div>

          <div className="campo-formulario">
            <label htmlFor="correo">
              <span>{t.correo}</span> <span aria-hidden="true">*</span>
            </label>
            <input
              id="correo"
              name="correo"
              type="email"
              autoComplete="email"
              required
              value={valores.correo}
              onChange={manejarCambio}
              onBlur={manejarBlur}
              aria-invalid={Boolean(errores.correo)}
              aria-describedby="error-correo"
            />
            <span className="error-campo" id="error-correo">
              {errores.correo ? t[errores.correo] : ''}
            </span>
          </div>

          <p className="nota-obligatorios">
            * <span>{t.obligatorio}</span>
          </p>

          <button className="boton boton-principal envio-formulario" type="submit" disabled={enviando}>
            {enviando ? 'Enviando...' : t.enviar}
          </button>

          <p
            className={`estado-formulario ${errorApi ? 'error-campo' : ''}`}
            id="estado-formulario"
            role="status"
            aria-live="polite"
            aria-atomic="true"
          >
            {errorApi || (estadoEnvio ? t[estadoEnvio] : '')}
          </p>
        </form>
      </section>
    </main>
  );
}
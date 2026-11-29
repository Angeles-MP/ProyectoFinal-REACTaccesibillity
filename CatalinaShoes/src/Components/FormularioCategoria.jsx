import { useOutletContext } from 'react-router-dom';
import { useState } from 'react';

export default function FormularioCategoria({
  categoriaEditar = null,
  categoriasExistentes = [],
  guardando = false,
  onGuardar,
  onCancelarEdicion,
}) {
  const { t } = useOutletContext();
  const [valores, setValores] = useState(() => ({
    name: categoriaEditar?.name || '',
    description: categoriaEditar?.description || '',
  }));
  const [errores, setErrores] = useState({});

  const validarCampo = (campo, valor) => {
    const limpio = valor.trim();
    if (campo === 'name') {
      if (!limpio || limpio.length < 3) return t.ui111;
      const duplicado = categoriasExistentes.some(
        (cat) =>
          (cat.name || '').toLowerCase() === limpio.toLowerCase() &&
          String(cat.id) !== String(categoriaEditar?.id || '')
      );
      if (duplicado) return t.ui112;
      return '';
    }
    if (campo === 'description') {
      if (!limpio || limpio.length < 8) return t.ui113;
      return '';
    }
    return '';
  };

  const manejarCambio = (e) => {
    const { name, value } = e.target;
    setValores((prev) => ({ ...prev, [name]: value }));
    setErrores((prev) => ({ ...prev, [name]: validarCampo(name, value) }));
  };

  const manejarSubmit = async (e) => {
    e.preventDefault();
    const nuevosErrores = {
      name: validarCampo('name', valores.name),
      description: validarCampo('description', valores.description),
    };
    setErrores(nuevosErrores);

    if (Object.values(nuevosErrores).some(Boolean)) return;

    const payload = {
      ...(categoriaEditar ? categoriaEditar : {}),
      name: valores.name.trim(),
      description: valores.description.trim(),
    };

    const ok = await onGuardar(payload);
    if (ok && !categoriaEditar) {
      setValores({ name: '', description: '' });
      setErrores({});
    }
  };

  return (
    <form className="formulario-gestion" onSubmit={manejarSubmit} noValidate>
      <div className="cabecera-formulario-gestion">
        <h2>{categoriaEditar ? t.editarCategoria.replace('{nombre}', categoriaEditar.name) : t.ui43}</h2>
        {categoriaEditar && (
          <button type="button" className="boton boton-discreto boton-pequeno" onClick={onCancelarEdicion}>
            {t.ui38}
          </button>
        )}
      </div>

      <div className="campo-formulario">
        <label htmlFor="cat-name">
          {t.ui39} <span aria-hidden="true">*</span>
        </label>
        <input
          id="cat-name"
          name="name"
          type="text"
          placeholder={t.ui44}
          value={valores.name}
          onChange={manejarCambio}
          aria-invalid={Boolean(errores.name)}
        />
        <span className="error-campo">{errores.name || ''}</span>
      </div>

      <div className="campo-formulario">
        <label htmlFor="cat-description">
          {t.ui40} <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="cat-description"
          name="description"
          rows="3"
          placeholder={t.ui45}
          value={valores.description}
          onChange={manejarCambio}
          aria-invalid={Boolean(errores.description)}
        />
        <span className="error-campo">{errores.description || ''}</span>
      </div>

      <div className="acciones-formulario-gestion">
        <button type="submit" className="boton boton-principal" disabled={guardando}>
          {guardando
            ? t.ui63
            : categoriaEditar
              ? t.ui41
              : t.ui42}
        </button>
      </div>
    </form>
  );
}

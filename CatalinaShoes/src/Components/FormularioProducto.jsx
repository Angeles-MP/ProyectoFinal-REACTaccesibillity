import { useOutletContext } from 'react-router-dom';
import { useState } from 'react';

const IMAGENES_PREDEFINIDAS = [
  { label: 'Nike Air Max 90', valor: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800' },
  { label: 'Adidas Ultra Boost', valor: 'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=800' },
  { label: 'Converse All Star', valor: 'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=800' },
  { label: 'New Balance 990v5', valor: 'https://images.unsplash.com/photo-1539185441755-769473a23570?w=800' },
  { label: 'Timberland Boots', valor: 'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?w=800' },
  { label: 'Botines locales', valor: '/media/Imagenes/botines.jpg' },
  { label: 'Zapatillas locales', valor: '/media/Imagenes/zapatillas.jpg' },
];

const crearEstadoInicial = (productoEditar, categorias) =>
  productoEditar
    ? {
        name: productoEditar.name || '',
        brand: productoEditar.brand || '',
        category: productoEditar.category ? String(productoEditar.category) : '',
        gender: productoEditar.gender || 'unisex',
        price: productoEditar.price !== undefined ? String(productoEditar.price) : '',
        stock: productoEditar.stock !== undefined ? String(productoEditar.stock) : '10',
        sizes: Array.isArray(productoEditar.sizes)
          ? productoEditar.sizes.join(', ')
          : '37, 38, 39, 40, 41',
        colors: Array.isArray(productoEditar.colors)
          ? productoEditar.colors.join(', ')
          : 'black, white',
        image:
          productoEditar.image ||
          'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
        alt: productoEditar.alt || '',
        description: productoEditar.description || '',
        destacado: Boolean(productoEditar.destacado),
      }
    : {
        name: '',
        brand: '',
        category: categorias[0]?.id ? String(categorias[0].id) : '',
        gender: 'unisex',
        price: '',
        stock: '12',
        sizes: '37, 38, 39, 40, 41',
        colors: 'black, white',
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800',
        alt: '',
        description: '',
        destacado: false,
      };

export default function FormularioProducto({
  productoEditar = null,
  categorias = [],
  guardando = false,
  onGuardar,
  onCancelarEdicion,
}) {
  const { t } = useOutletContext();
  const [valores, setValores] = useState(() => crearEstadoInicial(productoEditar, categorias));
  const [errores, setErrores] = useState({});

  const categoriaActiva =
    valores.category || (categorias[0]?.id ? String(categorias[0].id) : '');

  const validarCampo = (nombreCampo, valor) => {
    const limpio = typeof valor === 'string' ? valor.trim() : valor;
    switch (nombreCampo) {
      case 'name':
        if (!limpio || limpio.length < 3) return t.ui111;
        return '';
      case 'brand':
        if (!limpio || limpio.length < 2) return t.ui114;
        return '';
      case 'category':
        if (!limpio) return t.ui115;
        return '';
      case 'price': {
        const num = Number(limpio);
        if (!limpio || Number.isNaN(num) || num <= 0) return t.ui116;
        return '';
      }
      case 'stock': {
        const num = Number(limpio);
        if (limpio === '' || Number.isNaN(num) || !Number.isInteger(num) || num < 0) {
          return t.ui117;
        }
        return '';
      }
      case 'sizes': {
        const lista = String(limpio)
          .split(',')
          .map((t) => Number(t.trim()))
          .filter((n) => !Number.isNaN(n) && n >= 4 && n <= 48);
        if (lista.length === 0) return t.ui118;
        return '';
      }
      case 'colors':
        if (!limpio) return t.ui119;
        return '';
      case 'image':
        if (!limpio || (!limpio.startsWith('/') && !limpio.startsWith('http'))) {
          return t.ui120;
        }
        return '';
      case 'alt':
        if (!limpio || limpio.length < 5) return t.ui121;
        return '';
      case 'description':
        if (!limpio || limpio.length < 10) return t.ui122;
        return '';
      default:
        return '';
    }
  };

  const manejarCambio = (e) => {
    const { name, value, type, checked } = e.target;
    const nuevoValor = type === 'checkbox' ? checked : value;
    setValores((prev) => ({ ...prev, [name]: nuevoValor }));
    if (type !== 'checkbox') {
      setErrores((prev) => ({ ...prev, [name]: validarCampo(name, nuevoValor) }));
    }
  };

  const manejarSubmit = async (e) => {
    e.preventDefault();

    const valoresAValidar = { ...valores, category: categoriaActiva };
    const camposValidar = [
      'name',
      'brand',
      'category',
      'price',
      'stock',
      'sizes',
      'colors',
      'image',
      'alt',
      'description',
    ];

    const nuevosErrores = {};
    camposValidar.forEach((campo) => {
      const msg = validarCampo(campo, valoresAValidar[campo]);
      if (msg) nuevosErrores[campo] = msg;
    });

    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    const tallasNumericas = Array.from(
      new Set(
        valores.sizes
          .split(',')
          .map((t) => Number(t.trim()))
          .filter((n) => !Number.isNaN(n) && n >= 4 && n <= 48)
      )
    ).sort((a, b) => a - b);

    const coloresLista = valores.colors
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);

    const payload = {
      ...(productoEditar ? productoEditar : {}),
      name: valores.name.trim(),
      brand: valores.brand.trim(),
      category: categoriaActiva,
      gender: valores.gender,
      price: Number(Number(valores.price).toFixed(2)),
      stock: Number(valores.stock),
      sizes: tallasNumericas,
      colors: coloresLista,
      image: valores.image.trim(),
      alt: valores.alt.trim(),
      description: valores.description.trim(),
      destacado: Boolean(valores.destacado),
    };

    const ok = await onGuardar(payload);
    if (ok && !productoEditar) {
      setValores(crearEstadoInicial(null, categorias));
      setErrores({});
    }
  };

  return (
    <form className="formulario-gestion" onSubmit={manejarSubmit} noValidate>
      <div className="cabecera-formulario-gestion">
        <h2>{productoEditar ? t.editarZapato.replace('{nombre}', productoEditar.name) : t.ui46}</h2>
        {productoEditar && (
          <button type="button" className="boton boton-discreto boton-pequeno" onClick={onCancelarEdicion}>
            {t.ui38}
          </button>
        )}
      </div>

      <div className="grid-dos-columnas">
        <div className="campo-formulario">
          <label htmlFor="prod-name">
            {t.ui47} <span aria-hidden="true">*</span>
          </label>
          <input
            id="prod-name"
            name="name"
            type="text"
            placeholder={t.ui50}
            value={valores.name}
            onChange={manejarCambio}
            aria-invalid={Boolean(errores.name)}
          />
          <span className="error-campo">{errores.name || ''}</span>
        </div>

        <div className="campo-formulario">
          <label htmlFor="prod-brand">
            {t.ui48} <span aria-hidden="true">*</span>
          </label>
          <input
            id="prod-brand"
            name="brand"
            type="text"
            placeholder={t.ui51}
            value={valores.brand}
            onChange={manejarCambio}
            aria-invalid={Boolean(errores.brand)}
          />
          <span className="error-campo">{errores.brand || ''}</span>
        </div>

        <div className="campo-formulario">
          <label htmlFor="prod-category">
            {t.ui21} <span aria-hidden="true">*</span>
          </label>
          <select
            id="prod-category"
            name="category"
            value={categoriaActiva}
            onChange={manejarCambio}
            aria-invalid={Boolean(errores.category)}
          >
            <option value="">{t.ui31}</option>
            {categorias.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          <span className="error-campo">{errores.category || ''}</span>
        </div>

        <div className="campo-formulario">
          <label htmlFor="prod-gender">{t.ui24}</label>
          <select id="prod-gender" name="gender" value={valores.gender} onChange={manejarCambio}>
            <option value="unisex">Unisex</option>
            <option value="women">{t.ui25}</option>
            <option value="men">{t.ui26}</option>
          </select>
        </div>

        <div className="campo-formulario">
          <label htmlFor="prod-price">
            {t.ui52} <span aria-hidden="true">*</span>
          </label>
          <input
            id="prod-price"
            name="price"
            type="number"
            step="0.10"
            min="1"
            value={valores.price}
            onChange={manejarCambio}
            aria-invalid={Boolean(errores.price)}
          />
          <span className="error-campo">{errores.price || ''}</span>
        </div>

        <div className="campo-formulario">
          <label htmlFor="prod-stock">
            {t.ui53} <span aria-hidden="true">*</span>
          </label>
          <input
            id="prod-stock"
            name="stock"
            type="number"
            step="1"
            min="0"
            value={valores.stock}
            onChange={manejarCambio}
            aria-invalid={Boolean(errores.stock)}
          />
          <span className="error-campo">{errores.stock || ''}</span>
        </div>

        <div className="campo-formulario">
          <label htmlFor="prod-sizes">
            {t.ui54} <span aria-hidden="true">*</span>
          </label>
          <input
            id="prod-sizes"
            name="sizes"
            type="text"
            placeholder="37, 38, 39, 40, 41"
            value={valores.sizes}
            onChange={manejarCambio}
            aria-invalid={Boolean(errores.sizes)}
          />
          <span className="error-campo">{errores.sizes || ''}</span>
        </div>

        <div className="campo-formulario">
          <label htmlFor="prod-colors">
            {t.ui55} <span aria-hidden="true">*</span>
          </label>
          <input
            id="prod-colors"
            name="colors"
            type="text"
            placeholder="black, white, red"
            value={valores.colors}
            onChange={manejarCambio}
            aria-invalid={Boolean(errores.colors)}
          />
          <span className="error-campo">{errores.colors || ''}</span>
        </div>
      </div>

      <div className="grid-dos-columnas">
        <div className="campo-formulario">
          <label htmlFor="prod-imagen-galeria">{t.ui56}</label>
          <select
            id="prod-imagen-galeria"
            value={IMAGENES_PREDEFINIDAS.some((img) => img.valor === valores.image) ? valores.image : ''}
            onChange={(e) => {
              if (e.target.value) {
                setValores((prev) => ({ ...prev, image: e.target.value }));
                setErrores((prev) => ({ ...prev, image: '' }));
              }
            }}
          >
            <option value="">{t.ui57}</option>
            {IMAGENES_PREDEFINIDAS.map((img) => (
              <option key={img.valor} value={img.valor}>
                {img.label}
              </option>
            ))}
          </select>
        </div>

        <div className="campo-formulario">
          <label htmlFor="prod-image">
            {t.ui58} <span aria-hidden="true">*</span>
          </label>
          <input
            id="prod-image"
            name="image"
            type="text"
            value={valores.image}
            onChange={manejarCambio}
            aria-invalid={Boolean(errores.image)}
          />
          <span className="error-campo">{errores.image || ''}</span>
        </div>
      </div>

      <div className="campo-formulario">
        <label htmlFor="prod-alt">
          {t.ui59} <span aria-hidden="true">*</span>
        </label>
        <input
          id="prod-alt"
          name="alt"
          type="text"
          placeholder={t.ui60}
          value={valores.alt}
          onChange={manejarCambio}
          aria-invalid={Boolean(errores.alt)}
        />
        <span className="error-campo">{errores.alt || ''}</span>
      </div>

      <div className="campo-formulario">
        <label htmlFor="prod-description">
          {t.ui61} <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="prod-description"
          name="description"
          rows="3"
          value={valores.description}
          onChange={manejarCambio}
          aria-invalid={Boolean(errores.description)}
        />
        <span className="error-campo">{errores.description || ''}</span>
      </div>

      <label className="checkbox-destacado">
        <input
          type="checkbox"
          name="destacado"
          checked={valores.destacado}
          onChange={manejarCambio}
        />
        <span>{t.ui62}</span>
      </label>

      <div className="acciones-formulario-gestion">
        <button type="submit" className="boton boton-principal" disabled={guardando}>
          {guardando
            ? t.ui63
            : productoEditar
              ? t.ui64
              : t.ui65}
        </button>
      </div>
    </form>
  );
}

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
  const [valores, setValores] = useState(() => crearEstadoInicial(productoEditar, categorias));
  const [errores, setErrores] = useState({});

  const categoriaActiva =
    valores.category || (categorias[0]?.id ? String(categorias[0].id) : '');

  const validarCampo = (nombreCampo, valor) => {
    const limpio = typeof valor === 'string' ? valor.trim() : valor;
    switch (nombreCampo) {
      case 'name':
        if (!limpio || limpio.length < 3) return 'Ingresa un nombre de al menos 3 caracteres.';
        return '';
      case 'brand':
        if (!limpio || limpio.length < 2) return 'Ingresa la marca del calzado.';
        return '';
      case 'category':
        if (!limpio) return 'Selecciona una categoría válida.';
        return '';
      case 'price': {
        const num = Number(limpio);
        if (!limpio || Number.isNaN(num) || num <= 0) return 'El precio debe ser mayor a 0.';
        return '';
      }
      case 'stock': {
        const num = Number(limpio);
        if (limpio === '' || Number.isNaN(num) || !Number.isInteger(num) || num < 0) {
          return 'El stock debe ser un entero mayor o igual a 0.';
        }
        return '';
      }
      case 'sizes': {
        const lista = String(limpio)
          .split(',')
          .map((t) => Number(t.trim()))
          .filter((n) => !Number.isNaN(n) && n >= 4 && n <= 48);
        if (lista.length === 0) return 'Ingresa tallas válidas separadas por coma (ej. 37, 38, 39).';
        return '';
      }
      case 'colors':
        if (!limpio) return 'Indica al menos un color (ej. black, white).';
        return '';
      case 'image':
        if (!limpio || (!limpio.startsWith('/') && !limpio.startsWith('http'))) {
          return 'Ingresa una ruta local (/media/...) o URL válida.';
        }
        return '';
      case 'alt':
        if (!limpio || limpio.length < 5) return 'Describe la imagen para accesibilidad (mín. 5 caracteres).';
        return '';
      case 'description':
        if (!limpio || limpio.length < 10) return 'La descripción debe tener al menos 10 caracteres.';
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
        <h2>{productoEditar ? `Editar zapato: ${productoEditar.name}` : 'Registrar nuevo zapato'}</h2>
        {productoEditar && (
          <button type="button" className="boton boton-discreto boton-pequeno" onClick={onCancelarEdicion}>
            Cancelar edición
          </button>
        )}
      </div>

      <div className="grid-dos-columnas">
        <div className="campo-formulario">
          <label htmlFor="prod-name">
            Nombre del modelo <span aria-hidden="true">*</span>
          </label>
          <input
            id="prod-name"
            name="name"
            type="text"
            placeholder="Ej. Air Force 1"
            value={valores.name}
            onChange={manejarCambio}
            aria-invalid={Boolean(errores.name)}
          />
          <span className="error-campo">{errores.name || ''}</span>
        </div>

        <div className="campo-formulario">
          <label htmlFor="prod-brand">
            Marca <span aria-hidden="true">*</span>
          </label>
          <input
            id="prod-brand"
            name="brand"
            type="text"
            placeholder="Ej. Nike, Adidas, Puma"
            value={valores.brand}
            onChange={manejarCambio}
            aria-invalid={Boolean(errores.brand)}
          />
          <span className="error-campo">{errores.brand || ''}</span>
        </div>

        <div className="campo-formulario">
          <label htmlFor="prod-category">
            Categoría <span aria-hidden="true">*</span>
          </label>
          <select
            id="prod-category"
            name="category"
            value={categoriaActiva}
            onChange={manejarCambio}
            aria-invalid={Boolean(errores.category)}
          >
            <option value="">Selecciona una categoría</option>
            {categorias.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
          <span className="error-campo">{errores.category || ''}</span>
        </div>

        <div className="campo-formulario">
          <label htmlFor="prod-gender">Género</label>
          <select id="prod-gender" name="gender" value={valores.gender} onChange={manejarCambio}>
            <option value="unisex">Unisex</option>
            <option value="women">Mujer</option>
            <option value="men">Hombre</option>
          </select>
        </div>

        <div className="campo-formulario">
          <label htmlFor="prod-price">
            Precio (S/) <span aria-hidden="true">*</span>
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
            Stock (pares) <span aria-hidden="true">*</span>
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
            Tallas disponibles (coma) <span aria-hidden="true">*</span>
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
            Colores (separados por coma) <span aria-hidden="true">*</span>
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
          <label htmlFor="prod-imagen-galeria">Elegir imagen de referencia</label>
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
            <option value="">-- Personalizada o elegir galería --</option>
            {IMAGENES_PREDEFINIDAS.map((img) => (
              <option key={img.valor} value={img.valor}>
                {img.label}
              </option>
            ))}
          </select>
        </div>

        <div className="campo-formulario">
          <label htmlFor="prod-image">
            URL o ruta de imagen <span aria-hidden="true">*</span>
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
          Texto alternativo de la imagen (alt) <span aria-hidden="true">*</span>
        </label>
        <input
          id="prod-alt"
          name="alt"
          type="text"
          placeholder="Ej. Zapatillas urbanas Nike color blanco"
          value={valores.alt}
          onChange={manejarCambio}
          aria-invalid={Boolean(errores.alt)}
        />
        <span className="error-campo">{errores.alt || ''}</span>
      </div>

      <div className="campo-formulario">
        <label htmlFor="prod-description">
          Descripción detallada <span aria-hidden="true">*</span>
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
        <span>Mostrar como zapato destacado en el inicio</span>
      </label>

      <div className="acciones-formulario-gestion">
        <button type="submit" className="boton boton-principal" disabled={guardando}>
          {guardando
            ? 'Guardando...'
            : productoEditar
              ? 'Actualizar zapato'
              : 'Registrar zapato'}
        </button>
      </div>
    </form>
  );
}

import { apiRequest } from './apiConfig';

/**
 * Lista los zapatos registrados en cards.json, con filtros opcionales.
 */
export function obtenerProductos({ busqueda = '', categoria = '' } = {}) {
  const params = new URLSearchParams();
  if (busqueda.trim()) {
    params.set('q', busqueda.trim());
  }
  if (categoria) {
    params.set('category', categoria);
  }
  const query = params.toString();
  return apiRequest(`/shoes${query ? `?${query}` : ''}`);
}

/**
 * Obtiene el detalle de un zapato por su ID.
 */
export function obtenerProductoPorId(id) {
  return apiRequest(`/shoes/${encodeURIComponent(id)}`);
}

/**
 * Registra un nuevo zapato en la almacenamiento local.
 */
export function crearProducto(producto) {
  return apiRequest('/shoes', {
    method: 'POST',
    body: JSON.stringify(producto),
  });
}

/**
 * Actualiza los datos de un zapato existente.
 */
export function actualizarProducto(id, producto) {
  return apiRequest(`/shoes/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(producto),
  });
}

/**
 * Elimina un zapato de la almacenamiento local.
 */
export function eliminarProducto(id) {
  return apiRequest(`/shoes/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

export function obtenerNombreProducto(producto) {
  return producto?.name || '';
}

export function obtenerPrecioProducto(producto) {
  return Number(producto?.price ?? 0);
}

export function obtenerImagenProducto(producto) {
  return producto?.image || '/media/Imagenes/zapatillas.jpg';
}

export function obtenerAltProducto(producto) {
  return producto?.alt || producto?.name || '';
}

export function obtenerNombreCategoria(productoOrCategoria, categorias = []) {
  if (!productoOrCategoria) return '';

  if (typeof productoOrCategoria === 'object' && 'category' in productoOrCategoria) {
    const cat = categorias.find(
      (c) => String(c.id).toLowerCase() === String(productoOrCategoria.category).toLowerCase()
    );
    return cat?.name || productoOrCategoria.category || 'Sin categoría';
  }

  return productoOrCategoria.name || String(productoOrCategoria.id || 'Sin categoría');
}

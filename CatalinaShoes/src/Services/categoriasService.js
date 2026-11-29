import { apiRequest } from './apiConfig';

/**
 * Lista todas las categorías de calzado registradas en la API.
 */
export function obtenerCategorias() {
  return apiRequest('/categories');
}

/**
 * Registra una nueva categoría en la almacenamiento local.
 */
export function crearCategoria(categoria) {
  return apiRequest('/categories', {
    method: 'POST',
    body: JSON.stringify(categoria),
  });
}

/**
 * Actualiza una categoría existente.
 */
export function actualizarCategoria(id, categoria) {
  return apiRequest(`/categories/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(categoria),
  });
}

/**
 * Elimina una categoría de la almacenamiento local.
 */
export function eliminarCategoria(id) {
  return apiRequest(`/categories/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}

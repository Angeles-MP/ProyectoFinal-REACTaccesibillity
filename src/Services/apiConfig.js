export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

/**
 * Ejecuta solicitudes HTTP mediante Fetch hacia la API local shoe-store-api
 * y normaliza el manejo de respuestas y errores.
 */
export async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  let response;
  try {
    response = await fetch(url, config);
  } catch {
    throw new Error(
      'No se pudo conectar con la API local de zapatos (http://localhost:3001/api). Inicia el servidor con "npm run api" o "npm run dev".'
    );
  }

  if (!response.ok) {
    let detalle = '';
    try {
      const dataError = await response.json();
      detalle = dataError?.message || dataError?.error || '';
    } catch {
      detalle = response.statusText;
    }
    throw new Error(`Error HTTP ${response.status}${detalle ? `: ${detalle}` : ''}`);
  }

  if (response.status === 204) {
    return null;
  }

  return response.json();
}

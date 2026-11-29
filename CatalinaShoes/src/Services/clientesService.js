import { apiRequest } from './apiConfig';

/**
 * Registra una solicitud o cliente en el endpoint /clientes de la API local.
 */
export function registrarCliente(cliente) {
  return apiRequest('/clientes', {
    method: 'POST',
    body: JSON.stringify({
      ...cliente,
      fechaRegistro: new Date().toISOString(),
    }),
  });
}


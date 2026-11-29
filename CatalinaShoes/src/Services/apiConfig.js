export const API_BASE_URL = new URL('../Data/cards.json', import.meta.url).href;
const CLAVE = 'catalina-datos-locales-v1';

async function cargarDatos() {
  const guardado = localStorage.getItem(CLAVE);
  if (guardado) return JSON.parse(guardado);
  const respuesta = await fetch(API_BASE_URL);
  if (!respuesta.ok) throw new Error('No se pudo cargar cards.json');
  return respuesta.json();
}

// Adaptador local: GET mediante fetch inicial; cambios mediante localStorage.
export async function apiRequest(endpoint = '', options = {}) {
  const datos = await cargarDatos();
  const url = new URL(endpoint, 'http://local.invalid');
  const [recurso, id] = url.pathname.split('/').filter(Boolean).map(decodeURIComponent);
  const clave = { shoes: 'productos', categories: 'categorias', clientes: 'clientes' }[recurso];
  if (!clave) throw new Error('Recurso desconocido');
  const lista = datos[clave] ||= [];
  const metodo = (options.method || 'GET').toUpperCase();
  const indice = lista.findIndex(item => String(item.id) === String(id));
  if (metodo === 'GET') {
    if (id !== undefined) {
      if (indice < 0) throw new Error('Registro no encontrado');
      return lista[indice];
    }
    const q = (url.searchParams.get('q') || '').toLowerCase();
    const categoria = (url.searchParams.get('category') || '').toLowerCase();
    return lista.filter(item => (!q || [item.name, item.brand, item.description].some(v => String(v || '').toLowerCase().includes(q))) && (!categoria || String(item.category || '').toLowerCase() === categoria));
  }
  const cuerpo = options.body ? JSON.parse(options.body) : {};
  let resultado;
  if (metodo === 'POST') {
    let nuevoId = crypto.randomUUID();
    resultado = { ...cuerpo, id: nuevoId };
    lista.push(resultado);
  } else if (metodo === 'PUT' || metodo === 'DELETE') {
    if (indice < 0) throw new Error('Registro no encontrado');
    if (metodo === 'PUT') {
      resultado = { ...lista[indice], ...cuerpo, id: lista[indice].id };
      lista[indice] = resultado;
    } else {
      if (clave === 'categorias' && datos.productos.some(p => String(p.category) === String(id))) throw new Error('La categoría tiene productos asociados');
      resultado = lista.splice(indice, 1)[0];
    }
  } else throw new Error('Método no admitido');
  localStorage.setItem(CLAVE, JSON.stringify(datos));
  return resultado;
}

import { Suspense, lazy } from 'react';
import { Routes, Route } from 'react-router-dom';
import LayoutPrincipal from './Layout/LayoutPrincipal';
import './App.css';

const Inicio = lazy(() => import('./Pages/Inicio'));
const Nosotros = lazy(() => import('./Pages/Nosotros'));
const Catalogo = lazy(() => import('./Pages/Catalogo'));
const DetalleProducto = lazy(() => import('./Pages/DetalleProducto'));
const GestionProductos = lazy(() => import('./Pages/GestionProductos'));
const Categorias = lazy(() => import('./Pages/Categorias'));
const Carrito = lazy(() => import('./Pages/Carrito'));
const Formulario = lazy(() => import('./Pages/Formulario'));
const NoEncontrado = lazy(() => import('./Pages/NoEncontrado'));

export default function App() {
  return (
    <Suspense
      fallback={
        <div className="cargando-ruta" role="status" aria-live="polite">
          <span className="spinner-carga" aria-hidden="true"></span>
          <span>Cargando módulo...</span>
        </div>
      }
    >
      <Routes>
        <Route path="/" element={<LayoutPrincipal />}>
          <Route index element={<Inicio />} />
          <Route path="nosotros" element={<Nosotros />} />
          <Route path="catalogo" element={<Catalogo />} />
          <Route path="producto/:id" element={<DetalleProducto />} />
          <Route path="gestion" element={<GestionProductos />} />
          <Route path="categorias" element={<Categorias />} />
          <Route path="carrito" element={<Carrito />} />
          <Route path="formulario" element={<Formulario />} />
          <Route path="*" element={<NoEncontrado />} />
        </Route>
      </Routes>
    </Suspense>
  );
}

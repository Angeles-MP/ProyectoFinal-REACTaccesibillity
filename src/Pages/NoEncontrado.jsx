import { Link } from 'react-router-dom';

export default function NoEncontrado() {
  return (
    <main id="contenido-principal" className="contenido-pagina" data-pagina="no-encontrado">
      <section className="pagina-404">
        <p className="codigo-404">404</p>
        <h1>Página no encontrada</h1>
        <p>
          Lo sentimos, la ruta a la que intentas acceder no existe o fue movida dentro de Catalina Shoes.
        </p>
        <div className="acciones-404">
          <Link to="/" className="boton boton-principal">
            Volver al inicio
          </Link>
          <Link to="/catalogo" className="boton boton-contorno">
            Explorar catálogo
          </Link>
        </div>
      </section>
    </main>
  );
}


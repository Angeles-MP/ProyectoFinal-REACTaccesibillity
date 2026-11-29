import { useOutletContext } from 'react-router-dom';
import { Link } from 'react-router-dom';

export default function NoEncontrado() {
  const { t } = useOutletContext();
  return (
    <main id="contenido-principal" className="contenido-pagina" data-pagina="no-encontrado">
      <section className="pagina-404">
        <p className="codigo-404">404</p>
        <h1>{t.ui32}</h1>
        <p>
          {t.ui103}
        </p>
        <div className="acciones-404">
          <Link to="/" className="boton boton-principal">
            {t.ui104}
          </Link>
          <Link to="/catalogo" className="boton boton-contorno">
            {t.ui105}
          </Link>
        </div>
      </section>
    </main>
  );
}


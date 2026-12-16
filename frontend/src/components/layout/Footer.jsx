import Icon from '../ui/Icon';
import NavigationLink from './NavigationLink';

export default function Footer({ navigate, section }) {
  return (
    <>
      {/* La invitación a crear una tarjeta sobra dentro del propio editor de tarjetas. */}
      {section !== 'cards' && (
        <section className="creative-banner container">
          <span className="creative-icon">
            <Icon name="spark" size={34} />
          </span>
          <div>
            <h2>El siguiente gran proyecto empieza contigo.</h2>
            <p>Nosotros ponemos los materiales. Tú, la imaginación.</p>
          </div>
          <button className="button secondary" onClick={() => navigate('cards')}>
            Crea una tarjeta <Icon name="arrow" size={18} />
          </button>
        </section>
      )}
      <footer className="site-footer">
        <div className="container footer-top">
          <div>
            <span className="footer-brand">
              Papelería Karen<span>.</span>
            </span>
            <p>
              Ideas que toman forma.
              <br />
              Materiales para cada día, inspiración para todos.
            </p>
          </div>
          <div>
            <h3>Explora</h3>
            <NavigationLink section="catalog" navigate={navigate} />
            <NavigationLink section="favorites" navigate={navigate}>
              Mis favoritos
            </NavigationLink>
            <NavigationLink section="cards" navigate={navigate}>
              Tarjetas personalizadas
            </NavigationLink>
          </div>
          <div>
            <h3>Estamos cerca</h3>
            <NavigationLink section="contact" navigate={navigate}>
              Visítanos en Tláhuac
            </NavigationLink>
            <a href="mailto:papeleriakaren@gmail.com">papeleriakaren@gmail.com</a>
            <span>Recoge y paga en tienda</span>
          </div>
        </div>
        <div className="container footer-bottom">
          <span>© {new Date().getFullYear()} Papelería Karen</span>
          <span>Proyecto del TecNM · Campus Tláhuac</span>
          <span>Hecho con creatividad y cariño.</span>
        </div>
      </footer>
    </>
  );
}

import { useEffect, useState, useRef, lazy, Suspense } from 'react';
import { ShopProvider, useShop } from './store/ShopContext';
import { NoticeProvider } from './store/NoticeContext';
import { labels, adminSections, initialSection } from './navigation';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import Toast from './components/ui/Toast';
import ErrorBoundary from './components/ui/ErrorBoundary';
import Catalog from './pages/Catalog';
import AuthModal from './components/auth/AuthModal';
import './styles/App.css';

const Cart = lazy(() => import('./pages/Cart'));
const Orders = lazy(() => import('./pages/Orders'));
const Cards = lazy(() => import('./pages/Cards'));
const Contact = lazy(() => import('./pages/Contact'));
const Inventory = lazy(() => import('./pages/admin/Inventory'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard'));
const Users = lazy(() => import('./pages/admin/Users'));

function SectionContent({ section, navigate, search, setSearch }) {
  const { user, loading } = useShop();
  if (loading && section !== 'catalog')
    return (
      <div className="loading-state" role="status">
        Cargando tienda…
      </div>
    );
  switch (section) {
    case 'catalog':
    case 'favorites':
      return (
        <Catalog
          key={section}
          favoritesOnly={section === 'favorites'}
          search={search}
          setSearch={setSearch}
          navigate={navigate}
        />
      );
    case 'cart':
      return <Cart navigate={navigate} />;
    case 'orders':
      return <Orders key={user?.id || 'guest'} />;
    case 'cards':
      return <Cards />;
    case 'contact':
      return <Contact />;
    case 'inventory':
      return <Inventory />;
    case 'dashboard':
      return <Dashboard navigate={navigate} />;
    case 'users':
      return <Users />;
    default:
      return null;
  }
}

function Shop() {
  const { user, offline, refresh, authView, notify } = useShop();
  const [section, setSection] = useState(initialSection);
  const [search, setSearch] = useState('');
  const main = useRef(null);
  const firstRender = useRef(true);
  const focusAfterNavigation = useRef(true);
  const activeSection =
    adminSections.includes(section) && user?.tipo !== 'admin' ? 'catalog' : section;

  const navigate = (destination, { preserveSearch = false } = {}) => {
    focusAfterNavigation.current = !preserveSearch;
    window.location.hash = destination;
    setSection(destination);
    if (!preserveSearch) setSearch('');
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  useEffect(() => {
    const change = () => setSection(initialSection());
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);

  useEffect(() => {
    document.title = `${labels[activeSection]} · Papelería Karen`;
    if (!firstRender.current && focusAfterNavigation.current)
      main.current?.focus({ preventScroll: true });
    firstRender.current = false;
    focusAfterNavigation.current = true;
  }, [activeSection]);

  return (
    <div className="app-shell">
      <a
        className="skip-link"
        href="#main-content"
        onClick={event => {
          event.preventDefault();
          main.current?.focus();
          main.current?.scrollIntoView();
        }}
      >
        Saltar al contenido
      </a>
      <div className="announcement">
        <span>Un espacio para tus ideas.</span> Escuela, oficina y mucho más.
      </div>
      <Header section={activeSection} navigate={navigate} search={search} setSearch={setSearch} />
      {offline && (
        <div className="offline-banner container" role="status">
          <span>
            Vista de muestra: la tienda no está conectada. Los precios y existencias necesitan
            confirmación.
          </span>
          <button
            className="text-button"
            onClick={() => refresh().catch(error => notify(error.message, 'error'))}
          >
            Reconectar
          </button>
        </div>
      )}
      <main ref={main} id="main-content" className="container main-content" tabIndex={-1}>
        <Suspense
          fallback={
            <div className="loading-state" role="status">
              Preparando tu espacio…
            </div>
          }
        >
          <SectionContent
            section={activeSection}
            navigate={navigate}
            search={search}
            setSearch={setSearch}
          />
        </Suspense>
      </main>
      <Footer navigate={navigate} section={section} />
      {authView && <AuthModal />}
      <Toast navigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <NoticeProvider>
        <ShopProvider>
          <Shop />
        </ShopProvider>
      </NoticeProvider>
    </ErrorBoundary>
  );
}

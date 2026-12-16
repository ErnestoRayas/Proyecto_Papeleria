import { useEffect, useRef, useState } from 'react';
import { useShop } from '../../store/ShopContext';
import Icon from '../ui/Icon';
import NavigationLink from './NavigationLink';

export default function Header({ section, navigate, search, setSearch }) {
  const { user, logout, cartCount, setAuthView } = useShop();
  const [menuOpen, setMenuOpen] = useState(false);
  const header = useRef(null);
  const menuButton = useRef(null);
  const admin = user?.tipo === 'admin';
  const navItems = [
    'catalog',
    'cards',
    'contact',
    ...(user ? ['orders'] : []),
    ...(admin ? ['dashboard', 'inventory', 'users'] : [])
  ];
  const changeSection = destination => {
    setMenuOpen(false);
    navigate(destination);
  };

  useEffect(() => setMenuOpen(false), [section]);

  useEffect(() => {
    if (!menuOpen) return;
    const escape = event => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
    };
    const outside = event => {
      if (!header.current?.contains(event.target)) setMenuOpen(false);
    };
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', outside);
    return () => {
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', outside);
    };
  }, [menuOpen]);

  const submitSearch = event => {
    event.preventDefault();
    navigate('catalog', { preserveSearch: true });
    requestAnimationFrame(() =>
      document.getElementById('catalogo')?.scrollIntoView({ behavior: 'auto' })
    );
  };

  return (
    <header ref={header} className="site-header">
      <div className="header-top container">
        <NavigationLink
          section="catalog"
          navigate={changeSection}
          className="brand"
          aria-label="Papelería Karen, inicio"
        >
          <span className="brand-mark">
            k<span>✦</span>
          </span>
          <span>
            <strong>
              Karen<span className="brand-period">.</span>
            </strong>
            <small>PAPELERÍA & CREATIVIDAD</small>
          </span>
        </NavigationLink>
        <form className="header-search search-field" role="search" onSubmit={submitSearch}>
          <Icon name="search" />
          <input
            type="search"
            placeholder="Busca tu próxima idea…"
            aria-label="Buscar productos"
            value={search}
            onChange={event => {
              setSearch(event.target.value);
              if (!['catalog', 'favorites'].includes(section)) {
                navigate('catalog', { preserveSearch: true });
              }
            }}
          />
        </form>
        <div className="header-actions">
          <button
            className="account-button"
            aria-label={user ? `Cuenta de ${user.username}` : 'Mi cuenta'}
            onClick={() => (user ? changeSection('orders') : setAuthView('login'))}
          >
            <Icon name="user" />
            <span>{user ? user.username : 'Mi cuenta'}</span>
          </button>
          <button
            className={`icon-button ${section === 'favorites' ? 'active' : ''}`}
            onClick={() => changeSection('favorites')}
            aria-label="Mis favoritos"
          >
            <Icon name="heart" />
          </button>
          <button
            className="icon-button cart-button"
            onClick={() => changeSection('cart')}
            aria-label={`Ver carrito, ${cartCount} artículos`}
          >
            <Icon name="bag" />
            <span className="cart-count">{cartCount}</span>
          </button>
          <button
            ref={menuButton}
            className="icon-button mobile-menu-button"
            aria-expanded={menuOpen}
            aria-controls="main-navigation"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} />
          </button>
        </div>
      </div>
      <nav
        id="main-navigation"
        className={`main-navigation ${menuOpen ? 'is-open' : ''}`}
        aria-label="Navegación principal"
      >
        <div className="container nav-inner">
          <div className="nav-links">
            {navItems.map(item => (
              <NavigationLink
                key={item}
                section={item}
                navigate={changeSection}
                className={section === item ? 'selected' : ''}
                aria-current={section === item ? 'page' : undefined}
              />
            ))}
          </div>
          <div className="nav-meta">
            {user ? (
              <>
                <span className="status-pill">{admin ? 'Administración' : 'Cliente'}</span>
                <button
                  className="text-button"
                  onClick={async () => {
                    await logout();
                    setMenuOpen(false);
                  }}
                >
                  Cerrar sesión
                </button>
              </>
            ) : (
              <span>
                <Icon name="pin" size={15} /> Tu papelería en Tláhuac
              </span>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}

import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import '../../styles/components/header.css';

interface NavItem {
  label: string;
  path: string;
  children?: NavItem[];
}

const navItems: NavItem[] = [
  { label: 'Accueil', path: '/#home' },
  { label: 'À-Propos', path: '/#about' },
  { label: 'Tarifs', path: '/#pricing' },
  { label: 'Contact', path: '/#contact' },
];

interface HeaderProps {
  variant?: 'default' | 'style-two';
}

const Header: React.FC<HeaderProps> = ({ variant = 'default' }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 150);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location]);

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    // For hash links, check if we are on the base path
    if (path.includes('#')) {
      const basePath = path.split('#')[0];
      // If basePath is just '/', checks if we are on home.
      // But strictly speaking, "active" state for a section usually requires intersection observer.
      // For now, we just check generic path match.
      return location.pathname === (basePath || '/') && location.hash === '#' + path.split('#')[1];
    }
    return location.pathname.startsWith(path);
  };

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    setIsMobileMenuOpen(false); // Close mobile menu on click

    if (path.startsWith('/#')) {
      const targetId = path.substring(2); // Remove '/#'

      if (location.pathname === '/' || location.pathname === '') {
        // We are on home page, scroll smoothly
        const element = document.getElementById(targetId);
        if (element) {
          element.scrollIntoView({ behavior: 'smooth' });
          // Optionally update URL without reload
          window.history.pushState(null, '', `/#${targetId}`);
        }
      } else {
        // We are on another page, navigate to home then hash
        navigate(path);
        // Note: The smooth scroll on arrival depends on browser or a Layout effect. 
        // Standard navigation works for jumping.
      }
    } else {
      // Normal navigation
      navigate(path);
    }
  };

  const renderNavItem = (item: NavItem, level = 0) => {
    const hasChildren = item.children && item.children.length > 0;

    return (
      <li
        key={item.label}
        className={`${hasChildren ? 'dropdown' : ''} ${isActive(item.path) ? 'current' : ''}`}
        style={{ color: "#000" }}
      >
        {item.path === '#' ? (
          <a href="#" style={{ color: "#000" }} onClick={(e) => e.preventDefault()}>{item.label}</a>
        ) : (
          <a
            href={item.path}
            style={{ color: "#000", cursor: 'pointer' }}
            onClick={(e) => handleNavClick(e, item.path)}
          >
            {item.label}
          </a>
        )}
        {hasChildren && (
          <ul style={{ color: "#000" }}>
            {item.children!.map((child) => renderNavItem(child, level + 1))}
          </ul>
        )}
      </li>
    );
  };

  return (
    <>
      <header className={`main-header ${variant === 'style-two' ? 'header-style-two' : ''} ${isScrolled ? 'fixed-header' : ''}`}>
        {variant === 'style-two' && (
          <div className="shape" style={{ backgroundImage: 'url(/assets/images/shape/shape-5.png)' }}></div>
        )}

        {variant === 'default' && (
          <div className="header-top">
            <div className="top-inner">
              <ul className="info-list">
                <li><i className="icon-1"></i>Tous les jours de 8:00 à 00:00 </li>
                <li><i className="icon-2"></i><a href="mailto:contact@vamossport.net">contact@vamossport.net</a></li>
                <li><i className="icon-3"></i>Route de Teniour km 8, Sfax, Tunisie</li>
              </ul>
              <div className="header-info">
                <div className="search-toggler" onClick={() => setIsSearchOpen(true)}>
                  <i className="icon-4"></i>
                </div>
                <div className="login-box">
                  <Link to="/login">Connexion</Link>
                </div>
                <ul className="social-links">
                  <li>
                    <a href="https://www.facebook.com/profile.php?id=61567060381941" target="_blank" rel="noopener noreferrer">
                      <i className="fab fa-facebook-f"></i>
                    </a>
                  </li>
                  <li>
                    <a href="https://www.instagram.com/vamos.sport/" target="_blank" rel="noopener noreferrer">
                      <i className="fab fa-instagram"></i>
                    </a>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        )}

        <div className="header-lower">
          <div className="outer-box">
            {variant === 'style-two' && (
              <div className="menu-right-content">
                <div className="support-box">
                  <a href="tel:2395432170108"><i className="icon-5"></i> (239)-543-217-0108</a>
                </div>
              </div>
            )}

            <div className="left-column">
              {variant === 'default' && (
                <figure className="logo-box" style={{ paddingRight: '30px', display: 'none' }}>
                  <Link to="/"><img src="/logo.png" alt="Vamos" /></Link>
                </figure>
              )}

              <div className="menu-area">
                <div className="mobile-nav-toggler" onClick={() => setIsMobileMenuOpen(true)}>
                  <i className="icon-bar"></i>
                  <i className="icon-bar"></i>
                  <i className="icon-bar"></i>
                </div>

                <nav className="main-menu">
                  <ul className="navigation">
                    {variant === 'style-two' && navItems.slice(0, 3).map((item) => renderNavItem(item))}
                    {variant === 'style-two' && (
                      <li>
                        <figure className="logo-box" style={{ paddingRight: '30px', paddingLeft: '30px' }}>
                          <Link to="/"><img src="/logo.png" alt="Vamos" /></Link>
                        </figure>
                      </li>
                    )}
                    {variant === 'style-two' && navItems.slice(3).map((item) => renderNavItem(item))}
                    {variant === 'default' && (
                      <li style={{ padding: '0', marginRight: '30px', display: 'flex', alignItems: 'center' }}>
                        <Link to="/"><img src="/logo.png" alt="Vamos" style={{ maxHeight: '70px' }} /></Link>
                      </li>
                    )}

                    {variant === 'default' && navItems.map((item) => renderNavItem(item))}
                  </ul>
                </nav>
              </div>
            </div>

            {/* <div className="menu-right-content">
              {variant === 'default' && (
                <div className="support-box">
                  <a href="tel:2395432170108"><i className="icon-5"></i> (239)-543-217-0108</a>
                </div>
              )}
              <div className="btn-box">
                <Link to="/" className="theme-btn btn-one">Book A Visit</Link>
              </div>
            </div> */}
          </div>
        </div>
      </header>

      {/* Mobile Menu */}
      <div className={`mobile-menu ${isMobileMenuOpen ? 'visible' : ''}`}>
        <div className="menu-backdrop" onClick={() => setIsMobileMenuOpen(false)}></div>
        <div className="close-btn" onClick={() => setIsMobileMenuOpen(false)}>
          <i className="fas fa-times"></i>
        </div>
        <nav className="menu-box">
          <div className="nav-logo">
            <Link to="/"><img src="/logo.png" alt="Vamos" /></Link>
          </div>
          <div className="menu-outer">
            <ul className="navigation">
              {navItems.map((item) => renderNavItem(item))}
            </ul>
          </div>
          <div className="contact-info">
            <h4>Contact</h4>
            <ul>
              <li>Route de Teniour km 8, Sfax, Tunisie</li>
              <li><a href="tel:+21698510150">+216 98 510 150</a></li>
              <li><a href="mailto:contact@vamossport.net">contact@vamossport.net</a></li>
            </ul>
          </div>
          <div className="mobile-login-btn" style={{ padding: '20px 0', textAlign: 'center' }}>
            <Link to="/login" className="theme-btn btn-one" style={{ width: '80%', display: 'inline-block' }}>Connexion</Link>
          </div>
        </nav>
      </div>

      {/* Search Popup */}
      {isSearchOpen && (
        <div className="search-popup popup-visible">
          <div className="popup-inner">
            <div className="upper-box">
              <figure className="logo-box">
                <Link to="/"><img src="/logo.png" alt="Vamos" /></Link>
              </figure>
              <div className="close-search" onClick={() => setIsSearchOpen(false)}>
                <span className="fas fa-times"></span>
              </div>
            </div>
            <div className="overlay-layer" onClick={() => setIsSearchOpen(false)}></div>
            <div className="auto-container">
              <div className="search-form">
                <form>
                  <div className="form-group">
                    <fieldset>
                      <input type="search" placeholder="Type your keyword and hit" required />
                      <button type="submit"><i className="icon-4"></i></button>
                    </fieldset>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Header;

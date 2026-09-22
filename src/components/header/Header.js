import { useEffect, useState } from 'react';
import { useRouter } from 'next/dist/client/router';
import { Navbar, Container, Nav, NavDropdown } from 'react-bootstrap';
import styles from './CustomHeader.module.css';
import useTranslation from 'next-translate/useTranslation';
import Link from 'next/link';

function Header() {
  const router = useRouter();
  const { t, lang } = useTranslation('common');
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const languages = [
    { code: 'en-US', name: 'English', flag: '🇺🇸' },
    { code: 'si-LK', name: 'Sinhala', flag: '🇱🇰' },
  ];

  const currentLanguage = languages.find((l) => l.code === lang);
  const links = [
    { href: '/aboutus', label: 'About Us' },
    { href: '/institute', label: 'Institute' },
    { href: '/education', label: 'Education' },
    { href: '/meditation', label: 'Meditation' },
    { href: '/newsandevents', label: 'News & Events' },
    { href: '/contactus', label: 'Contact Us' },
  ];
  const isActive = (href) => router.asPath === href || router.asPath.startsWith(href + '/');

  return (
    <div className={`${styles.navBarContainer} ${scrolled ? styles.scrolled : ''}`}>
      <Navbar collapseOnSelect expand="xl" className={styles.navBarTop}>
        <Container fluid className={styles.inner}>
          <Navbar.Brand className={styles.custBrand} onClick={() => router.push('/')}>
            <div className={styles.headerContainer}>
              <div className={styles.logoWrap}>
                <img src="/IIT-1.png" className={styles.bannerImage} alt="IIT" />
              </div>
              <div className={styles.bannerText}>
                <div className={styles.title}>International Institute of Theravada</div>
                <div className={styles.subtitle}>Karuwalagaswewa · Sri Lanka</div>
              </div>
            </div>
          </Navbar.Brand>
          <Navbar.Toggle aria-controls="responsive-navbar-nav" className={styles.navToggle}>
            <span className={styles.burger} />
          </Navbar.Toggle>

          <Navbar.Collapse id="responsive-navbar-nav" className="justify-content-end">
            <Nav className={styles.navItems}>
              {links.map((l) => (
                <Nav.Link
                  key={l.href}
                  onClick={() => router.push(l.href)}
                  className={`${styles.navLink} ${isActive(l.href) ? styles.active : ''}`}
                >
                  {l.label}
                </Nav.Link>
              ))}
              <Nav.Link onClick={() => router.push('/howtosupport')} className={styles.supportWrap}>
                <span className={styles.supportButton}>How To Support →</span>
              </Nav.Link>
              <NavDropdown title={<span>{currentLanguage?.flag || '🌐'}</span>} id="collasible-nav-dropdown" className={styles.lang}>
                {languages.map((language) => (
                  <Link href={router.asPath} locale={language.code} key={language.code} passHref>
                    <NavDropdown.Item>
                      {language.flag} {language.name}
                    </NavDropdown.Item>
                  </Link>
                ))}
              </NavDropdown>
            </Nav>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </div>
  );
}

export default Header;

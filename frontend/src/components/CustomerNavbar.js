import React, { useContext, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Home, User, Menu, X, BookOpen, ArrowRight, ChevronDown, LogOut, Sparkles } from 'lucide-react';

const navLinks = [
  { label: 'Home', href: '/', Icon: Home },
  { label: 'Book Service', href: '/customer/book', Icon: BookOpen },
  { label: 'My Profile', href: '/customer/profile', Icon: User },
];

const CustomerNavbar = () => {
  const { user, logout } = useContext(AuthContext);
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setAccountOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className={`customer-nav-shell${open ? ' is-open' : ''}`}>
      <div className={`customer-nav customer-nav--creative${open ? ' is-open' : ''}`}>
        <div className="customer-nav__brand">
          <Link to="/" className="customer-nav__logo-link" onClick={() => setOpen(false)}>
            <img src="/logo.jpeg" alt="Prime AutoCare Pvt Ltd." className="customer-nav__logo-mark" />
            <div className="customer-nav__brand-copy">
              <div className="customer-nav__logo">Prime AutoCare Pvt Ltd.</div>
              <div className="customer-nav__tagline">Service clarity for every driver</div>
            </div>
          </Link>
        </div>

        <button
          className="customer-nav__mobile-toggle"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>

        <nav className="customer-nav__links" role="navigation">
          {navLinks.map((link) => {
            const Icon = link.Icon;
            const isActive =
              link.href === '/'
                ? location.pathname === '/'
                : location.pathname === link.href || location.pathname.startsWith(`${link.href}/`);
            return (
              <Link
                key={link.label}
                to={link.href}
                onClick={() => {
                  setOpen(false);
                  setAccountOpen(false);
                }}
                className={`customer-nav__link${isActive ? ' active' : ''}`}
              >
                <Icon size={16} />
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="customer-nav__actions">
          <div className="customer-nav__cta">
            {user ? (
              <Link
                className="hero-cta customer-nav__book"
                to="/customer/book"
                onClick={() => {
                  setOpen(false);
                  setAccountOpen(false);
                }}
              >
                <BookOpen size={16} />
                <span>Book a service</span>
                <ArrowRight size={15} />
              </Link>
            ) : (
              <Link
                className="hero-cta customer-nav__book customer-nav__book--signup"
                to="/customer/register"
                onClick={() => {
                  setOpen(false);
                  setAccountOpen(false);
                }}
              >
                <Sparkles size={16} />
                <span>Create profile</span>
                <ArrowRight size={15} />
              </Link>
            )}
          </div>

          <div className="customer-account" ref={accountRef}>
            {user ? (
              <>
                <button
                  type="button"
                  className={`customer-account__trigger${accountOpen ? ' is-open' : ''}`}
                  onClick={() => setAccountOpen((value) => !value)}
                  aria-label="Open account menu"
                >
                  <span className="customer-account__avatar">
                    <User size={16} />
                  </span>
                  <ChevronDown size={15} />
                </button>
                {accountOpen && (
                  <div className="customer-account__menu">
                    <div className="customer-account__details">
                      <strong>{`${user.firstName || ''} ${user.lastName || ''}`.trim() || 'Customer'}</strong>
                      <span>{user.email}</span>
                    </div>
                    <Link
                      to="/customer/profile"
                      className="customer-account__item"
                      onClick={() => {
                        setAccountOpen(false);
                        setOpen(false);
                      }}
                    >
                      <User size={15} />
                      <span>My Profile</span>
                    </Link>
                    <button
                      type="button"
                      className="customer-account__item customer-account__item--button"
                      onClick={() => {
                        setAccountOpen(false);
                        logout();
                      }}
                    >
                      <LogOut size={15} />
                      <span>Sign out</span>
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="customer-nav__guest-links">
                <Link
                  className="text-link"
                  to="/customer/login"
                  onClick={() => {
                    setOpen(false);
                    setAccountOpen(false);
                  }}
                >
                  Customer login
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default CustomerNavbar;

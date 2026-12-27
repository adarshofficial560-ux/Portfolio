import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { Moon, Sun } from 'lucide-react';
import { AK_LOGO_DATA_URI } from '../assets/logo';
import { useAppState, useContentReady } from '../lib/appState';
import { scrollToBottom, scrollToTop } from '../lib/scroll';
import { NAV_ITEMS, type NavItem } from './NavData';
import { RollingText } from './TextPrimitives';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export const Navbar: React.FC<{ variant?: 'light' | 'dark' }> = ({ variant = 'light' }) => {
  const ready = useContentReady();
  const { theme, toggleTheme } = useAppState();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const handleLinkClick = (e: React.MouseEvent, item: NavItem) => {
    setOpen(false);
    if (item.scrollsToContact) {
      e.preventDefault();
      scrollToBottom();
    } else if (item.to === pathname || (item.to === '/' && pathname === '/home')) {
      scrollToTop();
    }
  };

  const renderLink = (item: NavItem, label: React.ReactNode) => {
    if (item.scrollsToContact) {
      return (
        <a href={item.to} onClick={(e) => handleLinkClick(e, item)}>
          {label}
        </a>
      );
    }
    return (
      <NavLink
        to={item.to}
        end={item.to === '/'}
        onClick={(e) => handleLinkClick(e, item)}
        className={({ isActive }) =>
          isActive || (item.to === '/' && pathname === '/home') ? 'is-active' : undefined
        }
      >
        {label}
      </NavLink>
    );
  };

  const effectiveVariant = theme === 'light' ? 'dark' : variant;

  return (
    <nav className={`navbar navbar--${effectiveVariant}`}>
      <motion.div
        className="navbar__logo"
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: ready ? 1 : 0, scale: ready ? 1 : 0.8 }}
        transition={{ duration: 0.6, ease: EASE_OUT_EXPO, delay: 0.2 }}
      >
        <Link
          to="/"
          aria-label="Adarsh Kumar - Home"
          onClick={() => (pathname === '/' || pathname === '/home') && scrollToTop()}
        >
          <img
            src={AK_LOGO_DATA_URI}
            alt="Adarsh Kumar Logo - AK"
            data-logo-anchor="nav"
          />
        </Link>
      </motion.div>

      <div className="navbar__right">
        <ul className="navbar__menu navbar__menu--desktop">
          {NAV_ITEMS.map((item, idx) => (
            <motion.li
              key={item.text}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: ready ? 1 : 0, scale: ready ? 1 : 0.8 }}
              transition={{ duration: 0.6, ease: EASE_OUT_EXPO, delay: 0.4 + idx * 0.1 }}
            >
              {renderLink(item, <RollingText text={item.text} />)}
            </motion.li>
          ))}
        </ul>

        <motion.button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: ready ? 1 : 0, scale: ready ? 1 : 0.8 }}
          transition={{ duration: 0.6, ease: EASE_OUT_EXPO, delay: 0.75 }}
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          data-cursor={theme === 'light' ? 'Dark' : 'Light'}
        >
          {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
        </motion.button>
      </div>

      {createPortal(
        <div className={`navbar-portal navbar--${effectiveVariant}`}>
          <motion.button
            className={`navbar__hamburger ${open ? 'navbar__hamburger--open' : ''}`}
            onClick={() => setOpen(!open)}
            initial={{ opacity: 0 }}
            animate={{ opacity: ready ? 1 : 0 }}
            transition={{ duration: 0.6, ease: EASE_OUT_EXPO, delay: 0.6 }}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            <span />
            <span />
            <span />
          </motion.button>

          <motion.div
            className={`navbar__mobile-menu ${open ? 'navbar__mobile-menu--open' : ''}`}
            initial={{ opacity: 0, y: '-100%' }}
            animate={{ opacity: open ? 1 : 0, y: open ? 0 : '-100%' }}
            transition={{ duration: 0.4, ease: EASE_OUT_EXPO }}
          >
            <ul className="navbar__menu navbar__menu--mobile">
              {NAV_ITEMS.map((item, idx) => (
                <motion.li
                  key={item.text}
                  initial={{ opacity: 0, y: -20 }}
                  animate={{ opacity: open ? 1 : 0, y: open ? 0 : -20 }}
                  transition={{
                    duration: 0.3,
                    delay: open ? 0.1 + idx * 0.05 : 0,
                    ease: EASE_OUT_EXPO,
                  }}
                >
                  {renderLink(item, item.text)}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        </div>,
        document.body
      )}
    </nav>
  );
};

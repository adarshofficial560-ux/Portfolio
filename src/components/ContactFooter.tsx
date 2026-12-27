import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AK_LOGO_DATA_URI } from '../assets/logo';
import { useAppState } from '../lib/appState';
import { scrollToBottom, scrollToTop } from '../lib/scroll';
import { NAV_ITEMS, NEXT_PAGE_MAP, SOCIAL_LINKS } from './NavData';
import { RollingText } from './TextPrimitives';

const EMAIL = '125bt0021@nitrkl.ac.in';

const toTitleCase = (s: string) => s.charAt(0) + s.slice(1).toLowerCase();

export const ContactFooter: React.FC<{ revealed: boolean }> = ({ revealed }) => {
  const { pathname } = useLocation();
  const { transitionPhase } = useAppState();
  const [activePath, setActivePath] = useState(pathname);
  const [copied, setCopied] = useState(false);

  if (transitionPhase === 'reveal' && activePath !== pathname) {
    setActivePath(pathname);
  }

  const normalized = activePath.replace(/\/$/, '') || '/';
  const nextPage = NEXT_PAGE_MAP[normalized] ?? NEXT_PAGE_MAP['/work'];

  const headlineRef = useRef<HTMLAnchorElement>(null);
  const [headlineShown, setHeadlineShown] = useState(false);

  useEffect(() => {
    if (headlineShown || !revealed) return;
    const check = () => {
      const linkRect = headlineRef.current?.getBoundingClientRect();
      const mainRect = document.querySelector('.layout__main')?.getBoundingClientRect();
      if (linkRect && mainRect && mainRect.bottom < linkRect.top + linkRect.height * 0.4) {
        setHeadlineShown(true);
      }
    };
    check();
    window.addEventListener('scroll', check, { passive: true });
    return () => window.removeEventListener('scroll', check);
  }, [revealed, headlineShown]);

  const handleCopyEmail = (e: React.MouseEvent) => {
    if (navigator.clipboard) {
      e.preventDefault();
      navigator.clipboard.writeText(EMAIL).then(() => {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2000);
      });
    }
  };

  return (
    <section
      className="contact"
      id="contact"
      style={{ visibility: revealed ? 'visible' : 'hidden' }}
      aria-label="Contact Adarsh Kumar"
    >
      <div className="contact__container">
        <p className="contact__lead">
          Have an idea, a product to build, or a team that needs a shipper?{' '}
          <span className="serif">Say hi.</span>
        </p>

        <div className="contact__headline">
          <a
            href={`mailto:${EMAIL}`}
            ref={headlineRef}
            className="contact__big"
            data-cursor="Say Hi"
          >
            <RollingText text="LET'S TALK" staggerDelay={0.03} appear={headlineShown} />
          </a>

          {nextPage && (
            <Link to={nextPage.to} className="contact__next" data-cursor="Next">
              <span className="contact__label">Next page</span>
              <span className="contact__next-name">
                <RollingText text={`${nextPage.text.toUpperCase()} →`} staggerDelay={0.02} />
              </span>
            </Link>
          )}
        </div>

        <div className="contact__grid">
          <div className="contact__col">
            <span className="contact__label">
              Email {copied ? '· Copied to clipboard ✓' : '· Click to copy'}
            </span>
            <a
              href={`mailto:${EMAIL}`}
              onClick={handleCopyEmail}
              className="contact__email"
              data-cursor={copied ? 'Copied!' : 'Copy'}
            >
              <RollingText text={EMAIL} staggerDelay={0.01} />
            </a>
          </div>

          <div className="contact__col">
            <span className="contact__label">Links</span>
            <ul>
              {SOCIAL_LINKS.map((s) => (
                <li key={s.text}>
                  {s.internal ? (
                    <Link to={s.href}>
                      <RollingText text={s.text} />
                    </Link>
                  ) : (
                    <a href={s.href} target="_blank" rel="noopener noreferrer">
                      <RollingText text={s.text} />
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>

          <div className="contact__col">
            <span className="contact__label">Menu</span>
            <ul>
              {NAV_ITEMS.map((item) => (
                <li key={item.text}>
                  {item.scrollsToContact ? (
                    <a
                      href={item.to}
                      onClick={(e) => {
                        e.preventDefault();
                        scrollToBottom();
                      }}
                    >
                      <RollingText text={toTitleCase(item.text)} />
                    </a>
                  ) : (
                    <Link to={item.to}>
                      <RollingText text={toTitleCase(item.text)} />
                    </Link>
                  )}
                </li>
              ))}
              <li>
                <Link to="/work">
                  <RollingText text="Work" />
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="contact__footer">
          <img
            src={AK_LOGO_DATA_URI}
            alt="AK"
            className="contact__logo"
            data-logo-anchor="footer"
          />
          <span>© {new Date().getFullYear()} Adarsh Kumar · Built &amp; Shipped</span>
          <a
            href="#"
            className="contact__top"
            onClick={(e) => {
              e.preventDefault();
              scrollToTop();
            }}
          >
            <RollingText text="Back to top ↑" />
          </a>
        </div>
      </div>
    </section>
  );
};

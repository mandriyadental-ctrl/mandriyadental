import React, { useEffect, useId, useRef, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion';
import { CLINIC_CONFIG } from '../data/config';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { IconArrowUpRight } from './PremiumIcons';
import type { PreloaderPhase } from './Preloader';

interface NavbarProps {
  onBookClick: () => void;
  onNavigate: (href: string) => void;
  preloaderPhase?: PreloaderPhase;
  reducedMotion?: boolean;
}

function getSectionElementByHref(href: string): HTMLElement | null {
  if (!href.startsWith('#')) return null;
  const id = href.slice(1);
  return id ? document.getElementById(id) : null;
}

export const Navbar: React.FC<NavbarProps> = ({
  onBookClick,
  onNavigate,
  preloaderPhase = 'done',
  reducedMotion: reducedMotionProp,
}) => {
  const systemReducedMotion = useReducedMotion();
  const reducedMotion = reducedMotionProp ?? systemReducedMotion;
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>(CLINIC_CONFIG.navLinks[0].href);
  const scrollSpyLockUntilRef = useRef(0);
  const headerRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const mobileMenuId = useId();

  useEffect(() => {
    const sections = CLINIC_CONFIG.navLinks.map((link) => ({
      href: link.href,
      el: getSectionElementByHref(link.href),
    }));

    let rafId = 0;

    const updateActiveSection = () => {
      rafId = 0;
      const scrollY = window.scrollY;
      setScrolled(scrollY > 24);

      if (Date.now() < scrollSpyLockUntilRef.current) return;

      if (scrollY < 40) {
        setActiveSection('#home');
        return;
      }

      const nearBottom =
        window.innerHeight + scrollY >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        setActiveSection(CLINIC_CONFIG.navLinks[CLINIC_CONFIG.navLinks.length - 1].href);
        return;
      }

      const headerHeight = headerRef.current?.getBoundingClientRect().height ?? 80;
      const probeY = headerHeight + 120;

      let current: string = CLINIC_CONFIG.navLinks[0].href;
      for (const item of sections) {
        const sectionEl = item.el ?? getSectionElementByHref(item.href);
        if (sectionEl && sectionEl.getBoundingClientRect().top <= probeY) {
          current = item.href;
        }
      }
      setActiveSection(current);
    };

    const onScroll = () => {
      if (rafId !== 0) return;
      rafId = window.requestAnimationFrame(updateActiveSection);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    updateActiveSection();
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  // Close mobile dropdown on Escape or outside click
  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        menuButtonRef.current?.focus({ preventScroll: true });
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [mobileOpen]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    scrollSpyLockUntilRef.current = Date.now() + 900;
    setActiveSection(href);
    setMobileOpen(false);
    onNavigate(href);
  };

  const isPreloading = preloaderPhase !== 'done';
  const showBarShell = preloaderPhase !== 'counting';
  const showNavContent = preloaderPhase === 'landed' || preloaderPhase === 'done';

  return (
    <header
      ref={headerRef}
      className={`sticky top-0 w-full px-3 pt-3 pb-2 sm:px-5 sm:pt-4 sm:pb-3 ${
        isPreloading ? 'z-[100]' : 'z-50'
      }`}
    >
      <motion.nav
        aria-label="Primary navigation"
        initial={false}
        animate={
          reducedMotion || !isPreloading
            ? { y: 0, opacity: 1 }
            : showBarShell
              ? { y: 0, opacity: 1 }
              : { y: '-135%', opacity: 0 }
        }
        transition={
          reducedMotion || !isPreloading
            ? { duration: 0 }
            : { duration: 0.22, ease: [0.22, 1, 0.36, 1] }
        }
        className={`mx-auto flex w-full items-center justify-between rounded-full border px-3 py-2 sm:px-5 sm:py-2.5 transition-colors duration-300 ${
          scrolled
            ? 'border-[#7CB342]/30 bg-white/95 shadow-[0_12px_36px_-10px_rgba(124,179,66,0.22)] backdrop-blur-md lg:backdrop-blur-xl'
            : 'border-white/80 bg-white/92 shadow-[0_8px_24px_-10px_rgba(46,79,22,0.12)] backdrop-blur-sm lg:backdrop-blur-lg'
        }`}
      >
        {/* Left: Clinic Logo */}
        <motion.a
          href="#home"
          onClick={(e) => handleNavClick(e, '#home')}
          initial={false}
          animate={
            reducedMotion || preloaderPhase === 'done'
              ? { opacity: 1 }
              : showNavContent
                ? { opacity: 1 }
                : { opacity: 0 }
          }
          transition={
            reducedMotion || preloaderPhase === 'done'
              ? { duration: 0 }
              : { duration: 0.06, ease: 'linear' }
          }
          className="inline-flex items-center rounded-full pl-1 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342]"
          aria-label="Mandriya Dental Home"
        >
          <img
            data-navbar-logo
            src="/Mandriya-logo.webp"
            alt="Mandriya The Modern Dentistry — Dental Clinic in Coimbatore"
            width={600}
            height={200}
            className="h-9 w-auto object-contain sm:h-11"
            loading="eager"
            decoding="async"
          />
        </motion.a>

        {/* Center: Navigation Links (Desktop) */}
        <LayoutGroup id="desktop-nav">
          <motion.ul
            initial={false}
            animate={
              reducedMotion || preloaderPhase === 'done'
                ? { opacity: 1, y: 0 }
                : showNavContent
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 6 }
            }
            transition={
              reducedMotion || preloaderPhase === 'done'
                ? { duration: 0 }
                : { duration: 0.32, delay: 0.08, ease: [0.22, 1, 0.36, 1] }
            }
            className="hidden items-center gap-1 lg:flex"
          >
            {CLINIC_CONFIG.navLinks.map((link) => {
              const isActive = activeSection === link.href;
              return (
                <li key={link.href}>
                  <motion.a
                    href={link.href}
                    onClick={(e) => handleNavClick(e, link.href)}
                    whileTap={reducedMotion ? undefined : { scale: 0.96 }}
                    aria-current={isActive ? 'location' : undefined}
                    className={`relative inline-flex items-center justify-center rounded-full px-4 py-2 text-sm font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342] ${
                      isActive
                        ? 'text-white'
                        : 'text-slate-700 hover:bg-[#F1F8E9] hover:text-[#558B2F]'
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="navbar-active-pill"
                        transition={
                          reducedMotion
                            ? { duration: 0 }
                            : { type: 'spring', stiffness: 420, damping: 32, mass: 0.85 }
                        }
                        aria-hidden="true"
                        className="absolute inset-0 rounded-full bg-[#7CB342] shadow-[0_6px_16px_-6px_rgba(124,179,66,0.55)]"
                      />
                    )}
                    <span className="relative z-10">{link.label}</span>
                  </motion.a>
                </li>
              );
            })}
          </motion.ul>
        </LayoutGroup>

        {/* Right: Book Appointment Pill Button + Mobile Menu Trigger */}
        <motion.div
          initial={false}
          animate={
            reducedMotion || preloaderPhase === 'done'
              ? { opacity: 1, y: 0 }
              : showNavContent
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 6 }
          }
          transition={
            reducedMotion || preloaderPhase === 'done'
              ? { duration: 0 }
              : { duration: 0.32, delay: 0.14, ease: [0.22, 1, 0.36, 1] }
          }
          className="flex items-center gap-2"
        >
          <motion.button
            whileHover={reducedMotion ? undefined : { scale: 1.02 }}
            whileTap={reducedMotion ? undefined : { scale: 0.98 }}
            type="button"
            onClick={onBookClick}
            className="group inline-flex items-center gap-2.5 rounded-full bg-[#7CB342] py-1.5 pl-4 pr-1.5 text-xs font-semibold text-white shadow-[0_8px_20px_-6px_rgba(124,179,66,0.55)] transition-colors hover:bg-[#689F38] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342] focus-visible:ring-offset-2 sm:py-2 sm:pl-5 sm:pr-2 sm:text-sm"
          >
            <span>Book Appointment</span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-[#7CB342] transition-transform duration-300 group-hover:rotate-45 sm:h-8 sm:w-8">
              <IconArrowUpRight className="h-4 w-4" />
            </span>
          </motion.button>

          <button
            ref={menuButtonRef}
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition-colors hover:bg-[#F1F8E9] hover:text-[#558B2F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342] lg:hidden"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            aria-controls={mobileMenuId}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </motion.div>
      </motion.nav>

      {/* Mobile Dropdown Menu (positioned out of flow so opening/closing never shifts page scroll targets) */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id={mobileMenuId}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -12, scale: 0.98 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -10, scale: 0.98 }}
            transition={{ duration: reducedMotion ? 0.08 : 0.22, ease: 'easeOut' }}
            className="absolute inset-x-3 top-full z-50 mt-1 overflow-hidden rounded-3xl border border-[#7CB342]/20 bg-white/96 p-4 shadow-2xl backdrop-blur-xl sm:inset-x-5 lg:hidden"
          >
            <LayoutGroup id="mobile-nav">
              <ul className="flex flex-col gap-1">
                {CLINIC_CONFIG.navLinks.map((link) => {
                  const isActive = activeSection === link.href;
                  return (
                    <li key={link.href}>
                      <motion.a
                        href={link.href}
                        onClick={(e) => handleNavClick(e, link.href)}
                        whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                        aria-current={isActive ? 'location' : undefined}
                        className={`relative block rounded-2xl px-4 py-3 text-base font-medium transition-colors duration-200 ${
                          isActive
                            ? 'text-white'
                            : 'text-slate-800 hover:bg-[#F1F8E9] hover:text-[#558B2F]'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="mobile-navbar-active-pill"
                            transition={
                              reducedMotion
                                ? { duration: 0 }
                                : { type: 'spring', stiffness: 420, damping: 32, mass: 0.85 }
                            }
                            aria-hidden="true"
                            className="absolute inset-0 rounded-2xl bg-[#7CB342] shadow-[0_6px_16px_-6px_rgba(124,179,66,0.45)]"
                          />
                        )}
                        <span className="relative z-10">{link.label}</span>
                      </motion.a>
                    </li>
                  );
                })}
              </ul>
            </LayoutGroup>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

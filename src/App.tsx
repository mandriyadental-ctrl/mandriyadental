import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { QualityStatement } from './components/QualityStatement';
import { Services } from './components/Services';
import { Doctor } from './components/Doctor';
import { WhyUs } from './components/WhyUs';
import { Reviews } from './components/Reviews';
import { Faq } from './components/Faq';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { Preloader, type PreloaderPhase } from './components/Preloader';
import { ErrorBoundary } from './components/ErrorBoundary';
import { buildWhatsAppLink, CLINIC_CONFIG } from './data/config';
import { useLenis } from './hooks/useLenis';
import { useReducedMotion } from './hooks/useReducedMotion';
import { useScrollTimeline } from './hooks/useScrollTimeline';

const AppointmentModal = lazy(() =>
  import('./components/AppointmentModal').then((m) => ({
    default: m.AppointmentModal,
  }))
);

export function App() {
  const reducedMotion = useReducedMotion();
  const scrollVelocityRef = useRef(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMounted, setModalMounted] = useState(false);
  const [modalAttempt, setModalAttempt] = useState(0);
  const [selectedService, setSelectedService] = useState<string>('');
  const [preloaderPhase, setPreloaderPhase] = useState<PreloaderPhase>('counting');

  const handleVelocity = useCallback((velocity: number) => {
    scrollVelocityRef.current = velocity;
  }, []);

  const lenisRef = useLenis({
    disabled: reducedMotion || preloaderPhase !== 'done',
    paused: modalOpen,
    onVelocity: handleVelocity,
  });

  useScrollTimeline({ reducedMotion });

  const scrollToSection = useCallback(
    (href: string) => {
      if (href === '#home') {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(0);
        } else {
          window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        }
        return;
      }

      if (!href.startsWith('#')) return;
      const targetId = href.slice(1);
      const target = targetId ? document.getElementById(targetId) : null;
      if (!target) return;

      const header = document.querySelector<HTMLElement>('header');
      const headerHeight = header ? header.getBoundingClientRect().height : 80;
      const isPinnedServices =
        targetId === 'services' &&
        !reducedMotion &&
        (window.innerWidth >= 1024 || window.innerHeight >= 540);
      const targetTop = Math.max(
        0,
        target.getBoundingClientRect().top +
          window.scrollY -
          (isPinnedServices ? 0 : headerHeight)
      );

      if (lenisRef.current) {
        lenisRef.current.scrollTo(targetTop);
      } else {
        window.scrollTo({
          top: targetTop,
          behavior: reducedMotion ? 'auto' : 'smooth',
        });
      }
    },
    [lenisRef, reducedMotion]
  );

  // Honor deep-link URL hashes (e.g., /#doctor, /#services, /#contact) once Preloader completes
  useEffect(() => {
    if (preloaderPhase !== 'done') return;
    const hash = window.location.hash;
    if (!hash || hash === '#home') return;
    const targetId = hash.slice(1);
    if (!targetId || !document.getElementById(targetId)) return;

    const rafId = window.requestAnimationFrame(() => {
      scrollToSection(hash);
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [preloaderPhase, scrollToSection]);

  const openBookingModal = useCallback((serviceTitle = '') => {
    setSelectedService(serviceTitle);
    setModalAttempt((n) => n + 1);
    setModalMounted(true);
    setModalOpen(true);
  }, []);

  return (
    <div className="relative min-h-screen">
      {/* Skip to content link for keyboard accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[90] focus:rounded-full focus:bg-[#7CB342] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* Page Preloader */}
      <Preloader
        phase={preloaderPhase}
        onPhaseChange={setPreloaderPhase}
        reducedMotion={reducedMotion}
      />

      {/* Top Sticky Pill Navbar (Hero rounded card sits cleanly below it) */}
      <Navbar
        onBookClick={() => openBookingModal()}
        onNavigate={scrollToSection}
        preloaderPhase={preloaderPhase}
        reducedMotion={reducedMotion}
      />

      {/* Main Content */}
      <main id="main-content">
        <Hero
          onBookClick={() => openBookingModal()}
          reducedMotion={reducedMotion}
        />

        <QualityStatement />

        <Services
          onSelectService={(title) => openBookingModal(title)}
          reducedMotion={reducedMotion}
        />

        <Doctor
          onBookClick={() => openBookingModal('Dental Consultation')}
          reducedMotion={reducedMotion}
        />

        <WhyUs reducedMotion={reducedMotion} />

        <Reviews
          scrollVelocityRef={scrollVelocityRef}
          reducedMotion={reducedMotion}
        />

        <Faq reducedMotion={reducedMotion} />

        <Contact
          onBookClick={() => openBookingModal()}
          reducedMotion={reducedMotion}
        />
      </main>

      <Footer onNavigate={scrollToSection} />

      {/* WhatsApp Appointment Modal (lazy-loaded on first open) */}
      {modalMounted && (
        <ErrorBoundary
          resetKey={modalAttempt}
          fallback={
            modalOpen ? (
              <div
                role="dialog"
                aria-modal="true"
                aria-label="Booking fallback"
                className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-md"
              >
                <div className="w-full max-w-md rounded-[28px] border border-[#7CB342]/20 bg-white p-6 text-center shadow-2xl">
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    Book Your Visit
                  </h2>
                  <p className="mt-2 text-sm text-slate-600">
                    The booking dialog couldn’t load. Please retry or book directly by phone or WhatsApp.
                  </p>
                  <div className="mt-5 flex flex-wrap justify-center gap-3">
                    <a
                      href={CLINIC_CONFIG.contact.mobileHref}
                      className="rounded-full bg-[#7CB342] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#689F38]"
                    >
                      Call {CLINIC_CONFIG.contact.mobileDisplay}
                    </a>
                    <a
                      href={buildWhatsAppLink()}
                      target="_blank"
                      rel="noopener noreferrer"
                      referrerPolicy="no-referrer"
                      className="rounded-full border border-[#7CB342]/40 bg-[#F1F8E9] px-5 py-2.5 text-sm font-semibold text-[#3E6B1C]"
                    >
                      WhatsApp
                    </a>
                    <button
                      type="button"
                      onClick={() => window.location.reload()}
                      className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Reload
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalOpen(false)}
                      className="rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </div>
            ) : null
          }
        >
          <Suspense fallback={null}>
            <AppointmentModal
              isOpen={modalOpen}
              initialService={selectedService}
              onClose={() => setModalOpen(false)}
            />
          </Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}

export default App;

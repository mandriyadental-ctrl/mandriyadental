import { Suspense, lazy, useCallback, useRef, useState } from 'react';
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
  const [selectedService, setSelectedService] = useState<string>('');
  const [preloaderPhase, setPreloaderPhase] = useState<PreloaderPhase>('counting');

  const handleVelocity = useCallback((velocity: number) => {
    scrollVelocityRef.current = velocity;
  }, []);

  const lenisRef = useLenis({
    disabled: reducedMotion || preloaderPhase !== 'done',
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

      const target = document.querySelector<HTMLElement>(href);
      if (!target) return;

      const header = document.querySelector<HTMLElement>('header');
      const headerHeight = header ? header.getBoundingClientRect().height : 80;
      const targetTop = Math.max(
        0,
        target.getBoundingClientRect().top + window.scrollY - headerHeight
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

  const openBookingModal = useCallback((serviceTitle = '') => {
    setSelectedService(serviceTitle);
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
        <Suspense fallback={null}>
          <AppointmentModal
            isOpen={modalOpen}
            initialService={selectedService}
            onClose={() => setModalOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}

export default App;

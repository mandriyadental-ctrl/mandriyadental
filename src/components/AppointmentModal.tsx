import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import { ArrowLeft, X } from 'lucide-react';
import { buildWhatsAppLink, CLINIC_CONFIG } from '../data/config';
import { SERVICES } from '../data/services';
import { useReducedMotion } from '../hooks/useReducedMotion';
import {
  buildAppointmentWhatsAppMessage,
  isAllowedServiceTitle,
  isAllowedWhatsAppUrl,
  MAX_MESSAGE_LENGTH,
  MAX_NAME_LENGTH,
  MAX_PHONE_INPUT_LENGTH,
  resolveAllowedService,
  validateAppointmentDate,
  validateAppointmentForm,
  validateFullName,
  validateMessage,
  validatePhoneNumber,
  type AppointmentFormErrors,
} from '../utils/appointmentValidation';
import { IconArrowUpRight } from './PremiumIcons';
import { DatePicker } from './DatePicker';
import { ServiceSelect } from './ServiceSelect';

interface AppointmentModalProps {
  isOpen: boolean;
  initialService?: string;
  onClose: () => void;
}

type HandoffStatus = 'idle' | 'opened' | 'blocked';

const SERVICE_TITLES = SERVICES.map((s) => s.title);

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'textarea:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

function getFocusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (el) => {
      if (el.closest('[aria-hidden="true"]')) return false;
      const style = window.getComputedStyle(el);
      if (style.visibility === 'hidden' || style.display === 'none') return false;
      return el.getClientRects().length > 0;
    }
  );
}

/**
 * Opens WhatsApp synchronously inside a user submit gesture so browsers preserve
 * transient user activation and avoid blocking the new tab.
 *
 * Passing `noopener` directly in windowFeatures causes `window.open()` to always
 * return `null` per the HTML Living Standard, making blocked-popup detection impossible.
 * Instead we open a blank tab, immediately sever `opener`, apply a `no-referrer`
 * policy, and navigate via `location.replace(url)`.
 */
function openWhatsAppSecurely(url: string): 'opened' | 'blocked' {
  if (!isAllowedWhatsAppUrl(url)) {
    return 'blocked';
  }

  try {
    const popup = window.open('about:blank', '_blank');
    if (!popup || popup.closed) {
      return 'blocked';
    }

    try {
      popup.opener = null;
    } catch {
      // Some browsers restrict reassigning opener; continue safely
    }

    // Navigate from inside the popup document via a no-referrer anchor so the
    // browser enforces both noopener and noreferrer instead of inheriting the
    // parent window's Referrer-Policy on popup.location.replace().
    try {
      const doc = popup.document;
      const anchor = doc.createElement('a');
      anchor.href = url;
      anchor.rel = 'noopener noreferrer';
      anchor.referrerPolicy = 'no-referrer';
      (doc.body ?? doc.documentElement)?.appendChild(anchor);
      anchor.click();
      return 'opened';
    } catch {
      try {
        popup.location.replace(url);
        return 'opened';
      } catch {
        try {
          popup.close();
        } catch {
          // Ignore close restrictions on detached popups
        }
        return 'blocked';
      }
    }
  } catch {
    return 'blocked';
  }
}

export const AppointmentModal: React.FC<AppointmentModalProps> = ({
  isOpen,
  initialService = '',
  onClose,
}) => {
  const reducedMotion = useReducedMotion();
  const [step, setStep] = useState<'choose' | 'whatsapp'>('choose');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [serviceOverride, setServiceOverride] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<AppointmentFormErrors>({});
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);
  const [submittedService, setSubmittedService] = useState<string>('');
  const [submitStage, setSubmitStage] = useState<'idle' | 'sending' | 'confirmed'>('idle');
  const [handoffStatus, setHandoffStatus] = useState<HandoffStatus>('idle');

  const dialogRef = useRef<HTMLDivElement>(null);
  const firstChoiceRef = useRef<HTMLAnchorElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const messageInputRef = useRef<HTMLTextAreaElement>(null);
  const continueLinkRef = useRef<HTMLAnchorElement | null>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const pendingFocusTargetRef = useRef<'choose' | 'whatsapp' | 'submitted' | null>(null);

  const stageTimerRef = useRef<number | null>(null);
  const focusFrameRef = useRef<number | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  const validInitialService = isAllowedServiceTitle(initialService)
    ? initialService.trim()
    : '';
  const service = resolveAllowedService(serviceOverride ?? validInitialService);
  const safeSubmittedUrl =
    submittedUrl && isAllowedWhatsAppUrl(submittedUrl) ? submittedUrl : null;
  const isSubmitted = Boolean(safeSubmittedUrl);

  const clearTimers = useCallback(() => {
    if (stageTimerRef.current !== null) {
      window.clearTimeout(stageTimerRef.current);
      stageTimerRef.current = null;
    }
    if (focusFrameRef.current !== null) {
      window.cancelAnimationFrame(focusFrameRef.current);
      focusFrameRef.current = null;
    }
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const focusElementNextFrame = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    if (focusFrameRef.current !== null) {
      window.cancelAnimationFrame(focusFrameRef.current);
    }
    focusFrameRef.current = window.requestAnimationFrame(() => {
      focusFrameRef.current = null;
      if (el.isConnected) {
        el.focus({ preventScroll: true });
      }
    });
  }, []);

  const setFirstChoiceRef = useCallback(
    (el: HTMLAnchorElement | null) => {
      firstChoiceRef.current = el;
      if (el && pendingFocusTargetRef.current === 'choose') {
        pendingFocusTargetRef.current = null;
        focusElementNextFrame(el);
      }
    },
    [focusElementNextFrame]
  );

  const setNameInputRef = useCallback(
    (el: HTMLInputElement | null) => {
      nameInputRef.current = el;
      if (el && pendingFocusTargetRef.current === 'whatsapp') {
        pendingFocusTargetRef.current = null;
        focusElementNextFrame(el);
      }
    },
    [focusElementNextFrame]
  );

  const setContinueLinkRef = useCallback(
    (el: HTMLAnchorElement | null) => {
      continueLinkRef.current = el;
      if (el && pendingFocusTargetRef.current === 'submitted') {
        pendingFocusTargetRef.current = null;
        focusElementNextFrame(el);
      }
    },
    [focusElementNextFrame]
  );

  const resetFormFields = useCallback(() => {
    setName('');
    setPhone('');
    setPreferredDate('');
    setMessage('');
    setErrors({});
    setServiceOverride(null);
  }, []);

  const resetFlowState = useCallback(() => {
    clearTimers();
    setStep('choose');
    setSubmittedUrl(null);
    setSubmittedService('');
    setSubmitStage('idle');
    setHandoffStatus('idle');
  }, [clearTimers]);

  const handleClose = useCallback(() => {
    resetFlowState();
    resetFormFields();
    onClose();
  }, [resetFlowState, resetFormFields, onClose]);

  const handleManualContinueClick = useCallback(() => {
    // Allow native <a target="_blank" rel="noopener noreferrer"> navigation to initiate
    // cleanly before clearing form state and closing the modal.
    clearTimers();
    closeTimerRef.current = window.setTimeout(() => {
      handleClose();
    }, 120);
  }, [clearTimers, handleClose]);

  const handleEditDetails = useCallback(() => {
    clearTimers();
    setSubmittedUrl(null);
    setSubmittedService('');
    setSubmitStage('idle');
    setHandoffStatus('idle');
    setStep('whatsapp');
  }, [clearTimers]);

  // Capture trigger focus on open and restore focus when modal closes
  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      wasOpenRef.current = true;
      previouslyFocusedRef.current =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
    } else if (!isOpen && wasOpenRef.current) {
      wasOpenRef.current = false;
      clearTimers();
      const prev = previouslyFocusedRef.current;
      previouslyFocusedRef.current = null;
      if (prev && prev.isConnected) {
        window.requestAnimationFrame(() => {
          prev.focus({ preventScroll: true });
        });
      }
    }
  }, [isOpen, clearTimers]);

  // Restore focus and clear timers if component unmounts while open
  useEffect(() => {
    return () => {
      clearTimers();
      if (wasOpenRef.current) {
        wasOpenRef.current = false;
        const prev = previouslyFocusedRef.current;
        previouslyFocusedRef.current = null;
        if (prev && prev.isConnected) {
          prev.focus({ preventScroll: true });
        }
      }
    };
  }, [clearTimers]);

  // Lock background page scrolling while modal is open (Lenis is suspended via App -> useLenis)
  useEffect(() => {
    if (!isOpen) return;

    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    const prevBodyPaddingRight = body.style.paddingRight;
    const scrollbarWidth = window.innerWidth - html.clientWidth;

    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }

    return () => {
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      body.style.paddingRight = prevBodyPaddingRight;
    };
  }, [isOpen]);

  // Initial focus when modal opens or transitions between steps (synced to mount frame)
  useEffect(() => {
    if (!isOpen) {
      pendingFocusTargetRef.current = null;
      return;
    }

    const desiredTarget: 'choose' | 'whatsapp' | 'submitted' = isSubmitted
      ? 'submitted'
      : step;
    const mountedEl =
      desiredTarget === 'submitted'
        ? continueLinkRef.current
        : desiredTarget === 'whatsapp'
          ? nameInputRef.current
          : firstChoiceRef.current;

    if (mountedEl) {
      pendingFocusTargetRef.current = null;
      focusElementNextFrame(mountedEl);
    } else {
      // AnimatePresence mode="wait" is exiting the previous step; callback ref will focus on mount
      pendingFocusTargetRef.current = desiredTarget;
    }

    return () => {
      if (focusFrameRef.current !== null) {
        window.cancelAnimationFrame(focusFrameRef.current);
        focusFrameRef.current = null;
      }
    };
  }, [isOpen, step, isSubmitted, focusElementNextFrame]);

  // Keyboard handling: Escape to close & Tab / Shift+Tab focus trap
  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
        return;
      }

      if (e.key !== 'Tab') return;
      const dialogEl = dialogRef.current;
      if (!dialogEl) return;

      const focusables = getFocusableElements(dialogEl);
      if (focusables.length === 0) {
        e.preventDefault();
        dialogEl.focus({ preventScroll: true });
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement instanceof HTMLElement ? document.activeElement : null;

      if (!active || !dialogEl.contains(active)) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
        return;
      }

      if (e.shiftKey) {
        if (active === first || active === dialogEl) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last) {
        e.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, handleClose]);

  const handleNameChange = (nextValue: string) => {
    setName(nextValue);
    if (errors.name) {
      setErrors((prev) => ({ ...prev, name: validateFullName(nextValue) }));
    }
  };

  const handlePhoneChange = (nextValue: string) => {
    setPhone(nextValue);
    if (errors.phone) {
      setErrors((prev) => ({ ...prev, phone: validatePhoneNumber(nextValue) }));
    }
  };

  const handleDateChange = (nextValue: string) => {
    setPreferredDate(nextValue);
    if (errors.preferredDate) {
      setErrors((prev) => ({
        ...prev,
        preferredDate: validateAppointmentDate(nextValue),
      }));
    }
  };

  const handleMessageChange = (nextValue: string) => {
    setMessage(nextValue);
    if (errors.message) {
      setErrors((prev) => ({ ...prev, message: validateMessage(nextValue) }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const values = {
      name,
      phone,
      preferredDate,
      service,
      message,
    };

    const nextErrors = validateAppointmentForm(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.name) {
        nameInputRef.current?.focus();
      } else if (nextErrors.phone) {
        phoneInputRef.current?.focus();
      } else if (nextErrors.preferredDate) {
        document.getElementById('appt-date')?.focus();
      } else if (nextErrors.message) {
        messageInputRef.current?.focus();
      }
      return;
    }

    setErrors({});

    const whatsappMessage = buildAppointmentWhatsAppMessage(values);
    const url = buildWhatsAppLink(whatsappMessage);

    // Open synchronously inside the form submit user gesture to prevent popup blocking
    const result = openWhatsAppSecurely(url);

    clearTimers();
    setSubmittedUrl(url);
    setSubmittedService(service);
    setHandoffStatus(result);

    if (result === 'opened') {
      // Handoff succeeded: clear raw form fields immediately so reopening never exposes
      // stale patient info while keeping submittedUrl available for retry/fallback.
      resetFormFields();
      setSubmitStage(reducedMotion ? 'confirmed' : 'sending');
      if (!reducedMotion) {
        stageTimerRef.current = window.setTimeout(() => {
          stageTimerRef.current = null;
          setSubmitStage('confirmed');
        }, 720);
      }
    } else {
      // Popup was blocked or interrupted: preserve all entered form details so the user
      // can either tap the direct WhatsApp link or edit their details without data loss.
      setSubmitStage('confirmed');
    }
  };

  const formContainerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reducedMotion ? 0 : 0.045,
        delayChildren: reducedMotion ? 0 : 0.06,
      },
    },
  };

  const formItemVariants: Variants = {
    hidden: reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reducedMotion ? 0.15 : 0.36,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

  const activeServiceLabel = submittedService || service;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="appointment-modal-root"
          role="presentation"
          data-lenis-prevent
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: reducedMotion ? 0.15 : 0.24, ease: 'easeOut' }}
          className="fixed inset-0 z-[80] overflow-y-auto overscroll-contain"
        >
          {/* Backdrop */}
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0.15 : 0.28, ease: 'easeOut' }}
            onClick={handleClose}
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-md"
          />

          {/* Responsive centering & mobile scroll container */}
          <div
            onClick={(e) => {
              if (e.target === e.currentTarget) handleClose();
            }}
            className="relative z-10 flex min-h-[100dvh] items-center justify-center p-3 py-6 sm:p-4"
          >
            {/* Modal Dialog Card */}
            <motion.div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-labelledby="appointment-modal-title"
              aria-describedby="appointment-modal-description"
              tabIndex={-1}
              initial={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, scale: 0.92, y: 24 }
              }
              animate={
                reducedMotion
                  ? { opacity: 1 }
                  : {
                      opacity: 1,
                      scale: 1,
                      y: 0,
                      transition: {
                        type: 'spring',
                        stiffness: 360,
                        damping: 28,
                        mass: 0.85,
                      },
                    }
              }
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : {
                      opacity: 0,
                      scale: 0.95,
                      y: 16,
                      transition: { duration: 0.2, ease: [0.4, 0, 1, 1] },
                    }
              }
              className={`relative w-full max-w-lg ${
                isSubmitted ? 'overflow-hidden' : 'overflow-visible'
              } rounded-[28px] border border-[#7CB342]/20 bg-white p-5 shadow-[0_32px_80px_-20px_rgba(15,23,42,0.35)] focus:outline-none sm:p-8`}
            >
              <AnimatePresence mode="wait">
                {isSubmitted && safeSubmittedUrl ? (
                  <motion.div
                    key="appointment-success"
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.95, y: 10 }}
                    animate={
                      reducedMotion
                        ? { opacity: 1 }
                        : {
                            opacity: 1,
                            scale: 1,
                            y: 0,
                            transition: { duration: 0.35, ease: [0.22, 1, 0.36, 1] },
                          }
                    }
                    exit={{ opacity: 0, transition: { duration: 0.18 } }}
                    className="relative flex flex-col items-center py-6 text-center sm:py-8"
                    aria-live="polite"
                  >
                    <motion.button
                      type="button"
                      onClick={handleClose}
                      whileHover={reducedMotion ? undefined : { rotate: 90, scale: 1.05 }}
                      whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                      transition={{ duration: 0.2, ease: 'easeOut' }}
                      aria-label="Close appointment confirmation"
                      className="absolute top-0 right-0 flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342]"
                    >
                      <X className="h-4 w-4" />
                    </motion.button>

                    {/* Seamless Single-Origin Morphing Badge: Orbital Spinner -> Checkmark Bloom */}
                    <div className="relative flex h-32 w-32 items-center justify-center">
                      {/* Ambient Breathing Halo */}
                      {!reducedMotion && (
                        <motion.span
                          initial={{ scale: 0.55, opacity: 0 }}
                          animate={
                            submitStage === 'confirmed'
                              ? {
                                  scale: [1, 1.16, 1],
                                  opacity: [0.35, 0.6, 0.35],
                                  transition: {
                                    duration: 2.4,
                                    repeat: Infinity,
                                    ease: 'easeInOut',
                                  },
                                }
                              : { scale: 0.72, opacity: 0.25 }
                          }
                          aria-hidden="true"
                          className="absolute inset-4 rounded-full bg-[#7CB342]/25 blur-md"
                        />
                      )}

                      {/* Persistent Outer Orbital Ring that Spins then Seamlessly Closes */}
                      <motion.svg
                        viewBox="0 0 100 100"
                        className="pointer-events-none absolute inset-2 h-28 w-28"
                        animate={
                          !reducedMotion && submitStage === 'sending'
                            ? { rotate: 360 }
                            : { rotate: 0 }
                        }
                        transition={
                          !reducedMotion && submitStage === 'sending'
                            ? { duration: 1.05, repeat: Infinity, ease: 'linear' }
                            : { duration: 0.5, ease: [0.16, 1, 0.3, 1] }
                        }
                        aria-hidden="true"
                      >
                        <circle
                          cx="50"
                          cy="50"
                          r="44"
                          fill="none"
                          stroke="#E8F3DA"
                          strokeWidth="3"
                        />
                        <motion.circle
                          cx="50"
                          cy="50"
                          r="44"
                          fill="none"
                          stroke="#7CB342"
                          strokeLinecap="round"
                          transform="rotate(-90 50 50)"
                          initial={{ pathLength: 0.32, strokeWidth: 4, strokeOpacity: 1 }}
                          animate={
                            submitStage === 'confirmed'
                              ? { pathLength: 1, strokeWidth: 2.5, strokeOpacity: 0.35 }
                              : { pathLength: 0.36, strokeWidth: 4, strokeOpacity: 1 }
                          }
                          transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                        />
                      </motion.svg>

                      {/* Concentric Ripple Waves + Radial Sparks on Lock-In */}
                      {!reducedMotion && submitStage === 'confirmed' && (
                        <>
                          <motion.span
                            initial={{ scale: 0.78, opacity: 0.65 }}
                            animate={{ scale: 1.55, opacity: 0 }}
                            transition={{ duration: 1.05, ease: [0.16, 1, 0.3, 1] }}
                            aria-hidden="true"
                            className="absolute inset-4 rounded-full border-2 border-[#7CB342]"
                          />
                          <motion.span
                            initial={{ scale: 0.78, opacity: 0.45 }}
                            animate={{ scale: 1.9, opacity: 0 }}
                            transition={{ duration: 1.25, delay: 0.14, ease: [0.16, 1, 0.3, 1] }}
                            aria-hidden="true"
                            className="absolute inset-4 rounded-full border border-[#9CCC65]"
                          />

                          {Array.from({ length: 12 }).map((_, idx) => {
                            const angle = (idx * 30 * Math.PI) / 180;
                            const startR = 38;
                            const endR = idx % 2 === 0 ? 60 : 52;
                            return (
                              <motion.span
                                key={idx}
                                initial={{
                                  x: Math.cos(angle) * startR,
                                  y: Math.sin(angle) * startR,
                                  scale: 0,
                                  opacity: 0,
                                }}
                                animate={{
                                  x: Math.cos(angle) * endR,
                                  y: Math.sin(angle) * endR,
                                  scale: [0, 1.15, 0],
                                  opacity: [0, 0.95, 0],
                                }}
                                transition={{
                                  duration: 0.95,
                                  delay: 0.12 + (idx % 3) * 0.04,
                                  ease: [0.16, 1, 0.3, 1],
                                }}
                                aria-hidden="true"
                                className={`absolute rounded-full ${
                                  idx % 2 === 0
                                    ? 'h-2 w-2 bg-[#7CB342]'
                                    : 'h-1.5 w-1.5 bg-[#C5E1A5]'
                                }`}
                              />
                            );
                          })}
                        </>
                      )}

                      {/* Persistent Core Seed -> Spring-Expanded Checkmark Badge */}
                      <motion.div
                        initial={reducedMotion ? { scale: 1, opacity: 1 } : { scale: 0.24, opacity: 0.9 }}
                        animate={
                          submitStage === 'confirmed'
                            ? { scale: 1, opacity: 1 }
                            : { scale: [0.24, 0.3, 0.24], opacity: 0.95 }
                        }
                        transition={
                          submitStage === 'confirmed'
                            ? { type: 'spring', stiffness: 260, damping: 20, mass: 0.9 }
                            : { duration: 1.1, repeat: Infinity, ease: 'easeInOut' }
                        }
                        className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#8BC34A] via-[#7CB342] to-[#558B2F] text-white shadow-[0_20px_42px_-10px_rgba(124,179,66,0.78)]"
                      >
                        {!reducedMotion && submitStage === 'confirmed' && (
                          <motion.span
                            initial={{ x: '-140%' }}
                            animate={{ x: '160%' }}
                            transition={{
                              duration: 0.85,
                              delay: 0.38,
                              ease: [0.16, 1, 0.3, 1],
                            }}
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 w-10 -skew-x-12 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                          />
                        )}

                        {submitStage === 'confirmed' && (
                          <svg
                            viewBox="0 0 36 36"
                            fill="none"
                            className="relative z-10 h-10 w-10"
                            aria-hidden="true"
                          >
                            <motion.path
                              d="M9 18.5L15.2 24.5L27 12"
                              stroke="currentColor"
                              strokeWidth={3.3}
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              initial={reducedMotion ? { pathLength: 1 } : { pathLength: 0 }}
                              animate={{ pathLength: 1 }}
                              transition={{
                                duration: reducedMotion ? 0 : 0.52,
                                delay: reducedMotion ? 0 : 0.14,
                                ease: [0.16, 1, 0.3, 1],
                              }}
                            />
                          </svg>
                        )}
                      </motion.div>
                    </div>

                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`${handoffStatus}-${submitStage}`}
                        initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -5 }}
                        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                        className="mt-3 flex flex-col items-center"
                      >
                        <h2
                          id="appointment-modal-title"
                          className="font-display text-2xl font-bold text-slate-900"
                        >
                          {submitStage === 'sending'
                            ? 'Opening WhatsApp...'
                            : handoffStatus === 'blocked'
                              ? 'Request Ready'
                              : 'WhatsApp Opened'}
                        </h2>
                        <p className="mt-1.5 text-sm font-semibold text-[#558B2F] sm:text-base">
                          {handoffStatus === 'blocked'
                            ? 'Tap below to continue on WhatsApp'
                            : 'Complete sending your message in WhatsApp'}
                        </p>
                      </motion.div>
                    </AnimatePresence>

                    <p
                      id="appointment-modal-description"
                      className="mt-2 max-w-xs text-xs leading-relaxed text-slate-500 sm:text-sm"
                    >
                      {handoffStatus === 'blocked' ? (
                        <>
                          Your browser blocked opening WhatsApp automatically. Tap below to
                          send your <span className="font-semibold text-slate-700">{activeServiceLabel}</span> request.
                        </>
                      ) : (
                        <>
                          Your appointment details for{' '}
                          <span className="font-semibold text-slate-700">{activeServiceLabel}</span> are ready in WhatsApp.
                        </>
                      )}
                    </p>

                    {/* Smooth Progress Bar with Shimmer (shown during opening animation) */}
                    {handoffStatus === 'opened' && (
                      <div className="relative mt-5 h-1.5 w-52 overflow-hidden rounded-full bg-[#F1F8E9]">
                        <motion.div
                          initial={{ scaleX: 0 }}
                          animate={{ scaleX: 1 }}
                          transition={{
                            duration: reducedMotion ? 0.2 : 0.72,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="relative h-full w-full origin-left overflow-hidden rounded-full bg-gradient-to-r from-[#7CB342] via-[#9CCC65] to-[#689F38]"
                        >
                          {!reducedMotion && (
                            <motion.span
                              initial={{ x: '-100%' }}
                              animate={{ x: '260%' }}
                              transition={{
                                duration: 1.25,
                                repeat: Infinity,
                                ease: 'easeInOut',
                              }}
                              aria-hidden="true"
                              className="absolute inset-y-0 w-16 bg-gradient-to-r from-transparent via-white/50 to-transparent"
                            />
                          )}
                        </motion.div>
                      </div>
                    )}

                    {/* Direct Continue Link (primary when blocked, reliable fallback if tab closed/interrupted) */}
                    <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                      <motion.a
                        ref={setContinueLinkRef}
                        href={safeSubmittedUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        referrerPolicy="no-referrer"
                        onClick={handleManualContinueClick}
                        whileHover={reducedMotion ? undefined : { scale: 1.02 }}
                        whileTap={reducedMotion ? undefined : { scale: 0.98 }}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.25, delay: reducedMotion ? 0 : 0.15 }}
                        className="inline-flex items-center justify-center rounded-full bg-[#7CB342] px-6 py-3 text-sm font-semibold text-white shadow-[0_12px_26px_-10px_rgba(124,179,66,0.65)] transition-colors hover:bg-[#689F38] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342] focus-visible:ring-offset-2"
                      >
                        {handoffStatus === 'blocked'
                          ? 'Continue on WhatsApp'
                          : 'Open WhatsApp Again'}
                      </motion.a>

                      {handoffStatus === 'blocked' ? (
                        <button
                          type="button"
                          onClick={handleEditDetails}
                          className="inline-flex items-center justify-center rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342] focus-visible:ring-offset-2"
                        >
                          Edit Details
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleClose}
                          className="inline-flex items-center justify-center rounded-full border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342] focus-visible:ring-offset-2"
                        >
                          Done
                        </button>
                      )}
                    </div>
                  </motion.div>
                ) : step === 'choose' ? (
                  <motion.div
                    key="appointment-method-choice"
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
                    animate={
                      reducedMotion
                        ? { opacity: 1 }
                        : {
                            opacity: 1,
                            y: 0,
                            transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
                          }
                    }
                    exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.16 } }}
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2
                          id="appointment-modal-title"
                          className="font-display text-2xl font-bold text-slate-900"
                        >
                          Book Your Visit
                        </h2>
                        <p
                          id="appointment-modal-description"
                          className="mt-1 text-xs text-slate-500 sm:text-sm"
                        >
                          {validInitialService ? (
                            <>
                              Choose how you’d like to book{' '}
                              <span className="font-semibold text-slate-700">{validInitialService}</span>.
                            </>
                          ) : (
                            'Choose how you’d like to book your appointment.'
                          )}
                        </p>
                      </div>
                      <motion.button
                        type="button"
                        onClick={handleClose}
                        whileHover={reducedMotion ? undefined : { rotate: 90, scale: 1.05 }}
                        whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        aria-label="Close booking options"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342]"
                      >
                        <X className="h-4 w-4" />
                      </motion.button>
                    </div>

                    <motion.div
                      variants={formContainerVariants}
                      initial="hidden"
                      animate="visible"
                      className="mt-6 space-y-3"
                    >
                      {/* Option 1: Book by Call */}
                      <motion.a
                        ref={setFirstChoiceRef}
                        variants={formItemVariants}
                        href={CLINIC_CONFIG.contact.mobileHref}
                        whileHover={reducedMotion ? undefined : { y: -1 }}
                        whileTap={reducedMotion ? undefined : { scale: 0.99 }}
                        className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 text-left transition-all duration-200 hover:border-[#7CB342]/60 hover:bg-[#F7FBF3] hover:shadow-[0_12px_28px_-14px_rgba(85,139,47,0.3)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342] focus-visible:ring-offset-2 sm:p-5"
                      >
                        <div className="flex items-center gap-3.5 sm:gap-4">
                          <div>
                            <span className="block font-display text-base font-bold text-slate-900">
                              Book by Call
                            </span>
                            <span className="mt-0.5 block text-xs text-slate-600 sm:text-sm">
                              Call{' '}
                              <span className="font-semibold text-slate-800">
                                {CLINIC_CONFIG.contact.mobileDisplay}
                              </span>{' '}
                              to schedule directly
                            </span>
                          </div>
                        </div>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-[#558B2F] transition-all duration-300 group-hover:rotate-45 group-hover:border-[#7CB342] group-hover:bg-[#7CB342] group-hover:text-white">
                          <IconArrowUpRight className="h-4 w-4" />
                        </span>
                      </motion.a>

                      {/* Option 2: Book on WhatsApp */}
                      <motion.button
                        variants={formItemVariants}
                        type="button"
                        onClick={() => setStep('whatsapp')}
                        whileHover={reducedMotion ? undefined : { y: -1 }}
                        whileTap={reducedMotion ? undefined : { scale: 0.99 }}
                        className="group flex w-full items-center justify-between gap-4 rounded-2xl border border-[#7CB342]/35 bg-gradient-to-br from-[#F7FBF3] to-[#EAF5DD] p-4 text-left transition-all duration-200 hover:border-[#7CB342] hover:shadow-[0_14px_30px_-14px_rgba(124,179,66,0.5)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342] focus-visible:ring-offset-2 sm:p-5"
                      >
                        <div className="flex items-center gap-3.5 sm:gap-4">
                          <div>
                            <span className="block font-display text-base font-bold text-slate-900">
                              Book on WhatsApp
                            </span>
                            <span className="mt-0.5 block text-xs text-slate-600 sm:text-sm">
                              Fill in your details &amp; send on WhatsApp
                            </span>
                          </div>
                        </div>
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#7CB342] text-white transition-transform duration-300 group-hover:rotate-45 group-hover:bg-[#689F38]">
                          <IconArrowUpRight className="h-4 w-4" />
                        </span>
                      </motion.button>
                    </motion.div>

                    {/* Landline & Clinic Hours Footer */}
                    <div className="mt-5 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t border-slate-100 pt-4 text-xs text-slate-500">
                      <span>
                        Landline:{' '}
                        <a
                          href={CLINIC_CONFIG.contact.landlineHref}
                          className="font-semibold text-slate-700 underline decoration-slate-300 underline-offset-2 transition-colors hover:text-[#558B2F] hover:decoration-[#7CB342]"
                        >
                          {CLINIC_CONFIG.contact.landlineDisplay}
                        </a>
                      </span>
                      <span>
                        {CLINIC_CONFIG.timings.weekdaysLabel} · {CLINIC_CONFIG.timings.hours}
                      </span>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="appointment-form"
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }}
                    animate={
                      reducedMotion
                        ? { opacity: 1 }
                        : {
                            opacity: 1,
                            y: 0,
                            transition: { duration: 0.28, ease: [0.22, 1, 0.36, 1] },
                          }
                    }
                    exit={{ opacity: 0, scale: 0.97, transition: { duration: 0.16 } }}
                  >
                    <button
                      type="button"
                      onClick={() => setStep('choose')}
                      className="mb-3 inline-flex items-center gap-1.5 rounded-full text-xs font-semibold text-[#558B2F] transition-colors hover:text-[#33691E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342]"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                      <span>Back to booking options</span>
                    </button>

                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <h2
                          id="appointment-modal-title"
                          className="font-display text-2xl font-bold text-slate-900"
                        >
                          Book Your Visit
                        </h2>
                        <p
                          id="appointment-modal-description"
                          className="mt-1 text-xs text-slate-500 sm:text-sm"
                        >
                          Fill in your details and we’ll open WhatsApp with your appointment request ready to send.
                        </p>
                      </div>
                      <motion.button
                        type="button"
                        onClick={handleClose}
                        whileHover={reducedMotion ? undefined : { rotate: 90, scale: 1.05 }}
                        whileTap={reducedMotion ? undefined : { scale: 0.92 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        aria-label="Close appointment form"
                        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342]"
                      >
                        <X className="h-4 w-4" />
                      </motion.button>
                    </div>

                    <motion.form
                      noValidate
                      onSubmit={handleSubmit}
                      variants={formContainerVariants}
                      initial="hidden"
                      animate="visible"
                      className="mt-5 space-y-4 sm:mt-6"
                    >
                      <motion.div variants={formItemVariants} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="appt-name"
                            className="block text-xs font-semibold text-slate-700"
                          >
                            Full Name <span className="text-rose-500" aria-hidden="true">*</span>
                          </label>
                          <input
                            ref={setNameInputRef}
                            id="appt-name"
                            name="name"
                            type="text"
                            required
                            aria-required="true"
                            aria-invalid={Boolean(errors.name) || undefined}
                            aria-describedby={errors.name ? 'appt-name-error' : undefined}
                            autoComplete="name"
                            maxLength={MAX_NAME_LENGTH}
                            value={name}
                            onChange={(e) => handleNameChange(e.target.value)}
                            placeholder="Your name"
                            className={`mt-1.5 w-full rounded-xl border bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 ${
                              errors.name
                                ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                                : 'border-slate-200 focus:border-[#7CB342] focus:ring-[#7CB342]/20'
                            }`}
                          />
                          {errors.name && (
                            <p
                              id="appt-name-error"
                              role="alert"
                              className="mt-1 text-xs font-medium text-rose-600"
                            >
                              {errors.name}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="appt-phone"
                            className="block text-xs font-semibold text-slate-700"
                          >
                            Phone Number <span className="text-rose-500" aria-hidden="true">*</span>
                          </label>
                          <input
                            ref={phoneInputRef}
                            id="appt-phone"
                            name="phone"
                            type="tel"
                            inputMode="tel"
                            required
                            aria-required="true"
                            aria-invalid={Boolean(errors.phone) || undefined}
                            aria-describedby={errors.phone ? 'appt-phone-error' : undefined}
                            autoComplete="tel"
                            maxLength={MAX_PHONE_INPUT_LENGTH}
                            value={phone}
                            onChange={(e) => handlePhoneChange(e.target.value)}
                            placeholder="10-digit mobile number"
                            className={`mt-1.5 w-full rounded-xl border bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 ${
                              errors.phone
                                ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                                : 'border-slate-200 focus:border-[#7CB342] focus:ring-[#7CB342]/20'
                            }`}
                          />
                          {errors.phone && (
                            <p
                              id="appt-phone-error"
                              role="alert"
                              className="mt-1 text-xs font-medium text-rose-600"
                            >
                              {errors.phone}
                            </p>
                          )}
                        </div>
                      </motion.div>

                      <motion.div variants={formItemVariants} className="relative z-20 grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div>
                          <label
                            htmlFor="appt-date"
                            className="block text-xs font-semibold text-slate-700"
                          >
                            Preferred Date
                          </label>
                          <DatePicker
                            id="appt-date"
                            value={preferredDate}
                            onChange={handleDateChange}
                            ariaInvalid={Boolean(errors.preferredDate)}
                            ariaDescribedBy={
                              errors.preferredDate ? 'appt-date-error' : undefined
                            }
                          />
                          {errors.preferredDate && (
                            <p
                              id="appt-date-error"
                              role="alert"
                              className="mt-1 text-xs font-medium text-rose-600"
                            >
                              {errors.preferredDate}
                            </p>
                          )}
                        </div>

                        <div>
                          <label
                            htmlFor="appt-service"
                            className="block text-xs font-semibold text-slate-700"
                          >
                            Service
                          </label>
                          <ServiceSelect
                            id="appt-service"
                            value={service}
                            options={SERVICE_TITLES}
                            onChange={setServiceOverride}
                          />
                        </div>
                      </motion.div>

                      <motion.div variants={formItemVariants}>
                        <div className="flex items-baseline justify-between gap-2">
                          <label
                            htmlFor="appt-message"
                            className="block text-xs font-semibold text-slate-700"
                          >
                            Message (Optional)
                          </label>
                          <span
                            id="appt-message-count"
                            className={`text-[11px] font-medium tabular-nums ${
                              message.length > MAX_MESSAGE_LENGTH
                                ? 'text-rose-600'
                                : 'text-slate-500'
                            }`}
                          >
                            {message.length}/{MAX_MESSAGE_LENGTH}
                          </span>
                        </div>
                        <textarea
                          ref={messageInputRef}
                          id="appt-message"
                          name="message"
                          rows={3}
                          maxLength={MAX_MESSAGE_LENGTH}
                          aria-invalid={Boolean(errors.message) || undefined}
                          aria-describedby={
                            errors.message
                              ? 'appt-message-error appt-message-count'
                              : 'appt-message-count'
                          }
                          value={message}
                          onChange={(e) => handleMessageChange(e.target.value)}
                          placeholder="Preferred time slot or any questions..."
                          className={`mt-1.5 w-full resize-none rounded-xl border bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 ${
                            errors.message
                              ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/20'
                              : 'border-slate-200 focus:border-[#7CB342] focus:ring-[#7CB342]/20'
                          }`}
                        />
                        {errors.message && (
                          <p
                            id="appt-message-error"
                            role="alert"
                            className="mt-1 text-xs font-medium text-rose-600"
                          >
                            {errors.message}
                          </p>
                        )}
                      </motion.div>

                      <motion.div variants={formItemVariants}>
                        <motion.button
                          type="submit"
                          whileHover={reducedMotion ? undefined : { scale: 1.015 }}
                          whileTap={reducedMotion ? undefined : { scale: 0.985 }}
                          transition={{ duration: 0.16, ease: 'easeOut' }}
                          className="flex w-full items-center justify-center rounded-full bg-[#7CB342] px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_26px_-10px_rgba(124,179,66,0.65)] transition-colors hover:bg-[#689F38] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342] focus-visible:ring-offset-2"
                        >
                          <span>Send Request on WhatsApp</span>
                        </motion.button>
                      </motion.div>
                    </motion.form>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

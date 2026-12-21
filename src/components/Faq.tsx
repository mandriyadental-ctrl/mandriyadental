import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { FAQS } from '../data/faq';
import { RevealWords } from './VisualAssets';

interface FaqProps {
  reducedMotion: boolean;
}

export const Faq: React.FC<FaqProps> = ({ reducedMotion }) => {
  const [openId, setOpenId] = useState<string | null>(null);

  const handleToggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="relative py-16 sm:py-24"
    >
      <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start lg:gap-14">
          {/* Left: Editorial Heading & Intro */}
          <div className="lg:col-span-5">
            <h2
              id="faq-heading"
              data-reveal-heading
              className="font-display text-3xl font-semibold leading-[1.1] tracking-tight text-slate-900 sm:text-5xl"
            >
              <RevealWords
                segments={[
                  { text: 'Frequently Asked' },
                  { text: 'Questions', italic: true, className: 'text-[#7CB342]' },
                ]}
              />
            </h2>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
              Quick answers about our dental clinic in Sundarapuram, Coimbatore, available
              treatments, opening hours, and booking your visit.
            </p>
          </div>

          {/* Right: 5 Click-to-View Accordion Questions */}
          <div className="space-y-3 lg:col-span-7">
            {FAQS.map((item) => {
              const isOpen = openId === item.id;
              const buttonId = `faq-question-${item.id}`;
              const panelId = `faq-answer-${item.id}`;

              return (
                <div
                  key={item.id}
                  className={`rounded-2xl border bg-white/92 backdrop-blur-sm transition-all duration-300 ${
                    isOpen
                      ? 'border-[#7CB342]/50 shadow-[0_16px_36px_-18px_rgba(124,179,66,0.32)]'
                      : 'border-[#7CB342]/20 shadow-[0_10px_28px_-18px_rgba(124,179,66,0.18)] hover:border-[#7CB342]/40'
                  }`}
                >
                  <h3 className="m-0">
                    <button
                      type="button"
                      id={buttonId}
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => handleToggle(item.id)}
                      className="flex w-full items-center justify-between gap-4 rounded-2xl px-5 py-4 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342] focus-visible:ring-inset sm:px-6 sm:py-5"
                    >
                      <span className="font-display text-[15px] font-semibold leading-snug text-slate-900 sm:text-lg">
                        {item.question}
                      </span>
                      <span
                        aria-hidden="true"
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                          isOpen
                            ? 'bg-[#7CB342] text-white'
                            : 'bg-[#F1F8E9] text-[#558B2F]'
                        }`}
                      >
                        <svg
                          viewBox="0 0 16 16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.9}
                          strokeLinecap="round"
                          className="h-3.5 w-3.5"
                        >
                          <path d="M3 8h10" />
                          <path
                            d="M8 3v10"
                            className={`origin-center transition-transform duration-300 ${
                              isOpen ? 'scale-y-0 opacity-0' : 'scale-y-100 opacity-100'
                            }`}
                          />
                        </svg>
                      </span>
                    </button>
                  </h3>

                  <motion.div
                    id={panelId}
                    role="region"
                    aria-labelledby={buttonId}
                    aria-hidden={!isOpen}
                    initial={false}
                    animate={{
                      height: isOpen ? 'auto' : 0,
                      opacity: isOpen ? 1 : 0,
                    }}
                    transition={{
                      duration: reducedMotion ? 0 : 0.28,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="overflow-hidden"
                  >
                    <div className="border-t border-slate-100 px-5 pt-3.5 pb-4 text-sm leading-relaxed text-slate-600 sm:px-6 sm:pt-4 sm:pb-5 sm:text-[15px]">
                      {item.answer}
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

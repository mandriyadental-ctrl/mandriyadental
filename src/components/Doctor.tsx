import React from 'react';
import { motion, type Variants } from 'framer-motion';
import { CLINIC_CONFIG } from '../data/config';
import { IconArrowUpRight } from './PremiumIcons';
import { DoctorWaveBackdrop } from './VisualAssets';

interface DoctorProps {
  onBookClick: () => void;
  reducedMotion: boolean;
}

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const Doctor: React.FC<DoctorProps> = ({ onBookClick, reducedMotion }) => {
  const { doctor } = CLINIC_CONFIG;

  const containerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: reducedMotion ? 0 : 0.08,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reducedMotion ? 0.25 : 0.6,
        ease: EASE_OUT,
      },
    },
  };

  return (
    <section
      id="doctor"
      aria-labelledby="doctor-heading"
      className="relative overflow-hidden bg-[#FAFBF7] py-24 sm:py-32"
    >
      <DoctorWaveBackdrop />
      <div className="relative z-10 mx-auto max-w-[1320px] px-6 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-12 min-[900px]:grid-cols-12 min-[900px]:gap-16">
          {/* Left: Tall 4:5 Portrait Frame with 16px Green Offset Outline */}
          <motion.div
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 'some' }}
            transition={{
              duration: reducedMotion ? 0.25 : 0.6,
              ease: EASE_OUT,
            }}
            className="min-[900px]:col-span-5"
          >
            <div className="pr-4 pb-4">
              <div className="relative w-full">
                {/* 16px offset outline frame in brand green */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 translate-x-4 translate-y-4 rounded-xl border border-[#7CB342]"
                />

                {/* Portrait Slot */}
                <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl border border-slate-200/80 bg-white shadow-[0_24px_60px_-20px_rgba(62,107,28,0.18)]">
                  <motion.div
                    initial={reducedMotion ? false : { scale: 1.03 }}
                    whileInView={{ scale: 1 }}
                    viewport={{ once: true, amount: 'some' }}
                    transition={{
                      duration: reducedMotion ? 0 : 1.1,
                      ease: EASE_OUT,
                    }}
                    className="h-full w-full"
                  >
                    {doctor.photoPath ? (
                      <img
                        src={doctor.photoPath}
                        alt={`${doctor.fullName}, ${doctor.qualification} — Dentist in Sundarapuram, Coimbatore at Mandriya Dental Clinic`}
                        width={1025}
                        height={1535}
                        className="h-full w-full object-cover object-top"
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div
                        role="img"
                        aria-label={`${doctor.fullName} portrait placeholder`}
                        className="h-full w-full bg-[#E8ECE4]"
                      />
                    )}
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Right: Editorial Bio & Credentials */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 'some' }}
            className="min-[900px]:col-span-7"
          >
            <motion.h2
              id="doctor-heading"
              variants={itemVariants}
              className="font-display text-3xl font-semibold leading-[1.05] tracking-[-0.02em] text-slate-900 sm:text-5xl"
            >
              Care Led by{' '}
              <span className="font-serif-italic font-normal text-[#7CB342]">
                {doctor.name}
              </span>
            </motion.h2>

            <motion.div
              variants={itemVariants}
              className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-slate-200 pb-6 text-sm text-slate-700"
            >
              <span className="font-medium text-slate-900">{doctor.role}</span>
              <span className="h-3.5 w-px bg-slate-300" aria-hidden="true" />
              <span>{doctor.registrationLabel}</span>
            </motion.div>

            <motion.div variants={itemVariants} className="mt-6">
              <p className="max-w-[46ch] text-base leading-[1.7] text-slate-600 sm:text-lg sm:leading-[1.7]">
                {doctor.bio}
              </p>
              <p className="mt-4 font-serif-italic text-xl text-slate-700">
                — {doctor.fullName}
              </p>
            </motion.div>

            <motion.dl
              variants={itemVariants}
              className="mt-8 grid grid-cols-1 border-y border-slate-200 min-[480px]:grid-cols-2"
            >
              <div className="border-b border-slate-200 py-4 min-[480px]:border-r min-[480px]:border-b-0 min-[480px]:pr-6">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Qualification
                </dt>
                <dd className="mt-1.5 font-display text-base font-semibold text-slate-900">
                  {doctor.qualification}
                </dd>
              </div>
              <div className="py-4 min-[480px]:pl-6">
                <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500">
                  Clinic Location
                </dt>
                <dd className="mt-1.5 font-display text-base font-semibold text-slate-900">
                  {CLINIC_CONFIG.address.locality}
                </dd>
              </div>
            </motion.dl>

            <motion.div variants={itemVariants} className="mt-8">
              <button
                type="button"
                onClick={onBookClick}
                className="group inline-flex items-center gap-3 rounded-full bg-[#7CB342] py-2 pl-6 pr-2 text-sm font-semibold text-white shadow-[0_12px_28px_-10px_rgba(124,179,66,0.6)] transition-colors hover:bg-[#689F38] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7CB342] focus-visible:ring-offset-2"
              >
                <span>Book a Consultation</span>
                <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#7CB342] transition-transform duration-300 group-hover:rotate-45">
                  <IconArrowUpRight className="h-4 w-4" />
                </span>
              </button>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

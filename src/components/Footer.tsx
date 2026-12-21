import React from 'react';
import { CLINIC_CONFIG } from '../data/config';
import { IconArrowUpRight, IconInstagram } from './PremiumIcons';

interface FooterProps {
  onNavigate?: (href: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { address, contact, timings, footer, navLinks } = CLINIC_CONFIG;
  const footerLinks = [
    ...navLinks.slice(0, -1),
    { label: 'FAQ', href: '#faq' },
    navLinks[navLinks.length - 1],
  ];

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate(href);
      return;
    }
    if (!href.startsWith('#')) return;
    const targetId = href.slice(1);
    const target = targetId ? document.getElementById(targetId) : null;
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <footer className="relative w-full px-3 pt-2 pb-6 sm:px-5 sm:pb-8">
      <div className="relative w-full overflow-hidden rounded-[28px] bg-[#16260E] px-6 py-12 text-white sm:px-10 lg:px-16">
        {/* Clinic greenery wall background photograph */}
        <img
          src="/Footer.webp"
          alt=""
          aria-hidden="true"
          width={1029}
          height={584}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center select-none"
          loading="lazy"
          decoding="async"
        />

        {/* Dark botanical scrim for crisp footer link and text legibility */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[1]"
          style={{
            background:
              'linear-gradient(180deg, rgba(14, 24, 10, 0.80) 0%, rgba(18, 32, 12, 0.72) 48%, rgba(10, 18, 7, 0.88) 100%)',
          }}
        />

        <div className="relative z-10">
          <h2 className="sr-only">Clinic Links, Contact Details and Hours</h2>
          <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-12">
            {/* Brand */}
            <div className="lg:col-span-4">
              <img
                src="/Mandriya-logo-light.webp"
                alt="Mandriya The Modern Dentistry — Mandriya Dental Clinic, Coimbatore"
                width={600}
                height={200}
                className="h-11 w-auto object-contain sm:h-12"
                loading="lazy"
                decoding="async"
              />
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#DCEDC8]/85">
                Mandriya The Modern Dentistry — a hygiene-focused dental clinic in
                Sundarapuram, Coimbatore, offering personalized care by a trusted dentist in
                Coimbatore.
              </p>
              <a
                href={contact.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                referrerPolicy="no-referrer"
                aria-label="Follow Mandriya Dental on Instagram (@mandriya_dental)"
                className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition-colors hover:border-[#C5E1A5]/60 hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C5E1A5]"
              >
                <IconInstagram className="h-4 w-4 text-[#C5E1A5]" />
                <span>{contact.instagramHandle}</span>
                <IconArrowUpRight className="h-3.5 w-3.5 text-[#C5E1A5]/85" />
              </a>
            </div>

            {/* Quick Links */}
            <div className="lg:col-span-2">
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-[#C5E1A5]">
                Quick Links
              </h3>
              <ul className="mt-4 space-y-2.5">
                {footerLinks.map((link) => (
                  <li key={link.href}>
                    <a
                      href={link.href}
                      onClick={(e) => handleLinkClick(e, link.href)}
                      className="text-sm text-white/85 transition-colors hover:text-white"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            {/* Address & Contact (hidden below lg to keep mobile/tablet footer concise) */}
            <div className="hidden lg:col-span-3 lg:block">
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-[#C5E1A5]">
                Address & Phone
              </h3>
              <p className="mt-4 text-sm leading-relaxed text-white/90">
                {address.line1}
                <br />
                {address.line2}
                <br />
                <span className="text-[#C5E1A5]/85">{address.landmark}</span>
              </p>
              <div className="mt-3 space-y-1 text-sm text-white/90">
                <p>
                  Mobile:{' '}
                  <a href={contact.mobileHref} className="font-semibold hover:underline">
                    {contact.mobileDisplay}
                  </a>
                </p>
                <p>
                  Landline:{' '}
                  <a href={contact.landlineHref} className="font-semibold hover:underline">
                    {contact.landlineDisplay}
                  </a>
                </p>
                <p>
                  Email:{' '}
                  <a href={contact.emailHref} className="font-semibold hover:underline">
                    {contact.email}
                  </a>
                </p>
              </div>
            </div>

            {/* Timings (hidden below lg to keep mobile/tablet footer concise) */}
            <div className="hidden lg:col-span-3 lg:block">
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-[#C5E1A5]">
                Timings
              </h3>
              <p className="mt-4 text-sm text-white/90">
                {timings.weekdaysFull}
                <br />
                <span className="font-semibold text-white">{timings.hours}</span>
              </p>
              <p className="mt-2 text-sm text-white/90">
                {timings.sundayLabel}:{' '}
                <span className="font-semibold text-white">{timings.sundayHours}</span>
              </p>
            </div>
          </div>

          {/* Bottom Legal / Registration Bar */}
          <div className="mt-10 flex flex-col items-start justify-between gap-2 border-t border-white/15 pt-6 text-xs text-[#DCEDC8]/80 sm:flex-row sm:items-center">
            <p>{footer.copyright}</p>
            <p>{footer.registrationLine}</p>
          </div>
        </div>
      </div>
    </footer>
  );
};

/**
 * Central clinic configuration for Mandriya Dental.
 * Keep all clinic text, contact details, and timings here so they are easy to edit.
 */

export const SUNDAY_TIMINGS = 'Closed';

export const CLINIC_CONFIG = {
  shortName: 'Mandriya Dental',
  fullName: 'Mandriya Dental Clinic',
  ghostWord: 'Mandriya',
  tagline: 'The Modern Dentistry',
  heroDescription:
    'Comprehensive dental care for you and your family, with personalized treatment focused on your oral health, comfort and smile.',

  address: {
    line1: 'No. 5N / 28, Madukkarai Road',
    line2: 'Sundarapuram, Coimbatore - 641024',
    landmark: 'Near Axis Bank, Madukkarai Road',
    full: 'No. 5N / 28, Madukkarai Road, Sundarapuram, Coimbatore - 641024 (Near Axis Bank, Madukkarai Road)',
    // TODO: [CONFIRM] Replace with exact Google Maps place URL and embed URL for Mandriya Dental
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=Mandriya+Dental+No.+5+N%2F28+Madukkarai+Road+Sundarapuram+Coimbatore+641024',
    googleMapsEmbedUrl:
      'https://www.google.com/maps?q=Madukkarai+Road,+Sundarapuram,+Coimbatore,+Tamil+Nadu+641024&output=embed',
  },

  contact: {
    mobileDisplay: '95003 97388',
    mobileRaw: '9500397388',
    mobileHref: 'tel:+919500397388',
    landlineDisplay: '0422 461 8388',
    landlineHref: 'tel:+914224618388',
    email: 'support@mandriyadental.in',
    emailHref: 'mailto:support@mandriyadental.in',
    websiteDisplay: 'www.mandriyadental.com',
    websiteHref: 'https://www.mandriyadental.com',
    instagramHandle: '@mandriya_dental',
    instagramUrl: 'https://www.instagram.com/mandriya_dental/',
    whatsappNumber: '919500397388',
    whatsappDefaultMessage:
      "Hello, I'd like to book an appointment at Mandriya Dental",
  },

  timings: {
    weekdaysLabel: 'Mon–Sat',
    weekdaysFull: 'Monday – Saturday',
    hours: '10:30 AM – 9:00 PM',
    sundayLabel: 'Sunday',
    sundayHours: SUNDAY_TIMINGS,
  },

  rating: {
    score: '5.0 / 5',
    count: 16,
    source: 'Justdial',
    heroLabel: 'Justdial rating (16 ratings)',
    badgeLabel: '5.0 / 5 · 16 ratings on Justdial',
  },

  doctor: {
    name: 'Dr. A. Manoj',
    qualification: 'BDS, MDS',
    fullName: 'Dr. A. Manoj',
    role: 'Prosthodontist and Implantologist',
    registrationNumber: '30588',
    registrationLabel: 'Dental Council Reg. No. 30588',
    bio: 'Led by Dr. A. Manoj (Prosthodontist and Implantologist), Mandriya Dental focuses on clear communication, gentle chairside care, and personalized treatment plans tailored to each patient’s oral health needs.',
    photoPath: '/Dr.Manoj.webp' as string | null,
  },

  whyChooseUs: [
    {
      id: 'personalized',
      title: 'Personalized Dental Care',
      description: 'Treatment planned according to individual patient needs.',
      icon: 'heart-handshake' as const,
      image: '/Why Us/1.webp',
      imagePosition: 'object-[58%_22%]',
    },
    {
      id: 'professional',
      title: 'Professional Dental Care',
      description: 'Led by Dr. A. Manoj, BDS, MDS — Prosthodontist and Implantologist.',
      icon: 'stethoscope' as const,
      image: '/Why Us/2.webp',
      imagePosition: 'object-[36%_center]',
    },
    {
      id: 'hygiene',
      title: 'Hygiene-Focused Environment',
      description: 'A clean, well-maintained clinic.',
      icon: 'shield-check' as const,
      image: '/Why Us/3.webp',
      imagePosition: 'object-[66%_center]',
    },
    {
      id: 'friendly',
      title: 'Patient-Friendly Approach',
      description: 'Friendly doctor and staff, helpful communication.',
      icon: 'smile' as const,
      image: '/Why Us/4.webp',
      imagePosition: 'object-[35%_18%]',
    },
    {
      id: 'booking',
      title: 'Easy Appointment Access',
      description: 'Book by call or WhatsApp.',
      icon: 'calendar-check' as const,
      image: '/Why Us/5.webp',
      imagePosition: 'object-[60%_center]',
    },
  ],

  navLinks: [
    { label: 'Home', href: '#home' },
    { label: 'Services', href: '#services' },
    { label: 'Doctor', href: '#doctor' },
    { label: 'About', href: '#why-us' },
    { label: 'Reviews', href: '#reviews' },
    { label: 'Contact', href: '#contact' },
  ],

  footer: {
    copyright: '© 2026 Mandriya Dental',
    registrationLine: 'Dental Council Reg. No. 30588',
  },
} as const;

export function buildWhatsAppLink(message: string = CLINIC_CONFIG.contact.whatsappDefaultMessage): string {
  return `https://wa.me/${CLINIC_CONFIG.contact.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

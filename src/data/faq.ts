export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQS: readonly FaqItem[] = [
  {
    id: 'location',
    question: 'Where is Mandriya Dental Clinic located in Coimbatore?',
    answer:
      'Mandriya Dental Clinic is located at No. 5N / 28, Madukkarai Road, Sundarapuram, Coimbatore - 641024 (Near Axis Bank, Madukkarai Road).',
  },
  {
    id: 'hours',
    question: 'What are the clinic’s opening hours?',
    answer:
      'The clinic is open Monday to Saturday from 10:30 AM to 9:00 PM, and remains closed on Sunday.',
  },
  {
    id: 'doctor',
    question: 'Who leads dental care at Mandriya Dental Clinic?',
    answer:
      'Dental care at Mandriya Dental is led by Dr. A. Manoj, BDS, MDS — Prosthodontist and Implantologist (Dental Council Reg. No. 30588).',
  },
  {
    id: 'treatments',
    question: 'Are dental implants and other treatments available?',
    answer:
      'Yes. We offer 17 treatments including Implant Dentistry, Full Mouth Rehabilitation, Smile Designing, Clear Aligners, Root Canal Treatment, Ceramic Crowns & Bridges, BPS Dentures, Orthodontic Treatments, Laser Dentistry, TMJ Disorders, Dental Care for Children, and General & Geriatric Dentistry.',
  },
  {
    id: 'booking',
    question: 'How can I book an appointment?',
    answer:
      'You can book directly by calling 95003 97388 (or landline 0422 461 8388), or by clicking Book Appointment on this page to send your preferred date and treatment on WhatsApp.',
  },
];

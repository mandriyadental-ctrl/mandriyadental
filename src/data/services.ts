export interface DentalService {
  id: string;
  number: string;
  title: string;
  description: string;
  image: string;
  imagePosition?: string;
}

export const SERVICES: readonly DentalService[] = [
  {
    id: 'implant-dentistry',
    number: '01',
    title: 'Implant Dentistry',
    description:
      'Long-lasting dental implant solutions designed to replace missing teeth with natural-looking strength, stability and function.',
    image: '/Services/9.webp',
  },
  {
    id: 'full-mouth-rehabilitation',
    number: '02',
    title: 'Full Mouth Rehabilitation',
    description:
      'Comprehensive, individualized restorative and prosthodontic care to rebuild full oral health, bite harmony and function.',
    image: '/Services/10.webp',
  },
  {
    id: 'smile-designing',
    number: '03',
    title: 'Smile Designing',
    description:
      'Thoughtfully planned aesthetic treatments tailored to your facial harmony to refine tooth shape, shade and smile balance.',
    image: '/Services/16.webp',
  },
  {
    id: 'clear-aligners',
    number: '04',
    title: 'Clear Aligners',
    description:
      'Discreet, custom-fitted removable aligners designed to gradually straighten teeth with everyday comfort and convenience.',
    image: '/Services/14.webp',
  },
  {
    id: 'dental-consultation',
    number: '05',
    title: 'Dental Consultation',
    description:
      'Comprehensive dental consultation and assessment for your oral-health concerns.',
    image: '/Services/1.webp',
    imagePosition: 'object-[center_28%]',
  },
  {
    id: 'ceramic-crowns-bridges',
    number: '06',
    title: 'Ceramic Crowns & Bridges',
    description:
      'Restore and protect damaged teeth with crowns, or replace missing teeth by bridging the gap between supporting teeth.',
    image: '/Services/2.webp',
  },
  {
    id: 'composite-bonding',
    number: '07',
    title: 'Composite Bonding',
    description:
      'Tooth-coloured composite material to improve the appearance of teeth by addressing selected chips, shape irregularities and aesthetic concerns.',
    image: '/Services/3.webp',
    imagePosition: 'object-[center_62%]',
  },
  {
    id: 'fixed-prosthodontics',
    number: '08',
    title: 'Fixed Prosthodontics',
    description:
      'Fixed prosthodontic solutions designed to restore dental function, structure and aesthetics.',
    image: '/Services/4.webp',
  },
  {
    id: 'bps-dentures',
    number: '09',
    title: 'BPS Dentures',
    description:
      'Modern denture solutions designed to restore oral function and help patients regain confidence in their smile.',
    image: '/Services/5.webp',
  },
  {
    id: 'root-canal-treatment',
    number: '10',
    title: 'Root Canal Treatment',
    description:
      'Treatment aimed at addressing infection or damage within a tooth while helping preserve the natural tooth.',
    image: '/Services/6.webp',
  },
  {
    id: 'dental-care-for-children',
    number: '11',
    title: 'Dental Care for Children',
    description:
      'Gentle and patient-focused dental care for younger patients.',
    image: '/Services/7.webp',
    imagePosition: 'object-[center_22%]',
  },
  {
    id: 'cosmetic-dentistry',
    number: '12',
    title: 'Cosmetic Dentistry',
    description:
      'Enhance the appearance of your smile with personalized aesthetic dental solutions.',
    image: '/Services/8.webp',
    imagePosition: 'object-[center_28%]',
  },
  {
    id: 'general-dentistry',
    number: '13',
    title: 'General Dentistry',
    description:
      'Routine dental check-ups, cleanings, fillings and preventive care to keep your teeth and gums healthy every day.',
    image: '/Services/11.webp',
  },
  {
    id: 'geriatric-dentistry',
    number: '14',
    title: 'Geriatric Dentistry',
    description:
      'Gentle, specialized dental care tailored to the oral-health, comfort and restorative needs of older adults.',
    image: '/Services/12.webp',
    imagePosition: 'object-[center_22%]',
  },
  {
    id: 'orthodontic-treatments',
    number: '15',
    title: 'Orthodontic Treatments',
    description:
      'Braces and alignment therapies planned to gently guide teeth and jaws into healthier, well-balanced positions.',
    image: '/Services/13.webp',
  },
  {
    id: 'tmj-disorders',
    number: '16',
    title: 'TMJ Disorders',
    description:
      'Focused diagnosis and conservative management for jaw joint pain, clicking, bite tension and temporomandibular discomfort.',
    image: '/Services/15.webp',
  },
  {
    id: 'laser-dentistry',
    number: '17',
    title: 'Laser Dentistry',
    description:
      'Minimally invasive dental laser procedures supporting precision soft-tissue care, reduced discomfort and smoother healing.',
    image: '/Services/17.webp',
  },
];

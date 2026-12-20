export interface PatientReview {
  id: string;
  name: string;
  theme: string;
  text: string;
  source: 'Justdial' | 'Google' | 'Patient Feedback';
}

export const REVIEWS: readonly PatientReview[] = [
  {
    id: 'rev-1',
    name: 'Bexell Franklin',
    theme: 'Wisdom Tooth Removal',
    text: 'I had an excellent experience at this dental hospital for my wisdom tooth removal. The service was top-notch and very quick, making the entire process smooth and stress-free.',
    source: 'Google',
  },
  {
    id: 'rev-2',
    name: 'Nirmal',
    theme: 'Prompt Treatment',
    text: 'Well treatment and quick decision of the treatment.',
    source: 'Google',
  },
  {
    id: 'rev-3',
    name: 'Manoj Kumar',
    theme: 'Pain Relief',
    text: 'Dr manoj is good dentist with my experience. Today i am consult four dentist in my area. Three dentist only focus money aspect. Dont give proper result my pain. But dr manoj Only relief my pain. Thank you sir.',
    source: 'Google',
  },
  {
    id: 'rev-4',
    name: 'Mahesh Kumar K',
    theme: 'Clear Explanation',
    text: 'Good clear explanation and treatment is also good.',
    source: 'Google',
  },
  {
    id: 'rev-5',
    name: 'Anitha Vignesh',
    theme: 'Experienced Care',
    text: 'The dentist here has great experience in all the treatment procedures and does everything on the go. I highly recommend him for all teeth related issues.',
    source: 'Google',
  },
  {
    id: 'rev-6',
    name: 'Naga Rajan',
    theme: 'Quality Care',
    text: 'Best dental treatment.',
    source: 'Google',
  },
  {
    id: 'rev-7',
    name: 'Dr Prasath',
    theme: 'Clean & Hygienic',
    text: 'Best place for all your dental needs. Very good infrastructure. Neat and clean. Well maintained. Highly recommended.',
    source: 'Google',
  },
  {
    id: 'rev-8',
    name: 'Nitheesh Kumar',
    theme: 'Best Treatment',
    text: 'Well experienced and provided the best treatment. Highly recommend.',
    source: 'Google',
  },
];

export interface LeadEmail {
  address: string;
  type: 'recruiter/HR' | 'general/contact';
  reasoning?: string;
}

export interface Lead {
  id: string;
  name: string;
  address: string;
  phone: string;
  website: string;
  industry: string;
  city: string;
  country: string;
  rating?: number;
  userRatingsTotal?: number;
  placeId: string;
  emails?: LeadEmail[];
  summary?: string;
  createdAt: string;
}

export interface CountryData {
  name: string;
  code: string;
}

export const SECTORS = [
  'IT & Software',
  'Restaurants & Cafes',
  'Marketing Agencies',
  'Real Estate',
  'Healthcare & Clinics',
  'Education & Schools',
  'Legal Services',
  'Finance & Accounting',
  'Construction & Architecture',
  'Retail & E-commerce',
  'Dental Clinics',
  'Beauty Salons',
  'Gyms & Fitness',
  'Auto Repair',
  'Law Firms'
];

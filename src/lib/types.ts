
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
  cities: string[];
}

export const COUNTRIES: CountryData[] = [
  { name: 'United States', code: 'US', cities: ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Miami'] },
  { name: 'United Kingdom', code: 'UK', cities: ['London', 'Manchester', 'Birmingham', 'Glasgow', 'Liverpool'] },
  { name: 'Germany', code: 'DE', cities: ['Berlin', 'Munich', 'Hamburg', 'Frankfurt', 'Cologne'] },
  { name: 'France', code: 'FR', cities: ['Paris', 'Lyon', 'Marseille', 'Toulouse', 'Nice'] },
  { name: 'Canada', code: 'CA', cities: ['Toronto', 'Vancouver', 'Montreal', 'Ottawa', 'Calgary'] },
  { name: 'Australia', code: 'AU', cities: ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide'] }
];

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
  'Retail & E-commerce'
];

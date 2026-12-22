export interface IndustryCategory {
  category: string;
  sectors: string[];
}

export const SEEDED_INDUSTRIES: IndustryCategory[] = [
  {
    category: 'Technology & Digital',
    sectors: [
      'IT & Software Development',
      'Web Agencies & Digital Marketing',
      'Cybersecurity & Cloud Solutions',
      'AI & Data Analytics',
      'Telecommunications',
      'SaaS & Tech Startups'
    ]
  },
  {
    category: 'Consulting & Professional Services',
    sectors: [
      'Marketing & Advertising Agencies',
      'Law Firms & Legal Services',
      'Accounting, Audit & Tax Advisory',
      'Management & Strategy Consulting',
      'HR & Recruitment Agencies',
      'Notaries & Bailiffs'
    ]
  },
  {
    category: 'Real Estate & Construction',
    sectors: [
      'Real Estate Agencies & Brokers',
      'Architecture & Urban Planning',
      'Construction, Building & BTP',
      'Interior Design & Renovation',
      'Property Management'
    ]
  },
  {
    category: 'Healthcare & Medical',
    sectors: [
      'Clinics & Medical Centers',
      'Dental Clinics & Dentists',
      'Pharmacies & Laboratories',
      'Physical Therapy & Wellness Clinics',
      'Veterinary Clinics',
      'Optical & Hearing Centers'
    ]
  },
  {
    category: 'Hospitality, Food & Tourism',
    sectors: [
      'Restaurants, Cafes & Bistros',
      'Hotels, Resorts & Luxury Stays',
      'Fast Food & Catering Services',
      'Travel Agencies & Tour Operators',
      'Bars, Lounges & Nightclubs'
    ]
  },
  {
    category: 'Finance, Banking & Insurance',
    sectors: [
      'Banks & Financial Institutions',
      'Insurance Brokers & Agencies',
      'Wealth Management & Investment Funds',
      'Mortgage & Credit Brokers'
    ]
  },
  {
    category: 'Retail & Commerce',
    sectors: [
      'Retail Stores & Boutiques',
      'E-commerce & Wholesale',
      'Supermarkets & Grocery Chains',
      'Electronics & Home Appliances',
      'Fashion, Apparel & Luxury Goods'
    ]
  },
  {
    category: 'Industry, Logistics & Automotive',
    sectors: [
      'Automotive Dealerships & Garages',
      'Transport & Logistics Companies',
      'Manufacturing & Industrial Plants',
      'Warehousing & Supply Chain',
      'Renewable Energy & Solar Installations'
    ]
  },
  {
    category: 'Education & Training',
    sectors: [
      'Private Schools & Universities',
      'Vocational Training Centers',
      'Language Institutes & Tutoring',
      'Driving Schools'
    ]
  },
  {
    category: 'Beauty, Wellness & Fitness',
    sectors: [
      'Hair Salons & Barbershops',
      'Spa, Beauty & Esthetic Clinics',
      'Gyms, Fitness Centers & Yoga Studios'
    ]
  }
];

// Flat list of all sector names for select dropdowns
export const FLAT_SECTORS: string[] = SEEDED_INDUSTRIES.flatMap(cat => cat.sectors);

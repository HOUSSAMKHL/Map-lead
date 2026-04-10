export type EmailType = 'recruiter/HR' | 'general/contact';

export interface Lead {
  id: string;
  name: string;
  address: string;
  phone: string;
  website: string;
  industry: string;
  city: string;
  country: string;
  emails: {
    address: string;
    type: EmailType;
    reasoning?: string;
  }[];
  relevanceScore?: number;
  summary?: string;
  createdAt: string;
}

export interface SearchHistory {
  id: string;
  query: string;
  location: string;
  resultCount: number;
  timestamp: string;
}
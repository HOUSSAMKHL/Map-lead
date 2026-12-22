export interface CountryItem {
  name: string;
  code: string;
  flag: string;
  region: string;
  phoneCode?: string;
}

export const SEEDED_COUNTRIES: CountryItem[] = [
  { name: 'Morocco (Maroc)', code: 'MA', flag: '🇲🇦', region: 'Africa', phoneCode: '+212' },
  { name: 'France', code: 'FR', flag: '🇫🇷', region: 'Europe', phoneCode: '+33' },
  { name: 'Germany (Allemagne)', code: 'DE', flag: '🇩🇪', region: 'Europe', phoneCode: '+49' },
  { name: 'Austria (Autriche)', code: 'AT', flag: '🇦🇹', region: 'Europe', phoneCode: '+43' },
];

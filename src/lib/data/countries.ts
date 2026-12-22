export interface CountryItem {
  name: string;
  code: string;
  flag: string;
  region: string;
  phoneCode?: string;
}

export const SEEDED_COUNTRIES: CountryItem[] = [
  // Europe
  { name: 'France', code: 'FR', flag: '🇫🇷', region: 'Europe', phoneCode: '+33' },
  { name: 'Switzerland (Suisse)', code: 'CH', flag: '🇨🇭', region: 'Europe', phoneCode: '+41' },
  { name: 'Austria (Autriche)', code: 'AT', flag: '🇦🇹', region: 'Europe', phoneCode: '+43' },
  { name: 'Belgium (Belgique)', code: 'BE', flag: '🇧🇪', region: 'Europe', phoneCode: '+32' },
  { name: 'Germany (Allemagne)', code: 'DE', flag: '🇩🇪', region: 'Europe', phoneCode: '+49' },
  { name: 'United Kingdom (Royaume-Uni)', code: 'GB', flag: '🇬🇧', region: 'Europe', phoneCode: '+44' },
  { name: 'Spain (Espagne)', code: 'ES', flag: '🇪🇸', region: 'Europe', phoneCode: '+34' },
  { name: 'Italy (Italie)', code: 'IT', flag: '🇮🇹', region: 'Europe', phoneCode: '+39' },
  { name: 'Netherlands (Pays-Bas)', code: 'NL', flag: '🇳🇱', region: 'Europe', phoneCode: '+31' },
  { name: 'Portugal', code: 'PT', flag: '🇵🇹', region: 'Europe', phoneCode: '+351' },
  { name: 'Luxembourg', code: 'LU', flag: '🇱🇺', region: 'Europe', phoneCode: '+352' },
  { name: 'Sweden', code: 'SE', flag: '🇸🇪', region: 'Europe', phoneCode: '+46' },
  { name: 'Norway', code: 'NO', flag: '🇳🇴', region: 'Europe', phoneCode: '+47' },
  { name: 'Denmark', code: 'DK', flag: '🇩🇰', region: 'Europe', phoneCode: '+45' },
  { name: 'Finland', code: 'FI', flag: '🇫🇮', region: 'Europe', phoneCode: '+358' },
  { name: 'Ireland', code: 'IE', flag: '🇮🇪', region: 'Europe', phoneCode: '+353' },
  { name: 'Poland', code: 'PL', flag: '🇵🇱', region: 'Europe', phoneCode: '+48' },
  { name: 'Czech Republic', code: 'CZ', flag: '🇨🇿', region: 'Europe', phoneCode: '+420' },
  { name: 'Greece', code: 'GR', flag: '🇬🇷', region: 'Europe', phoneCode: '+30' },
  { name: 'Romania', code: 'RO', flag: '🇷🇴', region: 'Europe', phoneCode: '+40' },
  { name: 'Hungary', code: 'HU', flag: '🇭🇺', region: 'Europe', phoneCode: '+36' },

  // North America
  { name: 'United States (États-Unis)', code: 'US', flag: '🇺🇸', region: 'North America', phoneCode: '+1' },
  { name: 'Canada', code: 'CA', flag: '🇨🇦', region: 'North America', phoneCode: '+1' },
  { name: 'Mexico', code: 'MX', flag: '🇲🇽', region: 'North America', phoneCode: '+52' },

  // North Africa & Middle East
  { name: 'Morocco (Maroc)', code: 'MA', flag: '🇲🇦', region: 'Africa', phoneCode: '+212' },
  { name: 'Algeria (Algérie)', code: 'DZ', flag: '🇩🇿', region: 'Africa', phoneCode: '+213' },
  { name: 'Tunisia (Tunisie)', code: 'TN', flag: '🇹🇳', region: 'Africa', phoneCode: '+216' },
  { name: 'Egypt', code: 'EG', flag: '🇪🇬', region: 'Africa', phoneCode: '+20' },
  { name: 'United Arab Emirates (Émirats)', code: 'AE', flag: '🇦🇪', region: 'Middle East', phoneCode: '+971' },
  { name: 'Saudi Arabia (Arabie Saoudite)', code: 'SA', flag: '🇸🇦', region: 'Middle East', phoneCode: '+966' },
  { name: 'Qatar', code: 'QA', flag: '🇶🇦', region: 'Middle East', phoneCode: '+974' },
  { name: 'Kuwait', code: 'KW', flag: '🇰🇼', region: 'Middle East', phoneCode: '+965' },
  { name: 'Lebanon', code: 'LB', flag: '🇱🇧', region: 'Middle East', phoneCode: '+961' },
  { name: 'Jordan', code: 'JO', flag: '🇯🇴', region: 'Middle East', phoneCode: '+962' },
  { name: 'Turkey', code: 'TR', flag: '🇹🇷', region: 'Middle East', phoneCode: '+90' },
  { name: 'Israel', code: 'IL', flag: '🇮🇱', region: 'Middle East', phoneCode: '+972' },

  // Sub-Saharan Africa
  { name: 'Senegal', code: 'SN', flag: '🇸🇳', region: 'Africa', phoneCode: '+221' },
  { name: 'Ivory Coast', code: 'CI', flag: '🇨🇮', region: 'Africa', phoneCode: '+225' },
  { name: 'Cameroon', code: 'CM', flag: '🇨🇲', region: 'Africa', phoneCode: '+237' },
  { name: 'South Africa', code: 'ZA', flag: '🇿🇦', region: 'Africa', phoneCode: '+27' },
  { name: 'Nigeria', code: 'NG', flag: '🇳🇬', region: 'Africa', phoneCode: '+234' },
  { name: 'Kenya', code: 'KE', flag: '🇰🇪', region: 'Africa', phoneCode: '+254' },

  // Asia & Oceania
  { name: 'Japan', code: 'JP', flag: '🇯🇵', region: 'Asia', phoneCode: '+81' },
  { name: 'China', code: 'CN', flag: '🇨🇳', region: 'Asia', phoneCode: '+86' },
  { name: 'India', code: 'IN', flag: '🇮🇳', region: 'Asia', phoneCode: '+91' },
  { name: 'South Korea', code: 'KR', flag: '🇰🇷', region: 'Asia', phoneCode: '+82' },
  { name: 'Singapore', code: 'SG', flag: '🇸🇬', region: 'Asia', phoneCode: '+65' },
  { name: 'Malaysia', code: 'MY', flag: '🇲🇾', region: 'Asia', phoneCode: '+60' },
  { name: 'Australia', code: 'AU', flag: '🇦🇺', region: 'Oceania', phoneCode: '+61' },
  { name: 'New Zealand', code: 'NZ', flag: '🇳🇿', region: 'Oceania', phoneCode: '+64' },

  // Latin America
  { name: 'Brazil', code: 'BR', flag: '🇧🇷', region: 'Latin America', phoneCode: '+55' },
  { name: 'Argentina', code: 'AR', flag: '🇦🇷', region: 'Latin America', phoneCode: '+54' },
  { name: 'Colombia', code: 'CO', flag: '🇨🇴', region: 'Latin America', phoneCode: '+57' },
  { name: 'Chile', code: 'CL', flag: '🇨🇱', region: 'Latin America', phoneCode: '+56' },
];

# **App Name**: MapLead Finder

## Core Features:

- Google Maps Business Search: Search for businesses by keywords and locations (e.g., 'restaurants in Paris') using the Google Maps Places API.
- Automated Website Data Extraction: Extract business details (name, address, phone, website URL) from Google Maps results and then automatically visit each website to scrape professional email addresses (contact@, hr@, info@, careers@).
- AI Email Classification Tool: Utilize an AI tool to classify extracted emails into 'recruiter' (HR, hiring, jobs) or 'generic' categories for improved lead qualification.
- Interactive Leads Dashboard: Display search results and extracted leads in a clean, filterable dashboard, allowing users to filter by country/city, industry, and email type.
- AI Prospect Suggestion Tool: Suggest best prospects based on industry relevance using an AI tool.
- Export Leads Data: Enable users to export their filtered lead data to CSV or Excel formats.
- Persistent Search and Lead Storage: Securely save user searches and all associated lead results within Firebase Firestore.

## Style Guidelines:

- Color Palette Scheme: Light.
- Primary Color: A professional, deep sea green representing growth and efficiency (HSL: 140, 60%, 40%; RGB: #3E8A4A).
- Background Color: A very subtle, heavily desaturated light green for a clean, focus-oriented interface (HSL: 140, 20%, 95%; RGB: #EEF7EF).
- Accent Color: A vibrant, analogous green providing clear contrast for interactive elements and highlights (HSL: 110, 70%, 60%; RGB: #59C54B).
- Headline and body text font: 'Inter', a grotesque-style sans-serif for excellent readability and a modern, neutral feel in dashboards and forms.
- Use modern, clean line icons or solid filled icons with a geometric touch, consistent with contemporary SaaS tool aesthetics.
- Adopt a responsive, structured grid layout for the dashboard and results pages to ensure clarity and hierarchical information display on all devices.
- Incorporate subtle and functional animations, such as smooth loading states and progress indicators during data scraping and API calls, to enhance user experience without distraction.
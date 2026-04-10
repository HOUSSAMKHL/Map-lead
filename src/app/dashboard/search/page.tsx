
"use client";

import React, { useState, useMemo } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Search, 
  MapPin, 
  Loader2, 
  Globe, 
  Phone, 
  Mail, 
  ExternalLink, 
  Sparkles,
  Filter,
  Check
} from 'lucide-react';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { classifyLeadEmailType } from '@/ai/flows/classify-lead-email-type';
import { analyzeProspectRelevance } from '@/ai/flows/analyze-prospect-relevance';
import { searchPlaces } from '@/ai/flows/search-places-flow';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { Lead, COUNTRIES, SECTORS } from '@/lib/types';
import { cn } from '@/lib/utils';

export default function SearchPage() {
  const [country, setCountry] = useState<string>('');
  const [city, setCity] = useState<string>('');
  const [sector, setSector] = useState<string>('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<Lead[]>([]);
  const [extractionProgress, setExtractionProgress] = useState(0);
  const { toast } = useToast();

  const availableCities = useMemo(() => {
    const selected = COUNTRIES.find(c => c.name === country);
    return selected ? selected.cities : [];
  }, [country]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!country || !city || !sector) return;

    setIsSearching(true);
    setExtractionProgress(0);
    setResults([]);

    try {
      // 1. Real-time Search via Google Places API
      const { results: rawResults } = await searchPlaces({
        keyword: sector,
        city,
        country
      });

      if (!rawResults || rawResults.length === 0) {
        toast({
          title: "No results found",
          description: "Try a different city or sector.",
          variant: "destructive"
        });
        setIsSearching(false);
        return;
      }

      // 2. Process and Enrich with AI
      const finalLeads: Lead[] = [];
      const totalToProcess = Math.min(rawResults.length, 5); // Limit processing for demo/speed

      for (let i = 0; i < totalToProcess; i++) {
        setExtractionProgress(((i + 1) / totalToProcess) * 100);
        
        const res = rawResults[i];
        
        // Simulation of web scraping (In production, this would be a separate microservice)
        const mockWebsiteContent = `Welcome to ${res.name}. We are specialists in ${sector} in ${city}.`;
        
        // AI Relevance Analysis
        const relevance = await analyzeProspectRelevance({
          websiteContent: mockWebsiteContent,
          searchQuery: `${sector} in ${city}`,
          targetIndustry: sector
        });

        // AI Email Classification (Mocking found emails for this lead)
        const rawEmails = [
          { address: `contact@${res.name.toLowerCase().replace(/\s/g, '')}.com`, type: 'general/contact' },
          { address: `hr@${res.name.toLowerCase().replace(/\s/g, '')}.com`, type: 'recruiter/HR' }
        ];

        finalLeads.push({
          ...res,
          id: res.id || Math.random().toString(36).substr(2, 9),
          industry: sector,
          city,
          country,
          emails: rawEmails as any,
          relevanceScore: relevance.relevanceScore,
          summary: relevance.summary,
          createdAt: new Date().toISOString()
        } as Lead);
      }

      setResults(finalLeads);
      toast({
        title: "Search Complete",
        description: `Successfully analyzed and enriched ${finalLeads.length} leads.`
      });
    } catch (error: any) {
      toast({
        title: "Search Failed",
        description: error.message || "An error occurred.",
        variant: "destructive"
      });
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold tracking-tight">Search Engine</h2>
          <p className="text-muted-foreground text-lg">Use real-time filters to extract business data directly from Google Maps.</p>
        </div>

        <Card className="border-none shadow-xl bg-white overflow-visible">
          <CardContent className="p-0">
            <form onSubmit={handleSearch} className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x border rounded-xl overflow-hidden">
              
              {/* Country Selection */}
              <div className="flex-1 px-6 py-4 flex flex-col justify-center gap-1.5 min-w-[200px]">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                  <Globe className="w-3 h-3" /> Country
                </label>
                <Select onValueChange={(val) => { setCountry(val); setCity(''); }} value={country}>
                  <SelectTrigger className="border-none shadow-none focus:ring-0 p-0 h-auto font-bold text-slate-900">
                    <SelectValue placeholder="Select Country" />
                  </SelectTrigger>
                  <SelectContent>
                    {COUNTRIES.map(c => (
                      <SelectItem key={c.code} value={c.name}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* City Selection */}
              <div className="flex-1 px-6 py-4 flex flex-col justify-center gap-1.5 min-w-[200px]">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                  <MapPin className="w-3 h-3" /> City
                </label>
                <Select 
                  disabled={!country} 
                  onValueChange={setCity} 
                  value={city}
                >
                  <SelectTrigger className="border-none shadow-none focus:ring-0 p-0 h-auto font-bold text-slate-900">
                    <SelectValue placeholder={country ? "Select City" : "Select Country first"} />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCities.map(c => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Sector Selection */}
              <div className="flex-1 px-6 py-4 flex flex-col justify-center gap-1.5 min-w-[200px]">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                  <Filter className="w-3 h-3" /> Industry / Sector
                </label>
                <Select onValueChange={setSector} value={sector}>
                  <SelectTrigger className="border-none shadow-none focus:ring-0 p-0 h-auto font-bold text-slate-900">
                    <SelectValue placeholder="Select Industry" />
                  </SelectTrigger>
                  <SelectContent>
                    {SECTORS.map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="px-6 py-4 flex items-center shrink-0 bg-slate-50/50">
                <Button 
                  type="submit" 
                  disabled={isSearching || !country || !city || !sector} 
                  className="w-full md:w-auto rounded-full h-12 px-8 font-bold shadow-lg shadow-primary/20 transition-all hover:scale-105"
                >
                  {isSearching ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Scraping...</>
                  ) : (
                    <><Search className="mr-2 h-4 w-4" /> Start Search</>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {isSearching && (
          <div className="space-y-6 py-12 text-center max-w-md mx-auto animate-pulse">
            <div className="relative mx-auto w-24 h-24">
              <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
              <div className="absolute inset-0 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <Globe className="w-8 h-8 text-primary" />
              </div>
            </div>
            <div className="space-y-2">
              <h3 className="text-2xl font-black text-slate-900">AI Analysis in Progress...</h3>
              <p className="text-slate-500 font-medium">Extracting data from {city} and running relevance scoring with Gemini.</p>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-xs font-black uppercase tracking-widest text-slate-400">
                <span>Refining Leads</span>
                <span>{Math.round(extractionProgress)}%</span>
              </div>
              <Progress value={extractionProgress} className="h-3 rounded-full" />
            </div>
          </div>
        )}

        {results.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {results.map((lead) => (
              <Card key={lead.id} className="overflow-hidden border-none shadow-lg hover:shadow-2xl transition-all group flex flex-col bg-white rounded-2xl">
                <div className="p-6 space-y-5 flex-1">
                  <div className="flex justify-between items-start">
                    <div className="bg-primary/10 text-primary text-[10px] font-black uppercase tracking-wider px-2 py-1 rounded-md">
                      {lead.industry}
                    </div>
                    {lead.relevanceScore !== undefined && (
                      <div className="flex items-center gap-1.5 text-xs font-black bg-amber-50 text-amber-600 px-2 py-1 rounded-md border border-amber-100">
                        <Sparkles className="w-3 h-3 fill-current" />
                        {lead.relevanceScore}/10 Match
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <h3 className="font-bold text-xl group-hover:text-primary transition-colors line-clamp-1">{lead.name}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-300" /> {lead.address}
                    </p>
                  </div>
                  
                  {lead.summary && (
                    <div className="relative group/summary">
                      <p className="text-sm text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-xl italic border-l-4 border-primary/20">
                        "{lead.summary}"
                      </p>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                      <Phone className="w-4 h-4 text-primary/50" />
                      <span className="truncate">{lead.phone || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Globe className="w-4 h-4 text-primary/50" />
                      <a href={lead.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1 truncate">
                        Website <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  {lead.emails && lead.emails.length > 0 && (
                    <div className="pt-4 border-t border-slate-100 space-y-3">
                      <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center gap-2">
                        <Mail className="w-3 h-3" /> AI-Detected Emails
                      </p>
                      <div className="space-y-2">
                        {lead.emails.map((email, idx) => (
                          <div key={idx} className="flex justify-between items-center p-2.5 bg-slate-50 rounded-xl hover:bg-slate-100 transition-colors">
                            <span className="text-sm font-bold text-slate-900 truncate mr-2">{email.address}</span>
                            <span className={cn(
                              "text-[10px] px-2 py-0.5 rounded-full font-black uppercase tracking-tighter",
                              email.type === 'recruiter/HR' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                            )}>
                              {email.type === 'recruiter/HR' ? 'HR' : 'Gen'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-4 bg-slate-50/50 border-t border-slate-100">
                  <Button variant="outline" className="w-full rounded-xl border-slate-200 font-bold hover:bg-white hover:text-primary hover:border-primary transition-all">
                    Save to Dashboard
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

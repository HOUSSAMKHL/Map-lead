
"use client";

import React, { useState, useEffect } from 'react';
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
  Check,
  Target
} from 'lucide-react';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { searchPlaces } from '@/ai/flows/search-places-flow';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { Lead, COUNTRIES, SECTORS, CountryData } from '@/lib/types';
import { getCitiesForCountry } from '@/lib/data/cities';
import { cn } from '@/lib/utils';

export default function SearchPage() {
  const [countries, setCountries] = useState<CountryData[]>(COUNTRIES);
  const [country, setCountry] = useState<string>('');
  const [cities, setCities] = useState<string[]>([]);
  const [city, setCity] = useState<string>('');
  const [sector, setSector] = useState<string>('');
  const [targetCount, setTargetCount] = useState<number>(100);
  const [isSearching, setIsSearching] = useState(false);
  const [isCitiesLoading, setIsCitiesLoading] = useState(false);
  const [results, setResults] = useState<Lead[]>([]);
  const [extractionProgress, setExtractionProgress] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    setCountries(COUNTRIES);
    fetch('/api/countries')
      .then(async (res) => {
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) setCountries(data);
      })
      .catch(() => setCountries(COUNTRIES));
  }, []);

  // Load cities dynamically when country changes with zero network delay
  useEffect(() => {
    if (!country) {
      setCities([]);
      setCity('');
      return;
    }
    setIsCitiesLoading(true);
    setCity('');
    
    try {
      const list = getCitiesForCountry(country);
      setCities(list);
    } catch (err) {
      console.error('Failed to load cities:', err);
    } finally {
      setIsCitiesLoading(false);
    }
  }, [country]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!country || !city || !sector) return;

    setIsSearching(true);
    setExtractionProgress(0);
    setResults([]);

    try {
      const maxPagesToFetch = Math.max(1, Math.ceil(targetCount / 20));
      const { results: rawResults } = await searchPlaces({
        keyword: sector,
        city,
        country,
        maxPages: maxPagesToFetch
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

      const formattedResults: Lead[] = rawResults.slice(0, targetCount).map(r => ({
        ...r,
        industry: sector,
        city,
        country,
        createdAt: new Date().toISOString()
      } as Lead));

      setResults(formattedResults);
      toast({
        title: "Search Complete",
        description: `Successfully harvested ${formattedResults.length} live leads.`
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
          <p className="text-muted-foreground text-lg">Real-time business harvesting directly from Google Maps API.</p>
        </div>

        <Card className="border-none shadow-xl bg-white overflow-visible">
          <CardContent className="p-0">
            <form onSubmit={handleSearch} className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x border rounded-xl overflow-hidden">
              
              <div className="flex-1 px-6 py-4 flex flex-col justify-center gap-1.5 min-w-[200px]">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                  <Globe className="w-3 h-3" /> Country
                </label>
                <Select onValueChange={setCountry} value={country}>
                  <SelectTrigger className="border-none shadow-none focus:ring-0 p-0 h-auto font-bold text-slate-900">
                    <SelectValue placeholder="Select Country" />
                  </SelectTrigger>
                  <SelectContent>
                    {countries.map(c => (
                      <SelectItem key={c.code} value={c.name}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex-1 px-6 py-4 flex flex-col justify-center gap-1.5 min-w-[200px]">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                  <MapPin className="w-3 h-3" /> City
                </label>
                <Select 
                  disabled={!country || isCitiesLoading} 
                  onValueChange={setCity} 
                  value={city}
                >
                  <SelectTrigger className="border-none shadow-none focus:ring-0 p-0 h-auto font-bold text-slate-900">
                    <SelectValue placeholder={isCitiesLoading ? "Loading..." : (country ? "Select City" : "Select Country first")} />
                  </SelectTrigger>
                  <SelectContent>
                    {cities.map(c => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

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

              <div className="flex-1 px-6 py-4 flex flex-col justify-center gap-1.5 min-w-[200px]">
                <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-2">
                  <Target className="w-3 h-3 text-primary" /> Target Companies
                </label>
                <Select value={String(targetCount)} onValueChange={(v) => setTargetCount(Number(v))}>
                  <SelectTrigger className="border-none shadow-none focus:ring-0 p-0 h-auto font-bold text-slate-900">
                    <SelectValue placeholder="Target Count" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="20">20 Companies (Fast)</SelectItem>
                    <SelectItem value="50">50 Companies</SelectItem>
                    <SelectItem value="100">100 Companies</SelectItem>
                    <SelectItem value="200">200 Companies</SelectItem>
                    <SelectItem value="500">500 Companies (Max)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="px-6 py-4 flex items-center shrink-0 bg-slate-50/50">
                <Button 
                  type="submit" 
                  disabled={isSearching || !country || !city || !sector} 
                  className="w-full md:w-auto rounded-full h-12 px-8 font-bold shadow-lg shadow-primary/20"
                >
                  {isSearching ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Harvesting...</>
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
              <h3 className="text-2xl font-black text-slate-900">API Aggregation...</h3>
              <p className="text-slate-500 font-medium">Fetching multi-page results for {city}, {country}.</p>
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
                  </div>
                  
                  <div>
                    <h3 className="font-bold text-xl group-hover:text-primary transition-colors line-clamp-1">{lead.name}</h3>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-1.5">
                      <MapPin className="w-3.5 h-3.5 text-slate-300" /> {lead.address}
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 pt-2">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-700">
                      <Phone className="w-4 h-4 text-primary/50" />
                      <span className="truncate">{lead.phone || 'N/A'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Globe className="w-4 h-4 text-primary/50" />
                      <a href={lead.website !== 'N/A' ? lead.website : '#'} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1 truncate">
                        Website <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-slate-50/50 border-t border-slate-100">
                  <Button variant="outline" className="w-full rounded-xl border-slate-200 font-bold">
                    View Intelligence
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

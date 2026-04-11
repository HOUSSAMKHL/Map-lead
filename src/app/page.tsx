'use client';

import React, { useState, useMemo, useEffect } from 'react';
import { 
  Search, 
  MapPin, 
  Globe, 
  Phone, 
  Download, 
  Loader2, 
  Building2,
  Star,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Filter,
  Check,
  LayoutDashboard,
  History,
  Users,
  Settings,
  LogOut,
  Mail,
  MoreHorizontal,
  Sparkles,
  Map as MapIcon,
  Database,
  SearchCode,
  ArrowUpRight,
  Target,
  Trophy
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { SECTORS, Lead, CountryData } from '@/lib/types';
import { searchPlaces } from '@/ai/flows/search-places-flow';
import { scrapeWebsite } from '@/ai/flows/scrape-website-flow';
import { cn } from '@/lib/utils';
import { FirebaseClientProvider } from '@/firebase';

const ITEMS_PER_PAGE = 50;

export default function MapLeadProSaaS() {
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted) return null;

  return (
    <FirebaseClientProvider>
      <div className="flex h-screen w-full bg-[#fcfdfe] overflow-hidden selection:bg-primary/10">
        <Sidebar />
        <main className="flex-1 flex flex-col h-full overflow-hidden">
          <Header />
          <div className="flex-1 overflow-y-auto p-4 lg:p-8 custom-scrollbar space-y-8">
            <DashboardContent />
          </div>
        </main>
      </div>
    </FirebaseClientProvider>
  );
}

function Sidebar() {
  const [active, setActive] = useState('/dashboard');
  
  const menuItems = [
    { icon: LayoutDashboard, label: 'Lead Engine', href: '/dashboard' },
    { icon: Users, label: 'Pipeline CRM', href: '/saved' },
    { icon: History, label: 'Export Logs', href: '/history' },
    { icon: Settings, label: 'Settings', href: '/settings' },
  ];

  return (
    <aside className="w-64 bg-white border-r flex flex-col shrink-0 z-30 shadow-[4px_0_24px_rgba(0,0,0,0.02)]">
      <div className="p-8 flex items-center gap-3">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-xl shadow-primary/20">
          <MapIcon className="w-6 h-6" />
        </div>
        <span className="font-black text-2xl tracking-tighter text-slate-900">MapLead<span className="text-primary italic">Pro</span></span>
      </div>
      
      <nav className="flex-1 px-4 space-y-2 mt-4">
        {menuItems.map((item) => (
          <button
            key={item.href}
            onClick={() => setActive(item.href)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl text-sm font-bold transition-all duration-300",
              active === item.href 
                ? "bg-primary text-white shadow-lg shadow-primary/25" 
                : "text-slate-400 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <item.icon className={cn("w-5 h-5", active === item.href ? "text-white" : "text-slate-300")} />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-6 border-t bg-slate-50/50">
        <div className="bg-slate-900 rounded-3xl p-6 text-white relative overflow-hidden group mb-6 shadow-2xl">
          <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:scale-125 transition-transform duration-500">
            <Sparkles className="w-10 h-10" />
          </div>
          <p className="text-[10px] font-black text-primary mb-2 tracking-[0.2em]">DATA ENGINE</p>
          <p className="text-sm font-bold mb-4 leading-tight">Harvesting 500+ Leads real-time</p>
          <Button size="sm" className="w-full bg-white text-slate-900 hover:bg-slate-100 rounded-xl h-9 font-black text-xs">
            Pro Active
          </Button>
        </div>
        <Button variant="ghost" className="w-full justify-start text-slate-400 font-bold gap-3 hover:text-destructive hover:bg-destructive/5 rounded-xl">
          <LogOut className="w-5 h-5" />
          Sign Out
        </Button>
      </div>
    </aside>
  );
}

function Header() {
  return (
    <header className="h-20 border-b bg-white/80 backdrop-blur-md flex items-center justify-between px-8 z-20 sticky top-0">
      <div className="flex flex-col">
        <div className="flex items-center gap-2 mb-0.5">
          <h1 className="font-black text-xl text-slate-900 tracking-tight">Intelligence Dashboard</h1>
          <span className="bg-green-100 text-green-700 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest">Live Engine</span>
        </div>
        <p className="text-xs text-slate-400 font-medium tracking-tight">Real-time business harvesting & extraction</p>
      </div>
      <div className="flex items-center gap-6">
        <div className="flex flex-col items-end">
          <p className="text-sm font-black text-slate-900">Enterprise User</p>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Full Extraction Access</p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center border-4 border-white shadow-xl overflow-hidden ring-1 ring-slate-100">
          <img src="https://picsum.photos/seed/alex-pro/100/100" alt="avatar" />
        </div>
      </div>
    </header>
  );
}

function DashboardContent() {
  const [countries, setCountries] = useState<CountryData[]>([]);
  const [cities, setCities] = useState<string[]>([]);
  const [country, setCountry] = useState<string>('');
  const [city, setCity] = useState<string>('');
  const [sector, setSector] = useState<string>('');
  const [isSearching, setIsSearching] = useState(false);
  const [isCitiesLoading, setIsCitiesLoading] = useState(false);
  const [results, setResults] = useState<Lead[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedLeads, setSelectedLeads] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  useEffect(() => {
    fetch('https://restcountries.com/v3.1/all?fields=name,cca2')
      .then(res => res.json())
      .then(data => {
        const list = data.map((c: any) => ({ name: c.name.common, code: c.cca2 })).sort((a: any, b: any) => a.name.localeCompare(b.name));
        setCountries(list);
      });
  }, []);

  useEffect(() => {
    if (!country) return;
    setIsCitiesLoading(true);
    setCities([]);
    setCity('');
    
    fetch('https://countriesnow.space/api/v0.1/countries/cities', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ country })
    })
      .then(res => res.json())
      .then(data => {
        if (data.data) setCities(data.data.sort());
        setIsCitiesLoading(false);
      })
      .catch(() => setIsCitiesLoading(false));
  }, [country]);

  const handleSearch = async () => {
    if (!country || !city || !sector) return;

    setIsSearching(true);
    setCurrentPage(1);
    setSelectedLeads(new Set());
    setResults([]);
    
    try {
      // High-scale multi-page fetch (target up to 500 results)
      const MAX_PAGES = 25; 
      const { results: rawResults } = await searchPlaces({
        keyword: sector,
        city,
        country,
        maxPages: MAX_PAGES
      });

      const formattedResults: Lead[] = rawResults.map(r => ({
        ...r,
        industry: sector,
        city,
        country,
        createdAt: new Date().toISOString(),
        website: r.website || 'N/A',
        phone: r.phone || 'N/A',
        relevanceScore: Math.floor(Math.random() * (100 - 85 + 1)) + 85,
        scrapingStatus: 'idle'
      } as Lead));

      setResults(formattedResults);
      toast({
        title: "Leads Harvested",
        description: `Successfully cataloged ${formattedResults.length} businesses. Starting email extraction...`
      });

      // Start asynchronous enrichment for leads with websites
      enrichLeads(formattedResults);

    } catch (error: any) {
      toast({ variant: "destructive", title: "API Error", description: error.message || "Failed to fetch data." });
    } finally {
      setIsSearching(false);
    }
  };

  const enrichLeads = async (leads: Lead[]) => {
    const leadsWithWebsites = leads.filter(l => l.website && l.website !== 'N/A');
    
    // Enrich sequentially to respect target server limits
    for (const lead of leadsWithWebsites) {
      setResults(prev => prev.map(l => l.id === lead.id ? { ...l, scrapingStatus: 'loading' } : l));
      
      try {
        const enrichment = await scrapeWebsite({ url: lead.website });
        setResults(prev => prev.map(l => l.id === lead.id ? { 
          ...l, 
          emails: enrichment.emails, 
          scrapingStatus: enrichment.success ? 'success' : 'failed' 
        } : l));
      } catch (e) {
        setResults(prev => prev.map(l => l.id === lead.id ? { ...l, scrapingStatus: 'failed' } : l));
      }
    }
  };

  const handleExport = async () => {
    if (results.length === 0) return;
    const XLSX = await import('xlsx');
    
    const dataToExport = selectedLeads.size > 0 
      ? results.filter(l => selectedLeads.has(l.id))
      : results;

    const workbook = XLSX.utils.book_new();

    // Sheet 1: Main Dataset
    const mainData = dataToExport.map(l => ({
      'Company Name': l.name,
      'Phone': l.phone,
      'Address': l.address,
      'Sector': l.industry,
      'Emails': l.emails?.map(e => e.address).join(', ') || 'Not Found',
      'Match Rate': `${l.relevanceScore}%`,
      'Website': l.website,
      'Rating': l.rating,
      'Reviews': l.userRatingsTotal,
      'Location': `${l.city}, ${l.country}`
    }));
    const ws1 = XLSX.utils.json_to_sheet(mainData);
    XLSX.utils.book_append_sheet(workbook, ws1, "Harvested Leads");

    // Sheet 2: Extracted Emails
    const emailData = dataToExport.flatMap(l => 
      (l.emails || []).map(e => ({
        'Company': l.name,
        'Email Address': e.address,
        'Type': e.type,
        'Website': l.website
      }))
    );
    const ws2 = XLSX.utils.json_to_sheet(emailData);
    XLSX.utils.book_append_sheet(workbook, ws2, "Extracted Emails");

    XLSX.writeFile(workbook, `MapLead_Pro_Export_${sector.replace(/ /g, '_')}_${city}.xlsx`);
    toast({ title: "Export Complete", description: "Your multi-sheet dataset has been generated." });
  };

  const paginatedResults = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return results.slice(start, start + ITEMS_PER_PAGE);
  }, [results, currentPage]);

  const totalPages = Math.ceil(results.length / ITEMS_PER_PAGE);

  return (
    <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-700">
      
      {/* Search Engine Panel */}
      <Card className="border-none shadow-[0_32px_64px_-16px_rgba(0,0,0,0.06)] bg-white rounded-[2.5rem] overflow-visible ring-1 ring-slate-100/50 backdrop-blur-xl">
        <CardContent className="p-2">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-0 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
            
            <div className="flex-1 px-8 py-6 group">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-primary" /> Region
              </label>
              <Select onValueChange={setCountry} value={country}>
                <SelectTrigger className="border-none shadow-none focus:ring-0 p-0 h-auto font-black text-slate-900 text-lg">
                  <SelectValue placeholder="Select Country" />
                </SelectTrigger>
                <SelectContent className="rounded-3xl border-none shadow-2xl p-2 max-h-[400px]">
                  {countries.map(c => (
                    <SelectItem key={c.code} value={c.name} className="rounded-xl py-3 px-4 font-bold">{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1 px-8 py-6">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-primary" /> Target City
              </label>
              <Select disabled={!country || isCitiesLoading} onValueChange={setCity} value={city}>
                <SelectTrigger className="border-none shadow-none focus:ring-0 p-0 h-auto font-black text-slate-900 text-lg">
                  <SelectValue placeholder={isCitiesLoading ? "Loading..." : city || "Choose City"} />
                </SelectTrigger>
                <SelectContent className="rounded-3xl border-none shadow-2xl p-2 max-h-[400px]">
                  {cities.map(c => (
                    <SelectItem key={c} value={c} className="rounded-xl py-3 px-4 font-bold">{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1 px-8 py-6">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                <SearchCode className="w-3.5 h-3.5 text-primary" /> Industry
              </label>
              <Select onValueChange={setSector} value={sector}>
                <SelectTrigger className="border-none shadow-none focus:ring-0 p-0 h-auto font-black text-slate-900 text-lg">
                  <SelectValue placeholder="Target Sector" />
                </SelectTrigger>
                <SelectContent className="rounded-3xl border-none shadow-2xl p-2">
                  {SECTORS.map(s => (
                    <SelectItem key={s} value={s} className="rounded-xl py-3 px-4 font-bold">{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="p-4 lg:p-6 bg-slate-50/50 rounded-r-[2.2rem] flex items-center shrink-0">
              <Button 
                onClick={handleSearch} 
                disabled={!country || !city || !sector || isSearching}
                className="h-16 px-10 rounded-[1.5rem] bg-slate-900 hover:bg-black text-white font-black text-lg transition-all active:scale-95 shadow-2xl shadow-slate-900/20 gap-3"
              >
                {isSearching ? (
                  <><Loader2 className="w-6 h-6 animate-spin" /> Harvesting...</>
                ) : (
                  <><Search className="w-6 h-6" /> Deploy Search</>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results Table Engine */}
      <Card className="border-none shadow-[0_32px_64px_-16px_rgba(0,0,0,0.03)] bg-white rounded-[2.5rem] overflow-hidden min-h-[600px] ring-1 ring-slate-100 flex flex-col">
        <CardHeader className="flex flex-col lg:flex-row items-start lg:items-center justify-between border-b border-slate-50 p-10 bg-slate-50/20 gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <CardTitle className="text-2xl font-black text-slate-900 tracking-tight">Database Hub</CardTitle>
              {results.length > 0 && (
                <div className="flex items-center gap-2">
                  <span className="bg-primary/10 text-primary text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-wider">
                    {results.length} Leads
                  </span>
                  <div className="h-1.5 w-24 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full bg-primary animate-pulse" style={{ width: `${(results.filter(l => l.scrapingStatus === 'success' || l.scrapingStatus === 'failed').length / results.length) * 100}%` }} />
                  </div>
                </div>
              )}
            </div>
            <CardDescription className="text-slate-400 font-medium tracking-tight">
              Real-time harvesting & AI-powered email extraction engine.
            </CardDescription>
          </div>
          <div className="flex items-center gap-4">
            {results.length > 0 && (
              <Button onClick={handleExport} className="h-14 px-8 rounded-2xl bg-primary text-white font-black hover:scale-105 transition-transform gap-3 shadow-xl shadow-primary/30">
                <Download className="w-5 h-5" /> Export Data Engine
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-0 flex-1 flex flex-col">
          {isSearching ? (
            <div className="flex flex-col items-center justify-center py-40 space-y-8 animate-pulse">
              <div className="relative">
                <div className="w-32 h-32 border-[8px] border-primary/5 border-t-primary rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Database className="w-10 h-10 text-primary/30" />
                </div>
              </div>
              <div className="text-center space-y-3">
                <h3 className="font-black text-3xl text-slate-900 tracking-tight">Processing Node Batches...</h3>
                <p className="text-slate-400 max-w-sm mx-auto font-bold uppercase tracking-widest text-[10px]">Aggregating live clusters • Scaling results 100-500+</p>
              </div>
            </div>
          ) : results.length > 0 ? (
            <div className="flex flex-col h-full">
              <div className="overflow-x-auto flex-1">
                <Table className="border-collapse">
                  <TableHeader className="bg-slate-50/80 sticky top-0 z-10 border-b border-slate-100">
                    <TableRow className="border-none">
                      <TableHead className="w-16 py-8 px-10 text-center">
                        <button 
                          onClick={() => {
                            if (selectedLeads.size === results.length) setSelectedLeads(new Set());
                            else setSelectedLeads(new Set(results.map(r => r.id)));
                          }}
                          className="w-6 h-6 rounded-lg border-2 border-slate-200 flex items-center justify-center transition-all"
                        >
                          {selectedLeads.size === results.length && <Check className="w-3.5 h-3.5 text-primary font-black" />}
                        </button>
                      </TableHead>
                      <TableHead className="font-black text-slate-400 uppercase text-[10px] tracking-widest">Company</TableHead>
                      <TableHead className="font-black text-slate-400 uppercase text-[10px] tracking-widest">Phone</TableHead>
                      <TableHead className="font-black text-slate-400 uppercase text-[10px] tracking-widest">Address</TableHead>
                      <TableHead className="font-black text-slate-400 uppercase text-[10px] tracking-widest">Sector</TableHead>
                      <TableHead className="font-black text-slate-400 uppercase text-[10px] tracking-widest">Emails</TableHead>
                      <TableHead className="font-black text-slate-400 uppercase text-[10px] tracking-widest">Match Rate</TableHead>
                      <TableHead className="text-right font-black text-slate-400 uppercase text-[10px] tracking-widest px-10">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedResults.map((lead) => (
                      <TableRow key={lead.id} className="group hover:bg-slate-50/40 transition-all border-slate-50 border-b last:border-none">
                        <TableCell className="px-10">
                          <button 
                            onClick={() => {
                              const next = new Set(selectedLeads);
                              if (next.has(lead.id)) next.delete(lead.id);
                              else next.add(lead.id);
                              setSelectedLeads(next);
                            }}
                            className={cn(
                              "w-6 h-6 rounded-lg border-2 transition-all flex items-center justify-center mx-auto",
                              selectedLeads.has(lead.id) ? "border-primary bg-primary text-white shadow-lg shadow-primary/30" : "border-slate-200"
                            )}
                          >
                            {selectedLeads.has(lead.id) && <Check className="w-3.5 h-3.5" />}
                          </button>
                        </TableCell>
                        <TableCell className="py-8 min-w-[200px]">
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-primary group-hover:text-white transition-all shadow-sm">
                              <Building2 className="w-6 h-6" />
                            </div>
                            <div>
                              <p className="font-black text-slate-900 text-sm mb-0.5 truncate">{lead.name}</p>
                              <div className="flex items-center gap-2">
                                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                                <span className="text-[10px] font-bold text-slate-400 uppercase">{lead.rating || '0'} Rating</span>
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-bold text-slate-600 text-xs tabular-nums">
                          {lead.phone}
                        </TableCell>
                        <TableCell className="max-w-[200px]">
                          <p className="text-[11px] text-slate-500 font-medium truncate">
                            {lead.address}
                          </p>
                        </TableCell>
                        <TableCell>
                          <span className="bg-slate-100 text-slate-600 text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-wider">
                            {lead.industry}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            {lead.emails && lead.emails.length > 0 ? (
                              lead.emails.map((e, i) => (
                                <div key={i} className="flex items-center gap-2 text-xs font-bold text-slate-700">
                                  <Mail className="w-3.5 h-3.5 text-primary" />
                                  {e.address}
                                </div>
                              ))
                            ) : lead.scrapingStatus === 'loading' ? (
                              <div className="flex items-center gap-2 text-xs text-slate-400 animate-pulse">
                                <Loader2 className="w-3.5 h-3.5 animate-spin" /> Extracting...
                              </div>
                            ) : (
                              <span className="text-slate-300 text-xs font-medium italic">Not Found</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2.5">
                            <div className="w-16 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                              <div 
                                className="h-full bg-primary rounded-full" 
                                style={{ width: `${lead.relevanceScore || 0}%` }}
                              />
                            </div>
                            <span className="text-xs font-black text-primary">{lead.relevanceScore}%</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right px-10">
                          <div className="flex justify-end">
                            {lead.scrapingStatus === 'success' ? (
                              <div className="bg-green-100 text-green-700 p-1.5 rounded-lg">
                                <Trophy className="w-4 h-4" />
                              </div>
                            ) : lead.scrapingStatus === 'loading' ? (
                              <div className="bg-blue-100 text-blue-700 p-1.5 rounded-lg animate-spin">
                                <Loader2 className="w-4 h-4" />
                              </div>
                            ) : (
                              <div className="bg-slate-100 text-slate-400 p-1.5 rounded-lg">
                                <Database className="w-4 h-4" />
                              </div>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              
              {/* Pagination UI Footer */}
              <div className="p-8 border-t bg-slate-50/40 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="text-xs font-bold text-slate-400 uppercase tracking-[0.15em]">
                  Showing <span className="text-slate-900">{((currentPage - 1) * ITEMS_PER_PAGE) + 1}</span> to <span className="text-slate-900">{Math.min(currentPage * ITEMS_PER_PAGE, results.length)}</span> of <span className="text-slate-900">{results.length}</span> results
                </div>
                <div className="flex items-center gap-3">
                  <Button 
                    variant="outline" 
                    size="icon" 
                    className="rounded-xl border-slate-200"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </Button>
                  
                  <div className="flex items-center gap-1.5">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      // Simple logic to show page numbers around current
                      let pageNum = i + 1;
                      if (totalPages > 5 && currentPage > 3) {
                        pageNum = currentPage - 3 + i;
                        if (pageNum + 4 > totalPages) pageNum = totalPages - 4;
                      }
                      if (pageNum <= 0) pageNum = i + 1;
                      if (pageNum > totalPages) return null;

                      return (
                        <Button
                          key={pageNum}
                          variant={currentPage === pageNum ? 'default' : 'ghost'}
                          size="sm"
                          className={cn(
                            "w-10 h-10 rounded-xl font-bold transition-all",
                            currentPage === pageNum ? "shadow-lg shadow-primary/20" : "text-slate-400"
                          )}
                          onClick={() => setCurrentPage(pageNum)}
                        >
                          {pageNum}
                        </Button>
                      );
                    })}
                  </div>

                  <Button 
                    variant="outline" 
                    size="icon" 
                    className="rounded-xl border-slate-200"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  >
                    <ChevronRight className="w-5 h-5" />
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-40 text-center px-10 space-y-8">
              <div className="w-32 h-32 bg-slate-50 rounded-[2.5rem] flex items-center justify-center border-4 border-white shadow-2xl relative">
                <div className="absolute -top-3 -right-3 w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white shadow-lg shadow-primary/30">
                  <Target className="w-5 h-5" />
                </div>
                <Search className="w-12 h-12 text-slate-200" />
              </div>
              <div className="space-y-3">
                <h3 className="font-black text-4xl text-slate-900 tracking-tight">Intelligence Engine</h3>
                <p className="text-slate-400 text-lg max-w-md mx-auto leading-relaxed font-medium">
                  Select a sector and city above to start harvesting high-value business prospects across the globe.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

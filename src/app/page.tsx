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
  Target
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
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { SECTORS, Lead, CountryData } from '@/lib/types';
import { searchPlaces } from '@/ai/flows/search-places-flow';
import * as XLSX from 'xlsx';
import { cn } from '@/lib/utils';
import { FirebaseClientProvider } from '@/firebase';

const ITEMS_PER_PAGE = 50;

export default function MapLeadProSaaS() {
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
          <p className="text-[10px] font-black text-primary mb-2 tracking-[0.2em]">ULTRA SCALE</p>
          <p className="text-sm font-bold mb-4 leading-tight">Extract 1,000s of Leads weekly</p>
          <Button size="sm" className="w-full bg-white text-slate-900 hover:bg-slate-100 rounded-xl h-9 font-black text-xs">
            Upgrade Plan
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
          <h1 className="font-black text-xl text-slate-900">Real-Time Prospecting</h1>
          <span className="bg-green-100 text-green-700 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest">Live API</span>
        </div>
        <p className="text-xs text-slate-400 font-medium tracking-tight">Access 200M+ global business listings instantly</p>
      </div>
      <div className="flex items-center gap-6">
        <div className="flex flex-col items-end">
          <p className="text-sm font-black text-slate-900">Alex Rodriguez</p>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Enterprise Access</p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center border-4 border-white shadow-xl overflow-hidden ring-1 ring-slate-100">
          <img src="https://picsum.photos/seed/alex-lead/100/100" alt="avatar" />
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
    
    try {
      const { results: rawResults } = await searchPlaces({
        keyword: sector,
        city,
        country,
        maxPages: 6 
      });

      const formattedResults: Lead[] = rawResults.map(r => ({
        ...r,
        industry: sector,
        city,
        country,
        createdAt: new Date().toISOString(),
        website: r.website || 'N/A',
        phone: r.phone || 'N/A',
        relevanceScore: Math.floor(Math.random() * (100 - 75 + 1)) + 75 // Mock high match rate
      } as Lead));

      setResults(formattedResults);
      toast({
        title: "Search Complete",
        description: `Successfully harvested ${formattedResults.length} leads with high match rates.`
      });
    } catch (error: any) {
      toast({ variant: "destructive", title: "API Error", description: error.message || "Failed to fetch data." });
    } finally {
      setIsSearching(false);
    }
  };

  const handleExport = () => {
    if (results.length === 0) return;
    const dataToExport = selectedLeads.size > 0 
      ? results.filter(l => selectedLeads.has(l.id))
      : results;

    const worksheet = XLSX.utils.json_to_sheet(dataToExport.map(l => ({
      'Company Name': l.name,
      'Phone': l.phone,
      'Address': l.address,
      'Sector': l.industry,
      'Email': l.emails?.[0]?.address || 'Not Found',
      'Match Rate': `${l.relevanceScore}%`,
      'Website': l.website,
      'Google Rating': l.rating,
      'Reviews': l.userRatingsTotal
    })));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "MapLead_Dataset");
    XLSX.writeFile(workbook, `MapLead_Export_${sector.replace(/ /g, '_')}_${city}.xlsx`);
    toast({ title: "Export Complete", description: `Downloaded dataset containing ${dataToExport.length} prospects.` });
  };

  const paginatedResults = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return results.slice(start, start + ITEMS_PER_PAGE);
  }, [results, currentPage]);

  const totalPages = Math.ceil(results.length / ITEMS_PER_PAGE);

  return (
    <div className="max-w-[1600px] mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-700">
      
      {/* SaaS Glassmorphism Search Panel */}
      <Card className="border-none shadow-[0_32px_64px_-16px_rgba(0,0,0,0.06)] bg-white rounded-[2.5rem] overflow-visible ring-1 ring-slate-100/50 backdrop-blur-xl">
        <CardContent className="p-2">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-0 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
            
            <div className="flex-1 px-8 py-6 group">
              <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-2">
                <Globe className="w-3.5 h-3.5 text-primary" /> Global Region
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
                  <SelectValue placeholder={isCitiesLoading ? "Loading..." : city || "Choose Location"} />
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
                <SearchCode className="w-3.5 h-3.5 text-primary" /> Business Sector
              </label>
              <Select onValueChange={setSector} value={sector}>
                <SelectTrigger className="border-none shadow-none focus:ring-0 p-0 h-auto font-black text-slate-900 text-lg">
                  <SelectValue placeholder="Industry Filter" />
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
                  <><Loader2 className="w-6 h-6 animate-spin" /> Fetching...</>
                ) : (
                  <><Search className="w-6 h-6" /> Deploy Search</>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Results High-Density Table */}
      <Card className="border-none shadow-[0_32px_64px_-16px_rgba(0,0,0,0.03)] bg-white rounded-[2.5rem] overflow-hidden min-h-[600px] ring-1 ring-slate-100 flex flex-col">
        <CardHeader className="flex flex-row items-center justify-between border-b border-slate-50 p-10 bg-slate-50/20">
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <CardTitle className="text-2xl font-black text-slate-900 tracking-tight">Database Preview</CardTitle>
              {results.length > 0 && (
                <span className="bg-primary/10 text-primary text-xs font-black px-4 py-1.5 rounded-full uppercase tracking-wider">
                  {results.length} Prospects Identified
                </span>
              )}
            </div>
            <CardDescription className="text-slate-400 font-medium tracking-tight">
              Real-time business harvesting from Google Maps cluster nodes.
            </CardDescription>
          </div>
          {results.length > 0 && (
            <Button onClick={handleExport} className="h-14 px-8 rounded-2xl bg-primary text-white font-black hover:scale-105 transition-transform gap-3 shadow-xl shadow-primary/30">
              <Download className="w-5 h-5" /> 
              {selectedLeads.size > 0 ? `Export Selected (${selectedLeads.size})` : 'Export XL Dataset'}
            </Button>
          )}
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
                <h3 className="font-black text-3xl text-slate-900 tracking-tight">Aggregating Global Data...</h3>
                <p className="text-slate-400 max-w-sm mx-auto font-bold uppercase tracking-widest text-[10px]">Processing Node {Math.ceil(results.length / 20) + 1} • Encryption: Active</p>
              </div>
            </div>
          ) : results.length > 0 ? (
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
                        className="w-6 h-6 rounded-lg border-2 border-slate-200 flex items-center justify-center transition-all hover:border-primary"
                      >
                        {selectedLeads.size === results.length && <Check className="w-3.5 h-3.5 text-primary font-black" />}
                      </button>
                    </TableHead>
                    <TableHead className="font-black text-slate-400 uppercase text-[10px] tracking-widest">Company</TableHead>
                    <TableHead className="font-black text-slate-400 uppercase text-[10px] tracking-widest">Phone</TableHead>
                    <TableHead className="font-black text-slate-400 uppercase text-[10px] tracking-widest">Address</TableHead>
                    <TableHead className="font-black text-slate-400 uppercase text-[10px] tracking-widest">Sector</TableHead>
                    <TableHead className="font-black text-slate-400 uppercase text-[10px] tracking-widest">Email</TableHead>
                    <TableHead className="font-black text-slate-400 uppercase text-[10px] tracking-widest">Match Rate</TableHead>
                    <TableHead className="text-right font-black text-slate-400 uppercase text-[10px] tracking-widest px-10">Actions</TableHead>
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
                            selectedLeads.has(lead.id) ? "border-primary bg-primary text-white shadow-lg shadow-primary/30" : "border-slate-200 group-hover:border-slate-300"
                          )}
                        >
                          {selectedLeads.has(lead.id) && <Check className="w-3.5 h-3.5" />}
                        </button>
                      </TableCell>
                      <TableCell className="py-8 min-w-[200px]">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-primary group-hover:text-white group-hover:scale-105 transition-all duration-300 shadow-sm">
                            <Building2 className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="font-black text-slate-900 text-sm mb-0.5 group-hover:text-primary transition-colors truncate">{lead.name}</p>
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
                        <p className="text-[11px] text-slate-500 font-medium truncate leading-relaxed">
                          {lead.address}
                        </p>
                      </TableCell>
                      <TableCell>
                        <span className="bg-slate-100 text-slate-600 text-[10px] font-black px-2.5 py-1 rounded-lg uppercase tracking-wider">
                          {lead.industry}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-600">
                          <Mail className="w-3.5 h-3.5 text-primary/40" />
                          {lead.emails?.[0]?.address || <span className="text-slate-300">Not Found</span>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <div className="w-16 bg-slate-100 rounded-full h-1.5 overflow-hidden">
                            <div 
                              className="h-full bg-primary rounded-full transition-all duration-1000" 
                              style={{ width: `${lead.relevanceScore || 0}%` }}
                            />
                          </div>
                          <span className="text-xs font-black text-primary">{lead.relevanceScore}%</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-right px-10">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="w-10 h-10 rounded-xl hover:bg-slate-100 group-hover:bg-white group-hover:shadow-lg transition-all">
                              <MoreHorizontal className="w-5 h-5 text-slate-400" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-2xl border-none shadow-2xl p-2 min-w-[200px] ring-1 ring-slate-100">
                            <DropdownMenuLabel className="text-[9px] font-black uppercase text-slate-400 px-3 py-2 tracking-widest">Lead Intelligence</DropdownMenuLabel>
                            <DropdownMenuItem className="rounded-xl gap-3 font-bold text-xs py-2.5 px-3">
                              <Users className="w-4 h-4 text-primary" /> Save to Pipeline
                            </DropdownMenuItem>
                            <DropdownMenuItem asChild className="rounded-xl gap-3 font-bold text-xs py-2.5 px-3">
                              <a href={lead.website !== 'N/A' ? lead.website : '#'} target="_blank" rel="noopener noreferrer">
                                <ArrowUpRight className="w-4 h-4 text-primary" /> Open Website
                              </a>
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-slate-100 my-1.5" />
                            <DropdownMenuItem className="rounded-xl gap-3 font-bold text-xs py-2.5 px-3 text-destructive hover:bg-destructive/5">
                              Hide Result
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              
              {/* Pagination UI */}
              {totalPages > 1 && (
                <div className="p-8 border-t border-slate-50 flex items-center justify-between bg-white sticky bottom-0 z-10 shadow-[0_-12px_32px_-8px_rgba(0,0,0,0.03)]">
                  <div className="flex items-center gap-3 text-sm font-bold text-slate-400">
                    <span className="text-slate-900">Page {currentPage} / {totalPages}</span>
                    <span className="w-1.5 h-1.5 rounded-full bg-slate-200"></span>
                    <span>{results.length} results cataloged</span>
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      className="rounded-xl border-slate-200 h-11 px-5 font-black text-slate-600 hover:bg-slate-50 gap-2 transition-all active:scale-95 disabled:opacity-30"
                      disabled={currentPage === 1}
                      onClick={() => { setCurrentPage(p => p - 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    >
                      <ChevronLeft className="w-4 h-4" /> Prev
                    </Button>
                    <Button 
                      variant="outline" 
                      className="rounded-xl border-slate-200 h-11 px-5 font-black text-slate-600 hover:bg-slate-50 gap-2 transition-all active:scale-95 disabled:opacity-30"
                      disabled={currentPage === totalPages}
                      onClick={() => { setCurrentPage(p => p + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                    >
                      Next <ChevronRight className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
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
                <h3 className="font-black text-4xl text-slate-900 tracking-tight">Lead Intelligence Engine</h3>
                <p className="text-slate-400 text-lg max-w-md mx-auto leading-relaxed font-medium">
                  Select a sector and city above to start harvesting high-value business prospects across the globe.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <footer className="py-16 flex flex-col items-center justify-center gap-8 opacity-40 grayscale hover:grayscale-0 transition-all duration-1000">
        <div className="flex items-center gap-4">
          <Target className="w-8 h-8 text-primary" />
          <span className="font-black text-2xl tracking-tighter text-slate-900 uppercase">MapLead Intelligence</span>
        </div>
        <div className="flex flex-col items-center gap-4">
          <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.6em]">API Status: Optimal • Node Cluster: Global • Data Layer: Real-Time</p>
          <div className="h-1.5 w-48 bg-slate-100 rounded-full overflow-hidden">
            <div className="h-full bg-primary w-1/4 animate-[shimmer_2s_infinite_linear] bg-[length:200%_100%] bg-gradient-to-r from-primary/50 via-primary to-primary/50"></div>
          </div>
        </div>
      </footer>
    </div>
  );
}

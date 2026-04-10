
'use client';

import React, { useState, useMemo } from 'react';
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
  AlertCircle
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
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { COUNTRIES, SECTORS, Lead } from '@/lib/types';
import { searchPlaces } from '@/ai/flows/search-places-flow';
import * as XLSX from 'xlsx';
import { cn } from '@/lib/utils';
import { FirebaseClientProvider } from '@/firebase';

const ITEMS_PER_PAGE = 10;

export default function MapLeadProDashboard() {
  return (
    <FirebaseClientProvider>
      <div className="flex h-screen w-full bg-[#f8fafc] overflow-hidden">
        <Sidebar />
        <main className="flex-1 flex flex-col h-full overflow-hidden">
          <Header />
          <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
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
    { icon: LayoutDashboard, label: 'Search', href: '/dashboard' },
    { icon: Users, label: 'Saved Leads', href: '/saved' },
    { icon: History, label: 'History', href: '/history' },
    { icon: Settings, label: 'Settings', href: '/settings' },
  ];

  return (
    <aside className="w-64 bg-white border-r flex flex-col shrink-0">
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/20">
          <MapIcon className="w-6 h-6" />
        </div>
        <span className="font-bold text-xl tracking-tight">MapLead<span className="text-primary font-black">Pro</span></span>
      </div>
      
      <nav className="flex-1 px-4 py-4 space-y-1">
        {menuItems.map((item) => (
          <button
            key={item.href}
            onClick={() => setActive(item.href)}
            className={cn(
              "w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200",
              active === item.href 
                ? "bg-primary/5 text-primary shadow-sm" 
                : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <item.icon className="w-5 h-5" />
            {item.label}
          </button>
        ))}
      </nav>

      <div className="p-4 border-t">
        <div className="bg-slate-900 rounded-2xl p-4 text-white relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-2 opacity-20 group-hover:scale-110 transition-transform">
            <Sparkles className="w-8 h-8" />
          </div>
          <p className="text-xs font-bold text-primary mb-1">PRO PLAN</p>
          <p className="text-sm font-semibold mb-3">Unlimited Searches</p>
          <Button size="sm" className="w-full bg-white text-slate-900 hover:bg-white/90 rounded-lg h-8">
            Manage Billing
          </Button>
        </div>
        <Button variant="ghost" className="w-full justify-start mt-4 text-slate-500 gap-3 hover:text-destructive">
          <LogOut className="w-5 h-5" />
          Sign Out
        </Button>
      </div>
    </aside>
  );
}

function Header() {
  return (
    <header className="h-20 border-b bg-white flex items-center justify-between px-8 z-10">
      <div className="flex flex-col">
        <h1 className="font-bold text-xl text-slate-900">Prospecting Engine</h1>
        <p className="text-sm text-slate-500">Real-time business data from Google Maps</p>
      </div>
      <div className="flex items-center gap-4">
        <div className="text-right hidden sm:block">
          <p className="text-sm font-bold text-slate-900">Alex Prospector</p>
          <p className="text-[10px] font-black text-primary uppercase tracking-widest">Enterprise Tier</p>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center border-2 border-white shadow-sm overflow-hidden">
          <img src="https://picsum.photos/seed/user123/100/100" alt="avatar" />
        </div>
      </div>
    </header>
  );
}

function DashboardContent() {
  const [country, setCountry] = useState<string>('');
  const [city, setCity] = useState<string>('');
  const [sector, setSector] = useState<string>('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<Lead[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedLeads, setSelectedLeads] = useState<Set<string>>(new Set());
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const availableCities = useMemo(() => {
    const selected = COUNTRIES.find(c => c.name === country);
    return selected ? selected.cities : [];
  }, [country]);

  const handleSearch = async () => {
    if (!country || !city || !sector) return;

    setIsSearching(true);
    setError(null);
    setCurrentPage(1);
    setSelectedLeads(new Set());
    
    try {
      const { results: rawResults } = await searchPlaces({
        keyword: sector,
        city,
        country
      });

      const formattedResults: Lead[] = rawResults.map(r => ({
        ...r,
        industry: sector,
        city,
        country,
        createdAt: new Date().toISOString(),
        website: r.website || 'N/A',
        phone: r.phone || 'N/A'
      } as Lead));

      setResults(formattedResults);
      if (formattedResults.length === 0) {
        toast({
          title: "No results",
          description: "No businesses were found matching your criteria."
        });
      } else {
        toast({
          title: "Search successful",
          description: `Found ${formattedResults.length} real-time prospects.`
        });
      }
    } catch (error: any) {
      const msg = error.message || "An error occurred while fetching real-time data.";
      setError(msg);
      toast({
        variant: "destructive",
        title: "Search failed",
        description: msg
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleExport = () => {
    if (results.length === 0) return;

    const dataToExport = selectedLeads.size > 0 
      ? results.filter(l => selectedLeads.has(l.id))
      : results;

    const exportData = dataToExport.map(l => ({
      Name: l.name,
      Address: l.address,
      Phone: l.phone,
      Website: l.website,
      Rating: l.rating,
      Reviews: l.userRatingsTotal,
      Industry: l.industry,
      City: l.city,
      Country: l.country,
      PlaceID: l.placeId
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Leads");
    
    XLSX.writeFile(workbook, `leads_pro_${city.toLowerCase()}_${sector.toLowerCase().replace(/\s/g, '_')}.xlsx`);
    
    toast({
      title: "Export complete",
      description: `Exported ${exportData.length} leads to Excel.`
    });
  };

  const toggleSelect = (id: string) => {
    const next = new Set(selectedLeads);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedLeads(next);
  };

  const toggleAll = () => {
    if (selectedLeads.size === results.length) setSelectedLeads(new Set());
    else setSelectedLeads(new Set(results.map(r => r.id)));
  };

  const paginatedResults = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return results.slice(start, start + ITEMS_PER_PAGE);
  }, [results, currentPage]);

  const totalPages = Math.ceil(results.length / ITEMS_PER_PAGE);

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-500">
      {/* Filters Panel */}
      <Card className="border-none shadow-xl shadow-slate-200/50 bg-white overflow-visible">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-2 text-primary mb-1">
            <Filter className="w-4 h-4" />
            <span className="text-xs font-black uppercase tracking-[0.2em]">Target Filters</span>
          </div>
          <CardTitle className="text-3xl font-black text-slate-900 tracking-tight">Generate Live Leads</CardTitle>
          <CardDescription className="text-slate-500 text-lg">Define your target market and let MapLead Pro scrape real-time business opportunities.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Country</label>
              <Select onValueChange={(val) => { setCountry(val); setCity(''); }} value={country}>
                <SelectTrigger className="bg-slate-50 border-slate-100 h-14 rounded-2xl focus:ring-primary/20">
                  <SelectValue placeholder="Select Country" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  {COUNTRIES.map(c => (
                    <SelectItem key={c.code} value={c.name} className="rounded-lg">{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">City</label>
              <Select 
                disabled={!country} 
                onValueChange={setCity} 
                value={city}
              >
                <SelectTrigger className="bg-slate-50 border-slate-100 h-14 rounded-2xl focus:ring-primary/20">
                  <SelectValue placeholder={country ? "Select City" : "Select Country first"} />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  {availableCities.map(c => (
                    <SelectItem key={c} value={c} className="rounded-lg">{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-slate-400 uppercase tracking-widest">Industry / Sector</label>
              <Select onValueChange={setSector} value={sector}>
                <SelectTrigger className="bg-slate-50 border-slate-100 h-14 rounded-2xl focus:ring-primary/20">
                  <SelectValue placeholder="Select Sector" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-none shadow-2xl">
                  {SECTORS.map(s => (
                    <SelectItem key={s} value={s} className="rounded-lg">{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <Button 
              onClick={handleSearch} 
              disabled={!country || !city || !sector || isSearching}
              className="h-14 rounded-2xl shadow-xl shadow-primary/20 font-black text-lg transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              {isSearching ? (
                <><Loader2 className="mr-3 h-6 w-6 animate-spin" /> Scraping...</>
              ) : (
                <><Search className="mr-3 h-6 w-6" /> Start Search</>
              )}
            </Button>
          </div>

          {error && (
            <div className="mt-6">
              <Alert variant="destructive" className="bg-red-50 border-red-200">
                <AlertCircle className="h-4 w-4" />
                <AlertTitle className="font-bold">API Configuration Error</AlertTitle>
                <AlertDescription className="mt-2 text-sm leading-relaxed">
                  {error}
                  <div className="mt-3 flex gap-4">
                    <a 
                      href="https://console.cloud.google.com/google/maps-apis/api-list" 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-xs font-bold underline hover:text-red-800"
                    >
                      Open Google Cloud Console
                    </a>
                  </div>
                </AlertDescription>
              </Alert>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Results Section */}
      <Card className="border-none shadow-xl shadow-slate-200/50 bg-white overflow-hidden min-h-[500px]">
        <CardHeader className="flex flex-row items-center justify-between border-b border-slate-50 p-8">
          <div>
            <CardTitle className="text-2xl font-bold text-slate-900">Prospect Database</CardTitle>
            <CardDescription className="text-slate-500">
              {results.length > 0 
                ? `Found ${results.length} live businesses in ${city}`
                : "Awaiting your search criteria."}
            </CardDescription>
          </div>
          {results.length > 0 && (
            <div className="flex gap-4">
              <Button onClick={handleExport} variant="outline" className="h-12 rounded-xl px-6 border-slate-200 gap-3 font-bold hover:bg-slate-50">
                <Download className="w-5 h-5 text-primary" /> 
                {selectedLeads.size > 0 ? `Export (${selectedLeads.size})` : 'Export All'}
              </Button>
            </div>
          )}
        </CardHeader>
        <CardContent className="p-0">
          {isSearching ? (
            <div className="flex flex-col items-center justify-center py-32 space-y-6">
              <div className="relative">
                <div className="w-20 h-20 border-4 border-primary/10 border-t-primary rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <MapIcon className="w-8 h-8 text-primary/50" />
                </div>
              </div>
              <div className="text-center">
                <h3 className="font-black text-2xl text-slate-900">Scanning Maps Intelligence...</h3>
                <p className="text-slate-500 max-w-sm mx-auto mt-2">Connecting to Google Places API to fetch verified business leads in {city}.</p>
              </div>
            </div>
          ) : results.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-slate-50/50">
                  <TableRow className="border-none">
                    <TableHead className="w-12 py-6 px-8">
                      <button onClick={toggleAll} className="w-5 h-5 rounded border-2 border-slate-300 flex items-center justify-center transition-colors">
                        {selectedLeads.size === results.length && <Check className="w-3 h-3 text-primary font-black" />}
                      </button>
                    </TableHead>
                    <TableHead className="font-black text-slate-400 uppercase text-[10px] tracking-widest">Business</TableHead>
                    <TableHead className="font-black text-slate-400 uppercase text-[10px] tracking-widest">Rating</TableHead>
                    <TableHead className="font-black text-slate-400 uppercase text-[10px] tracking-widest">Contact Information</TableHead>
                    <TableHead className="text-right font-black text-slate-400 uppercase text-[10px] tracking-widest px-8">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedResults.map((lead) => (
                    <TableRow key={lead.id} className="group hover:bg-slate-50/50 transition-all border-slate-50 border-b last:border-none">
                      <TableCell className="px-8">
                        <button 
                          onClick={() => toggleSelect(lead.id)}
                          className={cn(
                            "w-5 h-5 rounded border-2 transition-all flex items-center justify-center",
                            selectedLeads.has(lead.id) ? "border-primary bg-primary text-white" : "border-slate-300 hover:border-primary"
                          )}
                        >
                          {selectedLeads.has(lead.id) && <Check className="w-3 h-3" />}
                        </button>
                      </TableCell>
                      <TableCell className="py-6">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors duration-300">
                            <Building2 className="w-6 h-6" />
                          </div>
                          <div>
                            <p className="font-bold text-slate-900 group-hover:text-primary transition-colors">{lead.name}</p>
                            <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                              <MapPin className="w-3 h-3 text-slate-300" /> {lead.address}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center text-amber-500">
                            <Star className="w-3 h-3 fill-current" />
                            <span className="text-sm font-bold ml-1">{lead.rating || 'N/A'}</span>
                          </div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase">({lead.userRatingsTotal || 0} reviews)</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2 text-sm text-slate-600 font-medium">
                            <Phone className="w-3 h-3 text-slate-300" /> {lead.phone}
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Globe className="w-3 h-3 text-slate-300" />
                            <a href={lead.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center gap-1">
                              {lead.website === 'N/A' ? 'Not Available' : 'Visit Website'} <ExternalLink className="w-2 h-2" />
                            </a>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-right px-8">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="icon" className="rounded-xl hover:bg-white hover:shadow-sm">
                              <MoreHorizontal className="w-5 h-5 text-slate-400" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="rounded-xl border-none shadow-2xl p-2 min-w-[160px]">
                            <DropdownMenuLabel className="text-[10px] font-black uppercase text-slate-400 px-3 py-2 tracking-widest">Prospect Actions</DropdownMenuLabel>
                            <DropdownMenuItem className="rounded-lg gap-3 font-bold text-sm py-2 px-3">
                              <Mail className="w-4 h-4 text-primary" /> Save Lead
                            </DropdownMenuItem>
                            <DropdownMenuItem className="rounded-lg gap-3 font-bold text-sm py-2 px-3">
                              <MapIcon className="w-4 h-4 text-primary" /> View on Map
                            </DropdownMenuItem>
                            <DropdownMenuSeparator className="bg-slate-50" />
                            <DropdownMenuItem className="rounded-lg gap-3 font-bold text-sm py-2 px-3 text-destructive">
                              Remove Prospect
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              
              {/* Pagination */}
              {totalPages > 1 && (
                <div className="p-8 border-t border-slate-50 flex items-center justify-between">
                  <p className="text-sm font-bold text-slate-400">
                    Showing <span className="text-slate-900">{paginatedResults.length}</span> of {results.length} results
                  </p>
                  <div className="flex gap-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="rounded-xl border-slate-200 h-10 px-4 font-bold"
                      disabled={currentPage === 1}
                      onClick={() => setCurrentPage(p => p - 1)}
                    >
                      <ChevronLeft className="w-4 h-4 mr-2" /> Previous
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="rounded-xl border-slate-200 h-10 px-4 font-bold"
                      disabled={currentPage === totalPages}
                      onClick={() => setCurrentPage(p => p + 1)}
                    >
                      Next <ChevronRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-40 text-center px-10">
              <div className="w-24 h-24 bg-slate-50 rounded-[2rem] flex items-center justify-center mb-6 border-2 border-white shadow-inner">
                <Search className="w-10 h-10 text-slate-200" />
              </div>
              <h3 className="font-black text-3xl text-slate-900 tracking-tight">Search for Real Opportunities</h3>
              <p className="text-slate-500 text-lg max-w-md mx-auto mt-3 leading-relaxed">
                Connect your business intelligence to real-world data. Start by selecting your target country, city, and industry above.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <footer className="py-12 flex flex-col items-center justify-center gap-6 opacity-40">
        <div className="flex items-center gap-3">
          <MapIcon className="w-6 h-6 text-primary" />
          <span className="font-black text-xl tracking-tighter">MapLead Pro</span>
        </div>
        <p className="text-xs font-bold text-slate-500 uppercase tracking-[0.3em]">Next-Generation Lead Extraction • Built for Success</p>
      </footer>
    </div>
  );
}

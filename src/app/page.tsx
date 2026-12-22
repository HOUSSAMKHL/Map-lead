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
  Trophy,
  X,
  ChevronDown,
  FilterX,
  Trash2,
  ShieldCheck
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { SECTORS, Lead, CountryData, COUNTRIES } from '@/lib/types';
import { searchPlaces } from '@/ai/flows/search-places-flow';
import { scrapeWebsite } from '@/ai/flows/scrape-website-flow';
import { analyzeProspectRelevance } from '@/ai/flows/analyze-prospect-relevance';
import { cn } from '@/lib/utils';
import { FirebaseClientProvider } from '@/firebase';
import { 
  getExportedPlaceIds, 
  recordExportedLeads, 
  getExportedLeadsCount, 
  clearExportedHistory, 
  isLeadExported 
} from '@/lib/export-history';
import { getCitiesForCountries } from '@/lib/data/cities';

const ITEMS_PER_PAGE = 50;

// --- MultiSelect Component ---
interface MultiSelectProps {
  label: string;
  icon: React.ReactNode;
  options: string[];
  selected: string[];
  onToggle: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  isLoading?: boolean;
}

function MultiSelect({ label, icon, options, selected, onToggle, placeholder, disabled, isLoading }: MultiSelectProps) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredOptions = useMemo(() => {
    return options.filter(option => 
      option.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [options, searchTerm]);

  return (
    <Popover onOpenChange={(open) => !open && setSearchTerm('')}>
      <PopoverTrigger asChild>
        <Button 
          variant="ghost" 
          size="sm"
          disabled={disabled || isLoading}
          className="w-full justify-start h-auto py-2 px-3 flex flex-col items-start gap-1 hover:bg-slate-50 transition-colors"
        >
          <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1">
            {icon} {label}
          </label>
          <div className="flex flex-wrap gap-1 w-full">
            {selected.length > 0 ? (
              selected.slice(0, 2).map((s) => (
                <Badge key={s} variant="secondary" className="bg-primary/5 text-primary border-none rounded-lg text-[10px] py-0 px-2 font-black uppercase">
                  {s}
                </Badge>
              ))
            ) : (
              <span className="text-slate-400 font-bold text-xs">{isLoading ? 'Loading...' : placeholder}</span>
            )}
            {selected.length > 2 && <span className="text-[10px] font-black text-primary">+{selected.length - 2}</span>}
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[280px] p-0 rounded-2xl shadow-2xl border-none" align="start">
        <div className="p-3 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
            <input 
              placeholder={`Search ${label}...`} 
              className="w-full pl-8 h-8 rounded-lg bg-slate-50/50 border-none outline-none text-xs font-medium focus:ring-1 focus:ring-primary/20"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        <ScrollArea className="h-64 p-2">
          <div className="space-y-1">
            {filteredOptions.length === 0 && (
              <p className="text-xs text-slate-400 p-3 text-center">No options found</p>
            )}
            {filteredOptions.map((option) => (
              <div 
                key={option} 
                className="flex items-center space-x-2 p-2 rounded-lg hover:bg-slate-50 cursor-pointer transition-colors"
                onClick={() => onToggle(option)}
              >
                <Checkbox 
                  checked={selected.includes(option)} 
                  className="rounded border-slate-200 data-[state=checked]:bg-primary data-[state=checked]:border-primary"
                  onCheckedChange={() => onToggle(option)}
                />
                <span className="text-xs font-bold text-slate-700">{option}</span>
              </div>
            ))}
          </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}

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
          <div className="flex-1 overflow-y-auto p-4 lg:p-6 custom-scrollbar space-y-6">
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
      <div className="p-6 flex items-center gap-2">
        <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white shadow-lg shadow-primary/20">
          <MapIcon className="w-4 h-4" />
        </div>
        <span className="font-black text-xl tracking-tighter text-slate-900">MapLead<span className="text-primary italic">Pro</span></span>
      </div>
      
      <nav className="flex-1 px-3 space-y-1 mt-3">
        {menuItems.map((item) => (
          <Button
            key={item.href}
            variant="ghost"
            size="sm"
            onClick={() => setActive(item.href)}
            className={cn(
              "w-full justify-start gap-2 px-3 py-2 rounded-lg text-sm font-bold transition-all duration-300",
              active === item.href 
                ? "bg-primary text-white shadow-md shadow-primary/25" 
                : "text-slate-400 hover:bg-slate-50 hover:text-slate-900"
            )}
          >
            <item.icon className={cn("w-4 h-4", active === item.href ? "text-white" : "text-slate-300")} />
            {item.label}
          </Button>
        ))}
      </nav>

      <div className="p-4 border-t bg-slate-50/50 mt-auto">
        <div className="bg-slate-900 rounded-2xl p-4 text-white relative overflow-hidden group mb-4 shadow-xl">
          <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:scale-125 transition-transform duration-500">
            <Sparkles className="w-8 h-8" />
          </div>
          <p className="text-[10px] font-black text-primary mb-1 tracking-[0.2em]">DATA ENGINE</p>
          <p className="text-xs font-bold mb-3 leading-tight">Harvesting 500+ Leads real-time</p>
          <Button size="sm" className="w-full bg-white text-slate-900 hover:bg-slate-100 rounded-lg h-7 font-black text-[10px]">
            Pro Active
          </Button>
        </div>
        <Button variant="ghost" size="sm" className="w-full justify-start text-slate-400 font-bold gap-2 hover:text-destructive hover:bg-destructive/5 rounded-lg">
          <LogOut className="w-4 h-4" />
          Sign Out
        </Button>
      </div>
    </aside>
  );
}

function Header() {
  return (
    <header className="h-16 border-b bg-white/80 backdrop-blur-md flex items-center justify-between px-6 z-20 sticky top-0">
      <div className="flex flex-col">
        <div className="flex items-center gap-2 mb-0.5">
          <h1 className="font-black text-lg text-slate-900 tracking-tight">Intelligence Dashboard</h1>
          <Badge className="bg-green-100 text-green-700 text-[10px] font-black px-2 py-0 rounded-full uppercase tracking-widest">
            Live Engine
          </Badge>
        </div>
        <p className="text-[10px] text-slate-400 font-medium tracking-tight">Real-time business harvesting & extraction</p>
      </div>
      <div className="flex items-center gap-4">
        <div className="flex flex-col items-end">
          <p className="text-xs font-black text-slate-900">Enterprise User</p>
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Full Extraction Access</p>
        </div>
        <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center border-2 border-white shadow-lg overflow-hidden ring-1 ring-slate-100">
          <img src="https://picsum.photos/seed/alex-pro/100/100" alt="avatar" className="w-full h-full object-cover" />
        </div>
      </div>
    </header>
  );
}

function DashboardContent() {
  const [countries, setCountries] = useState<CountryData[]>([]);
  const [allCities, setAllCities] = useState<string[]>([]);
  const [selectedCountries, setSelectedCountries] = useState<string[]>([]);
  const [selectedCities, setSelectedCities] = useState<string[]>([]);
  const [selectedSectors, setSelectedSectors] = useState<string[]>([]);
  const [targetLeadCount, setTargetLeadCount] = useState<number>(100);
  const [filterMode, setFilterMode] = useState<'all' | 'website' | 'email'>('all');
  const [isSearching, setIsSearching] = useState(false);
  const [isCitiesLoading, setIsCitiesLoading] = useState(false);
  const [results, setResults] = useState<Lead[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedLeads, setSelectedLeads] = useState<Set<string>>(new Set());
  const [excludeExported, setExcludeExported] = useState<boolean>(true);
  const [exportedCount, setExportedCount] = useState<number>(0);
  const [excludedInCurrentSearch, setExcludedInCurrentSearch] = useState<number>(0);
  const { toast } = useToast();

  useEffect(() => {
    setExportedCount(getExportedLeadsCount());
  }, []);

  useEffect(() => {
    // Immediate initialization of countries without waiting for network
    setCountries(COUNTRIES);

    fetch('/api/countries')
      .then(async (res) => {
        if (!res.ok) return;
        const data = await res.json();
        if (Array.isArray(data) && data.length > 0) setCountries(data);
      })
      .catch(() => setCountries(COUNTRIES));
  }, []);

  useEffect(() => {
    if (selectedCountries.length === 0) {
      setAllCities([]);
      setSelectedCities([]);
      return;
    }

    setIsCitiesLoading(true);
    
    // Direct instant in-memory resolution (0.01ms, never fails with 500 error)
    try {
      const localCities = getCitiesForCountries(selectedCountries);
      setAllCities(localCities);
    } catch (err) {
      console.error('Failed to get cities locally:', err);
    } finally {
      setIsCitiesLoading(false);
    }
  }, [selectedCountries]);

  const handleSearch = async () => {
    if (selectedCountries.length === 0 || selectedCities.length === 0 || selectedSectors.length === 0) {
      toast({ variant: "destructive", title: "Selection Missing", description: "Please select at least one Country, City, and Sector." });
      return;
    }

    setIsSearching(true);
    setCurrentPage(1);
    setSelectedLeads(new Set());
    setResults([]);
    setExcludedInCurrentSearch(0);
    
    try {
      let aggregatedLeads: Lead[] = [];
      const exportedIds = excludeExported ? getExportedPlaceIds() : new Set<string>();
      let totalSkippedExported = 0;
      
      for (const sector of selectedSectors) {
        for (const city of selectedCities) {
          if (aggregatedLeads.length >= targetLeadCount) break;

          // Request enough pages to compensate for potential skipped leads
          const remainingNeeded = targetLeadCount - aggregatedLeads.length;
          const neededPages = Math.min(25, Math.max(1, Math.ceil(remainingNeeded / 15)));
          
          const { results: rawResults } = await searchPlaces({
            keyword: sector,
            city,
            country: selectedCountries[0], 
            maxPages: neededPages
          });

          const formattedResults: Lead[] = [];
          for (const r of rawResults) {
            if (excludeExported && exportedIds.has(r.placeId)) {
              totalSkippedExported++;
              continue;
            }
            formattedResults.push({
              ...r,
              industry: sector,
              city,
              country: selectedCountries[0],
              createdAt: new Date().toISOString(),
              website: r.website || 'N/A',
              phone: r.phone || 'N/A',
              relevanceScore: 0,
              scrapingStatus: 'idle'
            } as Lead);
          }

          aggregatedLeads = [...aggregatedLeads, ...formattedResults];
          if (aggregatedLeads.length >= targetLeadCount) break;
        }
        if (aggregatedLeads.length >= targetLeadCount) break;
      }

      setExcludedInCurrentSearch(totalSkippedExported);

      const uniqueLeads = Array.from(new Map(aggregatedLeads.map(item => [item.placeId, item])).values()).slice(0, targetLeadCount);
      setResults(uniqueLeads);

      toast({
        title: "Intelligence Harvested",
        description: totalSkippedExported > 0
          ? `${uniqueLeads.length} nouveaux leads récoltés (${totalSkippedExported} déjà exportés exclus automatiquement).`
          : `Successfully cataloged ${uniqueLeads.length} unique businesses. Initiating extraction engine...`
      });

      enrichLeads(uniqueLeads);

    } catch (error: any) {
      toast({ variant: "destructive", title: "Extraction Error", description: error.message || "Failed to harvest data clusters." });
    } finally {
      setIsSearching(false);
    }
  };

  const enrichLeads = async (leads: Lead[]) => {
    const leadsWithWebsites = leads.filter(l => l.website && l.website !== 'N/A');
    
    for (const lead of leadsWithWebsites) {
      setResults(prev => prev.map(l => l.id === lead.id ? { ...l, scrapingStatus: 'loading' } : l));
      
      try {
        const enrichment = await scrapeWebsite({ url: lead.website });
        
        let finalScore = 60; // Clean baseline relevance
        if (enrichment.websiteContent) {
           try {
             const analysis = await analyzeProspectRelevance({
               websiteContent: enrichment.websiteContent,
               searchQuery: `${lead.industry} in ${lead.city}`,
               targetIndustry: lead.industry
             });
             if (analysis && typeof analysis.relevanceScore === 'number') {
               finalScore = analysis.relevanceScore * 10;
             }
           } catch (analysisErr) {
             console.warn('Relevance analysis skipped, using fallback score:', analysisErr);
           }
        }

        const hasEmails = enrichment.emails && enrichment.emails.length > 0;

        setResults(prev => prev.map(l => l.id === lead.id ? { 
          ...l, 
          emails: enrichment.emails, 
          relevanceScore: finalScore,
          scrapingStatus: (enrichment.success || hasEmails) ? 'success' : 'failed' 
        } : l));
      } catch (e) {
        console.error('Failed to scrape lead:', lead.name, e);
        setResults(prev => prev.map(l => l.id === lead.id ? { ...l, scrapingStatus: 'failed' } : l));
      }
    }
  };

  const filteredResults = useMemo(() => {
    let list = results;
    if (excludeExported) {
      const exportedIds = getExportedPlaceIds();
      list = list.filter(l => !exportedIds.has(l.placeId));
    }
    if (filterMode === 'email') {
      return list.filter(l => l.emails && l.emails.length > 0);
    }
    if (filterMode === 'website') {
      return list.filter(l => l.website && l.website !== 'N/A');
    }
    return list;
  }, [results, filterMode, excludeExported]);

  const handleExport = async () => {
    if (filteredResults.length === 0) return;
    const XLSX = await import('xlsx');
    const dataToExport = selectedLeads.size > 0 ? results.filter(l => selectedLeads.has(l.id)) : filteredResults;
    const workbook = XLSX.utils.book_new();

    const mainData = dataToExport.map(l => ({
      'Company Name': l.name,
      'Phone': l.phone,
      'Address': l.address,
      'Sector': l.industry,
      'Emails': l.emails?.map(e => e.address).join(', ') || 'Not Found',
      'Match Rate': `${l.relevanceScore}%`,
      'Website': l.website,
      'Location': `${l.city}, ${l.country}`
    }));

    const emailData = dataToExport.flatMap(l => 
      (l.emails || []).map(e => ({
        'Company': l.name,
        'Email': e.address,
        'Type': e.type,
        'Website': l.website
      }))
    );

    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(mainData), "Harvested Leads");
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(emailData), "Email Database");
    XLSX.writeFile(workbook, `MapLead_Pro_Extraction_${new Date().toISOString().split('T')[0]}.xlsx`);
    
    // Save to export history to prevent duplicates in future searches
    recordExportedLeads(dataToExport);
    const updatedCount = getExportedLeadsCount();
    setExportedCount(updatedCount);

    toast({
      title: "Export Terminé avec Succès",
      description: `${dataToExport.length} leads exportés. Ils sont désormais mémorisés pour éviter tout doublon lors de vos prochaines recherches.`
    });
  };

  const paginatedResults = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredResults.slice(start, start + ITEMS_PER_PAGE);
  }, [filteredResults, currentPage]);

  const totalPages = Math.ceil(filteredResults.length / ITEMS_PER_PAGE);

  const toggleSelection = (list: string[], setList: (v: string[]) => void, value: string) => {
    if (list.includes(value)) setList(list.filter(v => v !== value));
    else setList([...list, value]);
  };

  return (
    <div className="max-w-[1600px] mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-700">
      
      <Card className="border-none shadow-[0_32px_64px_-16px_rgba(0,0,0,0.06)] bg-white rounded-2xl overflow-visible ring-1 ring-slate-100/50 backdrop-blur-xl">
        <CardContent className="p-1.5">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-0 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
            
            <div className="flex-1">
              <MultiSelect 
                label="Region (Country)" 
                icon={<Globe className="w-3 h-3 text-primary" />}
                options={countries.map(c => c.name)}
                selected={selectedCountries}
                onToggle={(v) => toggleSelection(selectedCountries, setSelectedCountries, v)}
                placeholder="Target Regions"
              />
            </div>

            <div className="flex-1">
              <MultiSelect 
                label="Target City" 
                icon={<MapPin className="w-3 h-3 text-primary" />}
                options={allCities}
                selected={selectedCities}
                onToggle={(v) => toggleSelection(selectedCities, setSelectedCities, v)}
                placeholder={isCitiesLoading ? "Aggregating Cities..." : "Select Target Cities"}
                isLoading={isCitiesLoading}
                disabled={selectedCountries.length === 0}
              />
            </div>

            <div className="flex-1">
              <MultiSelect 
                label="Industry / Sector" 
                icon={<SearchCode className="w-3 h-3 text-primary" />}
                options={SECTORS}
                selected={selectedSectors}
                onToggle={(v) => toggleSelection(selectedSectors, setSelectedSectors, v)}
                placeholder="Target Industries"
              />
            </div>

            <div className="flex-1 px-3 py-2 flex flex-col justify-center gap-1 min-w-[140px]">
              <label className="text-[10px] font-black uppercase text-slate-400 tracking-widest flex items-center gap-1">
                <Target className="w-3 h-3 text-primary" /> Target Companies
              </label>
              <Select value={String(targetLeadCount)} onValueChange={(v) => setTargetLeadCount(Number(v))}>
                <SelectTrigger className="border-none shadow-none focus:ring-0 p-0 h-auto font-bold text-slate-900 text-xs">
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

            <div className="p-3 lg:p-4 bg-slate-50/50 rounded-r-2xl flex items-center shrink-0">
              <Button 
                size="default"
                onClick={handleSearch} 
                disabled={selectedCountries.length === 0 || selectedCities.length === 0 || selectedSectors.length === 0 || isSearching}
                className="h-12 px-8 rounded-xl bg-slate-900 hover:bg-black text-white font-black text-sm transition-all active:scale-95 shadow-xl shadow-slate-900/20 gap-2"
              >
                {isSearching ? (
                  <><Loader2 className="w-4 h-4 animate-spin" /> Harvesting...</>
                ) : (
                  <><Search className="w-4 h-4" /> Deploy Search</>
                )}
              </Button>
            </div>
          </div>

          {/* Deduplication & Export History Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 bg-slate-50/80 border-t border-slate-100 rounded-b-xl text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <Checkbox 
                id="exclude-exported"
                checked={excludeExported}
                onCheckedChange={(checked) => setExcludeExported(!!checked)}
                className="rounded border-slate-300 data-[state=checked]:bg-primary"
              />
              <label htmlFor="exclude-exported" className="text-slate-700 font-bold cursor-pointer select-none flex items-center gap-1.5">
                <FilterX className="w-3.5 h-3.5 text-primary" />
                Anti-doublon : Exclure les leads déjà exportés lors de mes sessions précédentes
              </label>
              {exportedCount > 0 && (
                <Badge variant="secondary" className="bg-slate-200/80 text-slate-700 text-[10px] font-black px-2 py-0.5 rounded-md">
                  {exportedCount} exportés en mémoire
                </Badge>
              )}
              {excludedInCurrentSearch > 0 && (
                <Badge variant="outline" className="text-amber-700 bg-amber-50 border-amber-200 text-[10px] font-black px-2 py-0.5 rounded-md">
                  {excludedInCurrentSearch} doublons exclus automatiquement
                </Badge>
              )}
            </div>

            {exportedCount > 0 && (
              <button 
                type="button"
                onClick={() => {
                  if (window.confirm("Êtes-vous sûr de vouloir réinitialiser la mémoire des leads exportés ? Les leads déjà exportés pourront à nouveau apparaître.")) {
                    clearExportedHistory();
                    setExportedCount(0);
                    setExcludedInCurrentSearch(0);
                    toast({
                      title: "Mémoire réinitialisée",
                      description: "L'historique des exports a été effacé."
                    });
                  }
                }}
                className="text-[11px] font-semibold text-slate-400 hover:text-destructive flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3 h-3" /> Réinitialiser l'historique ({exportedCount})
              </button>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="border-none shadow-[0_32px_64px_-16px_rgba(0,0,0,0.03)] bg-white rounded-2xl overflow-hidden min-h-[600px] ring-1 ring-slate-100 flex flex-col">
        <CardHeader className="flex flex-col lg:flex-row items-start lg:items-center justify-between border-b border-slate-50 p-6 bg-slate-50/20 gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <CardTitle className="text-xl font-black text-slate-900 tracking-tight">Intelligence Hub</CardTitle>
              {results.length > 0 && (
                <div className="flex items-center gap-2">
                  <Badge className="bg-primary/10 text-primary text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
                    {results.length} Real Leads
                  </Badge>
                </div>
              )}
            </div>
            <CardDescription className="text-slate-400 text-xs font-medium tracking-tight">
              AI-powered website scraping and email extraction engine.
            </CardDescription>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {results.length > 0 && (
              <>
                <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                  <Button 
                    size="sm"
                    variant={filterMode === 'all' ? 'default' : 'ghost'}
                    onClick={() => setFilterMode('all')}
                    className="h-8 text-xs font-black rounded-lg px-3"
                  >
                    All ({results.length})
                  </Button>
                  <Button 
                    size="sm"
                    variant={filterMode === 'website' ? 'default' : 'ghost'}
                    onClick={() => setFilterMode('website')}
                    className="h-8 text-xs font-black rounded-lg px-3"
                  >
                    <Globe className="w-3 h-3 mr-1" /> Web ({results.filter(r => r.website && r.website !== 'N/A').length})
                  </Button>
                  <Button 
                    size="sm"
                    variant={filterMode === 'email' ? 'default' : 'ghost'}
                    onClick={() => setFilterMode('email')}
                    className={`h-8 text-xs font-black rounded-lg px-3 ${filterMode === 'email' ? 'bg-green-600 hover:bg-green-700 text-white' : 'text-slate-700'}`}
                  >
                    <Mail className="w-3 h-3 mr-1" /> Emails ({results.filter(r => r.emails && r.emails.length > 0).length})
                  </Button>
                </div>

                <Button 
                  size="sm"
                  onClick={handleExport} 
                  className="h-10 px-6 rounded-xl bg-primary text-white font-black hover:scale-105 transition-transform gap-2 shadow-lg shadow-primary/30"
                >
                  <Download className="w-4 h-4" /> Export Data Engine ({filteredResults.length})
                </Button>
              </>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-0 flex-1 flex flex-col">
          {isSearching ? (
            <div className="flex flex-col items-center justify-center py-32 space-y-6 animate-pulse">
              <div className="relative">
                <div className="w-24 h-24 border-[6px] border-primary/5 border-t-primary rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <Database className="w-8 h-8 text-primary/30" />
                </div>
              </div>
              <div className="text-center space-y-2">
                <h3 className="font-black text-2xl text-slate-900 tracking-tight">Harvesting Real-Time Clusters...</h3>
                <p className="text-slate-400 max-w-sm mx-auto font-bold uppercase tracking-widest text-[9px]">Processing multi-page results from Google Maps API</p>
              </div>
            </div>
          ) : results.length > 0 ? (
            <div className="flex flex-col h-full">
              <div className="overflow-x-auto flex-1">
                <Table className="border-collapse">
                  <TableHeader className="bg-slate-50/80 sticky top-0 z-10 border-b border-slate-100">
                    <TableRow className="border-none">
                      <TableHead className="w-12 py-4 px-6 text-center">
                        <button 
                          onClick={() => {
                            if (selectedLeads.size === results.length) setSelectedLeads(new Set());
                            else setSelectedLeads(new Set(results.map(r => r.id)));
                          }}
                          className="w-5 h-5 rounded border-2 border-slate-200 flex items-center justify-center"
                        >
                          {selectedLeads.size === results.length && <Check className="w-3 h-3 text-primary font-black" />}
                        </button>
                      </TableHead>
                      <TableHead className="font-black text-slate-400 uppercase text-[9px] tracking-widest py-4">Company</TableHead>
                      <TableHead className="font-black text-slate-400 uppercase text-[9px] tracking-widest py-4">Phone</TableHead>
                      <TableHead className="font-black text-slate-400 uppercase text-[9px] tracking-widest py-4">Address</TableHead>
                      <TableHead className="font-black text-slate-400 uppercase text-[9px] tracking-widest py-4">Sector</TableHead>
                      <TableHead className="font-black text-slate-400 uppercase text-[9px] tracking-widest py-4">Emails Found</TableHead>
                      <TableHead className="font-black text-slate-400 uppercase text-[9px] tracking-widest py-4">Match Rate</TableHead>
                      <TableHead className="text-right font-black text-slate-400 uppercase text-[9px] tracking-widest px-6 py-4">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedResults.map((lead) => (
                      <TableRow key={lead.id} className="group hover:bg-slate-50/40 transition-all border-slate-50 border-b last:border-none">
                        <TableCell className="px-6 py-4">
                          <button 
                            onClick={() => {
                              const next = new Set(selectedLeads);
                              if (next.has(lead.id)) next.delete(lead.id);
                              else next.add(lead.id);
                              setSelectedLeads(next);
                            }}
                            className={cn(
                              "w-5 h-5 rounded border-2 transition-all flex items-center justify-center mx-auto",
                              selectedLeads.has(lead.id) ? "border-primary bg-primary text-white shadow-md shadow-primary/30" : "border-slate-200"
                            )}
                          >
                            {selectedLeads.has(lead.id) && <Check className="w-3 h-3" />}
                          </button>
                        </TableCell>
                        <TableCell className="py-4 min-w-[180px]">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-primary group-hover:text-white transition-all shadow-sm">
                              <Building2 className="w-5 h-5" />
                            </div>
                            <div>
                              <div className="flex items-center gap-1.5 mb-0.5">
                                <p className="font-black text-slate-900 text-xs truncate max-w-[150px]">{lead.name}</p>
                                {isLeadExported(lead.placeId) && (
                                  <Badge variant="outline" className="text-[8px] font-black text-amber-600 bg-amber-50 border-amber-200 py-0 px-1 rounded">
                                    Déjà exporté
                                  </Badge>
                                )}
                              </div>
                              <div className="flex items-center gap-1">
                                <a href={lead.website !== 'N/A' ? lead.website : '#'} target="_blank" rel="noopener noreferrer" className="text-[9px] font-bold text-primary hover:underline flex items-center gap-1 uppercase">
                                  {lead.website !== 'N/A' ? 'Official Site' : 'No Site'} <ExternalLink className="w-2 h-2" />
                                </a>
                              </div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="font-bold text-slate-600 text-[11px] tabular-nums">
                          {lead.phone}
                        </TableCell>
                        <TableCell className="max-w-[180px]">
                          <p className="text-[10px] text-slate-500 font-medium truncate">
                            {lead.address}
                          </p>
                        </TableCell>
                        <TableCell>
                          <Badge className="bg-slate-100 text-slate-600 text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-wider">
                            {lead.industry}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-0.5">
                            {lead.emails && lead.emails.length > 0 ? (
                              lead.emails.slice(0, 2).map((e, i) => (
                                <div key={i} className="flex items-center gap-1 text-[10px] font-bold text-slate-700">
                                  <Mail className="w-2.5 h-2.5 text-primary" />
                                  {e.address}
                                </div>
                              ))
                            ) : lead.scrapingStatus === 'loading' ? (
                              <div className="flex items-center gap-1 text-[10px] text-primary animate-pulse font-bold">
                                <Loader2 className="w-2.5 h-2.5 animate-spin" /> Extracting...
                              </div>
                            ) : (
                              <span className="text-slate-300 text-[9px] font-medium italic">Not Found</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <div className="w-12 bg-slate-100 rounded-full h-1 overflow-hidden">
                              <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${lead.relevanceScore || 0}%` }} />
                            </div>
                            <span className="text-[10px] font-black text-primary">{lead.relevanceScore || 0}%</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-right px-6">
                          <div className="flex justify-end">
                            {lead.scrapingStatus === 'success' ? (
                              <div className="bg-green-100 text-green-700 p-1 rounded border border-green-200 shadow-sm animate-in zoom-in-50 duration-300">
                                <Trophy className="w-3 h-3" />
                              </div>
                            ) : lead.scrapingStatus === 'loading' ? (
                              <div className="bg-blue-100 text-blue-700 p-1 rounded animate-spin">
                                <Loader2 className="w-3 h-3" />
                              </div>
                            ) : (
                              <div className="bg-slate-100 text-slate-400 p-1 rounded border border-slate-200">
                                <Database className="w-3 h-3" />
                              </div>
                            )}
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              
              <div className="p-5 border-t bg-slate-50/40 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em]">
                  Showing <span className="text-slate-900">{((currentPage - 1) * ITEMS_PER_PAGE) + 1}</span> to <span className="text-slate-900">{Math.min(currentPage * ITEMS_PER_PAGE, results.length)}</span> of <span className="text-slate-900">{results.length}</span> harvested leads
                </div>
                <div className="flex items-center gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="rounded-lg border-slate-200 h-8 w-8 p-0" 
                    disabled={currentPage === 1} 
                    onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="rounded-lg border-slate-200 h-8 w-8 p-0" 
                    disabled={currentPage === totalPages} 
                    onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-32 text-center px-6 space-y-6">
              <div className="w-24 h-24 bg-slate-50 rounded-2xl flex items-center justify-center border-4 border-white shadow-xl relative">
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white shadow-md shadow-primary/30">
                  <Target className="w-4 h-4" />
                </div>
                <Search className="w-10 h-10 text-slate-200" />
              </div>
              <div className="space-y-2">
                <h3 className="font-black text-2xl text-slate-900 tracking-tight">Intelligence Engine Ready</h3>
                <p className="text-slate-400 text-sm max-w-md mx-auto leading-relaxed font-medium">
                  Deploy the extraction engine to harvest business clusters across global regions.
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
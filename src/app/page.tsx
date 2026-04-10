
'use client';

import React, { useState, useMemo } from 'react';
import { 
  Search, 
  MapPin, 
  Globe, 
  Phone, 
  Download, 
  Loader2, 
  Database,
  Building2,
  ChevronLeft,
  ChevronRight,
  Filter,
  Check,
  ChevronsUpDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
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
import { COUNTRIES, SECTORS, Lead } from '@/lib/types';
import * as XLSX from 'xlsx';
import { cn } from '@/lib/utils';
import { FirebaseClientProvider } from '@/firebase';

const ITEMS_PER_PAGE = 10;

export default function LeadGenerationDashboard() {
  return (
    <FirebaseClientProvider>
      <DashboardContent />
    </FirebaseClientProvider>
  );
}

function DashboardContent() {
  const [country, setCountry] = useState<string>('');
  const [city, setCity] = useState<string>('');
  const [sector, setSector] = useState<string>('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<Lead[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const { toast } = useToast();

  const availableCities = useMemo(() => {
    const selected = COUNTRIES.find(c => c.name === country);
    return selected ? selected.cities : [];
  }, [country]);

  const handleCountryChange = (value: string) => {
    setCountry(value);
    setCity(''); // Reset city when country changes
  };

  const handleSearch = async () => {
    if (!country || !city || !sector) return;

    setIsSearching(true);
    setCurrentPage(1);
    
    // Simulate Google Maps Places API Fetch
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const mockResults: Lead[] = Array.from({ length: 25 }).map((_, i) => ({
        id: `lead-${i}-${Date.now()}`,
        name: `${sector.split(' ')[0]} ${['Hub', 'Solutions', 'Partners', 'Dynamics', 'Works'][i % 5]} ${i + 1}`,
        address: `${Math.floor(Math.random() * 999) + 1} Business Ave, ${city}`,
        phone: `+${Math.floor(Math.random() * 90) + 10} ${Math.floor(Math.random() * 900) + 100} ${Math.floor(Math.random() * 9000) + 1000}`,
        website: `https://www.${sector.toLowerCase().split(' ')[0].replace(/[^a-z]/g, '')}-example-${i}.com`,
        industry: sector,
        city,
        country,
        createdAt: new Date().toISOString()
      }));

      setResults(mockResults);
      toast({
        title: "Search successful",
        description: `Found ${mockResults.length} leads in ${city}, ${country}.`
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Search failed",
        description: "An error occurred while fetching data from Google Maps."
      });
    } finally {
      setIsSearching(false);
    }
  };

  const handleExport = () => {
    if (results.length === 0) return;

    const exportData = results.map(l => ({
      Name: l.name,
      Address: l.address,
      Phone: l.phone,
      Website: l.website,
      Industry: l.industry,
      City: l.city,
      Country: l.country
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Leads");
    
    XLSX.writeFile(workbook, `leads_${city.toLowerCase()}_${sector.toLowerCase().replace(/\s/g, '_')}.xlsx`);
    
    toast({
      title: "Export complete",
      description: "Your leads have been exported to Excel."
    });
  };

  const paginatedResults = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return results.slice(start, start + ITEMS_PER_PAGE);
  }, [results, currentPage]);

  const totalPages = Math.ceil(results.length / ITEMS_PER_PAGE);

  return (
    <div className="min-h-screen bg-slate-50/50 flex flex-col">
      {/* Top Navbar */}
      <header className="h-16 border-b bg-white flex items-center justify-between px-8 sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20">
            <Database className="w-5 h-5" />
          </div>
          <span className="font-bold text-xl tracking-tight">Lead<span className="text-primary">Flow</span></span>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden md:flex flex-col items-end mr-2">
            <span className="text-sm font-semibold">Dashboard</span>
            <span className="text-[10px] text-muted-foreground uppercase font-bold tracking-widest">SaaS Edition</span>
          </div>
          <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-primary font-bold border">
            JD
          </div>
        </div>
      </header>

      <main className="flex-1 p-8 max-w-7xl mx-auto w-full space-y-8">
        {/* Filters Panel */}
        <Card className="border-none shadow-sm bg-white overflow-hidden">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2 text-primary mb-1">
              <Filter className="w-4 h-4" />
              <span className="text-xs font-bold uppercase tracking-widest">Prospecting Filters</span>
            </div>
            <CardTitle className="text-2xl">Find New Opportunities</CardTitle>
            <CardDescription>Select a location and sector to start generating verified business leads.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
              <div className="space-y-2">
                <label className="text-xs font-bold text-muted-foreground uppercase">Country</label>
                <Select onValueChange={handleCountryChange} value={country}>
                  <SelectTrigger className="bg-slate-50 border-slate-200 h-11">
                    <SelectValue placeholder="Select Country" />
                  </SelectTrigger>
                  <SelectContent>
                    {COUNTRIES.map(c => (
                      <SelectItem key={c.code} value={c.name}>{c.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-muted-foreground uppercase">City</label>
                <Select 
                  disabled={!country} 
                  onValueChange={setCity} 
                  value={city}
                >
                  <SelectTrigger className="bg-slate-50 border-slate-200 h-11">
                    <SelectValue placeholder={country ? "Select City" : "Choose Country First"} />
                  </SelectTrigger>
                  <SelectContent>
                    {availableCities.map(c => (
                      <SelectItem key={c} value={c}>{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-muted-foreground uppercase">Target Sector</label>
                <Select onValueChange={setSector} value={sector}>
                  <SelectTrigger className="bg-slate-50 border-slate-200 h-11">
                    <SelectValue placeholder="Select Sector" />
                  </SelectTrigger>
                  <SelectContent>
                    {SECTORS.map(s => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Button 
                onClick={handleSearch} 
                disabled={!country || !city || !sector || isSearching}
                className="h-11 rounded-md shadow-lg shadow-primary/10 font-bold"
              >
                {isSearching ? (
                  <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Fetching...</>
                ) : (
                  <><Search className="mr-2 h-4 w-4" /> Search Leads</>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Results Table Section */}
        <Card className="border-none shadow-sm bg-white min-h-[400px]">
          <CardHeader className="flex flex-row items-center justify-between border-b pb-6">
            <div>
              <CardTitle className="text-xl">Results Preview</CardTitle>
              <CardDescription>
                {results.length > 0 
                  ? `Showing ${results.length} verified businesses found in ${city}`
                  : "No search results to display."}
              </CardDescription>
            </div>
            {results.length > 0 && (
              <Button onClick={handleExport} variant="outline" className="gap-2 border-2">
                <Download className="w-4 h-4" /> Export to Excel
              </Button>
            )}
          </CardHeader>
          <CardContent className="p-0">
            {isSearching ? (
              <div className="flex flex-col items-center justify-center py-24 space-y-4">
                <Loader2 className="w-12 h-12 text-primary/40 animate-spin" />
                <div className="text-center">
                  <h3 className="font-bold text-lg">Searching Google Maps...</h3>
                  <p className="text-muted-foreground text-sm">We're indexing businesses in {city} for {sector}.</p>
                </div>
              </div>
            ) : results.length > 0 ? (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50/50 hover:bg-slate-50/50">
                      <TableHead className="py-4 font-bold text-slate-700">Business Name</TableHead>
                      <TableHead className="font-bold text-slate-700">Address</TableHead>
                      <TableHead className="font-bold text-slate-700">Phone</TableHead>
                      <TableHead className="font-bold text-slate-700">Website</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedResults.map((lead) => (
                      <TableRow key={lead.id} className="group hover:bg-primary/[0.02] transition-colors">
                        <TableCell className="font-bold py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-400 group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                              <Building2 className="w-4 h-4" />
                            </div>
                            {lead.name}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <MapPin className="w-3 h-3 shrink-0" />
                            <span className="truncate max-w-[200px]">{lead.address}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 text-sm">
                            <Phone className="w-3 h-3 text-primary" />
                            {lead.phone}
                          </div>
                        </TableCell>
                        <TableCell>
                          <a 
                            href={lead.website} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm text-primary font-medium hover:underline"
                          >
                            <Globe className="w-3 h-3" />
                            Visit Site
                          </a>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                
                {/* Pagination */}
                {totalPages > 1 && (
                  <div className="p-6 border-t flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      Page {currentPage} of {totalPages}
                    </p>
                    <div className="flex gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        disabled={currentPage === 1}
                        onClick={() => setCurrentPage(p => p - 1)}
                      >
                        <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        disabled={currentPage === totalPages}
                        onClick={() => setCurrentPage(p => p + 1)}
                      >
                        Next <ChevronRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-24 text-center px-6">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mb-4 border border-slate-100">
                  <Search className="w-8 h-8 text-slate-300" />
                </div>
                <h3 className="font-bold text-lg text-slate-900">No leads found</h3>
                <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                  Adjust your filters and click search to discover new business prospects.
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      </main>

      <footer className="py-8 border-t bg-white mt-auto px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 opacity-50">
            <Database className="w-4 h-4" />
            <span className="text-sm font-bold tracking-tight">LeadFlow</span>
          </div>
          <p className="text-xs text-muted-foreground">© 2024 LeadFlow SaaS. Powered by Google Maps Intelligence.</p>
          <div className="flex gap-6 text-xs font-medium text-muted-foreground">
            <span className="hover:text-primary cursor-pointer">Terms of Service</span>
            <span className="hover:text-primary cursor-pointer">Privacy Policy</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

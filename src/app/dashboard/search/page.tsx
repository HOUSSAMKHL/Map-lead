"use client";

import React, { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Search, MapPin, Loader2, Globe, Phone, Mail, ExternalLink, Sparkles } from 'lucide-react';
import { classifyLeadEmailType } from '@/ai/flows/classify-lead-email-type';
import { analyzeProspectRelevance } from '@/ai/flows/analyze-prospect-relevance';
import { useToast } from '@/hooks/use-toast';
import { Progress } from '@/components/ui/progress';
import { Lead } from '@/lib/types';

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [location, setLocation] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<Lead[]>([]);
  const [extractionProgress, setExtractionProgress] = useState(0);
  const { toast } = useToast();

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query || !location) return;

    setIsSearching(true);
    setExtractionProgress(0);
    setResults([]);

    // Simulate API delay for Google Maps search
    await new Promise(r => setTimeout(r, 1500));

    // Simulated results from "Google Maps"
    const mockResults: Partial<Lead>[] = [
      {
        id: '1',
        name: 'TechFlow Solutions',
        address: 'Unter den Linden 21, Berlin',
        phone: '+49 30 12345678',
        website: 'https://techflow-solutions.example.com',
        industry: 'IT Services',
        city: 'Berlin',
        country: 'Germany'
      },
      {
        id: '2',
        name: 'Berlin Digital Agency',
        address: 'Friedrichstraße 100, Berlin',
        phone: '+49 30 87654321',
        website: 'https://berlin-digital.example.com',
        industry: 'Marketing',
        city: 'Berlin',
        country: 'Germany'
      },
      {
        id: '3',
        name: 'CloudScale Systems',
        address: 'Kurfürstendamm 50, Berlin',
        phone: '+49 30 55500011',
        website: 'https://cloudscale-sys.example.com',
        industry: 'Cloud Computing',
        city: 'Berlin',
        country: 'Germany'
      }
    ];

    // Simulate the extraction and AI classification process
    const finalLeads: Lead[] = [];
    for (let i = 0; i < mockResults.length; i++) {
      setExtractionProgress(((i + 1) / mockResults.length) * 100);
      
      const res = mockResults[i];
      // Mock "scraped" emails
      const rawEmails = ['contact@' + res.name?.toLowerCase().replace(/\s/g, '') + '.com', 'hr@' + res.name?.toLowerCase().replace(/\s/g, '') + '.com'];
      
      const classifiedEmails = await Promise.all(rawEmails.map(async email => {
        // Actual GenAI Flow usage
        const classification = await classifyLeadEmailType({
          email,
          pageTitle: res.name,
          surroundingText: `Visit our careers page at ${res.website}/jobs to join our growing team.`
        });
        return {
          address: email,
          type: classification.emailType,
          reasoning: classification.reasoning
        };
      }));

      // Actual AI Relevance Flow usage
      const relevance = await analyzeProspectRelevance({
        websiteContent: `We are a leading ${res.industry} provider in ${res.city}. Our services include custom software development and cloud migration.`,
        searchQuery: query,
        targetIndustry: 'Information Technology'
      });

      finalLeads.push({
        ...res,
        emails: classifiedEmails,
        relevanceScore: relevance.relevanceScore,
        summary: relevance.summary,
        createdAt: new Date().toISOString()
      } as Lead);
    }

    setResults(finalLeads);
    setIsSearching(false);
    toast({
      title: "Extraction complete",
      description: `Successfully found ${finalLeads.length} leads with verified emails.`
    });
  };

  return (
    <DashboardLayout>
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="space-y-2">
          <h2 className="text-3xl font-bold">Search Businesses</h2>
          <p className="text-muted-foreground">Find prospects via Google Maps and extract emails with AI power.</p>
        </div>

        <Card className="border-none shadow-md overflow-hidden bg-white">
          <CardContent className="p-0">
            <form onSubmit={handleSearch} className="flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x">
              <div className="flex-1 flex items-center px-6 py-4 gap-3">
                <Search className="text-muted-foreground w-5 h-5 shrink-0" />
                <Input 
                  placeholder="What are you looking for? (e.g. Software Agency)" 
                  className="border-none focus-visible:ring-0 shadow-none text-lg p-0 h-auto"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
              </div>
              <div className="flex-1 flex items-center px-6 py-4 gap-3">
                <MapPin className="text-muted-foreground w-5 h-5 shrink-0" />
                <Input 
                  placeholder="Where? (e.g. Paris, Berlin)" 
                  className="border-none focus-visible:ring-0 shadow-none text-lg p-0 h-auto"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
              <div className="px-6 py-4 flex items-center shrink-0">
                <Button 
                  type="submit" 
                  disabled={isSearching} 
                  size="lg" 
                  className="w-full md:w-auto rounded-full h-12 px-8"
                >
                  {isSearching ? (
                    <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Searching...</>
                  ) : (
                    'Search & Extract'
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        {isSearching && (
          <div className="space-y-4 py-8 text-center max-w-md mx-auto">
            <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto" />
            <h3 className="text-xl font-bold">Extracting Leads...</h3>
            <p className="text-muted-foreground">We're visiting websites and running AI classification on emails. This takes a few moments.</p>
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-medium">
                <span>Progress</span>
                <span>{Math.round(extractionProgress)}%</span>
              </div>
              <Progress value={extractionProgress} className="h-2" />
            </div>
          </div>
        )}

        {results.length > 0 && (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {results.map((lead) => (
              <Card key={lead.id} className="overflow-hidden border-none shadow-sm hover:shadow-md transition-all group flex flex-col">
                <div className="p-6 space-y-4 flex-1">
                  <div className="flex justify-between items-start">
                    <div className="bg-primary/10 text-primary text-xs font-bold px-2 py-1 rounded">
                      {lead.industry}
                    </div>
                    {lead.relevanceScore && (
                      <div className="flex items-center gap-1 text-xs font-bold bg-accent/20 text-accent-foreground px-2 py-1 rounded">
                        <Sparkles className="w-3 h-3" />
                        {lead.relevanceScore}/10 Match
                      </div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-bold text-xl group-hover:text-primary transition-colors">{lead.name}</h3>
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                      <MapPin className="w-3 h-3" /> {lead.address}
                    </p>
                  </div>
                  
                  {lead.summary && (
                    <p className="text-sm line-clamp-2 text-muted-foreground bg-muted/30 p-2 rounded italic">
                      "{lead.summary}"
                    </p>
                  )}

                  <div className="space-y-2 pt-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="w-4 h-4 text-muted-foreground" />
                      <span>{lead.phone}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Globe className="w-4 h-4 text-muted-foreground" />
                      <a href={lead.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline flex items-center">
                        Visit Website <ExternalLink className="ml-1 w-3 h-3" />
                      </a>
                    </div>
                  </div>

                  <div className="pt-4 border-t space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1">
                      <Mail className="w-3 h-3" /> Found Emails
                    </p>
                    <div className="space-y-2">
                      {lead.emails.map((email, idx) => (
                        <div key={idx} className="flex flex-col gap-1 p-2 bg-muted/50 rounded-lg">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium">{email.address}</span>
                            <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold uppercase ${
                              email.type === 'recruiter/HR' ? 'bg-orange-100 text-orange-700' : 'bg-blue-100 text-blue-700'
                            }`}>
                              {email.type === 'recruiter/HR' ? 'Hiring' : 'General'}
                            </span>
                          </div>
                          {email.reasoning && (
                            <p className="text-[10px] text-muted-foreground italic">
                              {email.reasoning}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="p-4 bg-muted/30 border-t">
                  <Button variant="secondary" className="w-full">Save Lead</Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
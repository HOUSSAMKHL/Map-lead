"use client";

import React, { useState } from 'react';
import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { 
  Download, 
  Search, 
  Filter, 
  MoreHorizontal,
  Mail,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import { 
  DropdownMenu, 
  DropdownMenuContent, 
  DropdownMenuItem, 
  DropdownMenuLabel, 
  DropdownMenuSeparator, 
  DropdownMenuTrigger 
} from '@/components/ui/dropdown-menu';
import { Lead } from '@/lib/types';

const mockLeads: Lead[] = [
  {
    id: '1',
    placeId: 'place-1',
    name: 'TechFlow Solutions',
    address: 'Unter den Linden 21, Berlin',
    phone: '+49 30 12345678',
    website: 'https://techflow-solutions.example.com',
    industry: 'IT Services',
    city: 'Berlin',
    country: 'Germany',
    emails: [
      { address: 'hr@techflow.com', type: 'recruiter/HR' },
      { address: 'contact@techflow.com', type: 'general/contact' }
    ],
    relevanceScore: 9,
    createdAt: '2024-03-20T10:00:00Z'
  },
  {
    id: '2',
    placeId: 'place-2',
    name: 'Berlin Digital Agency',
    address: 'Friedrichstraße 100, Berlin',
    phone: '+49 30 87654321',
    website: 'https://berlin-digital.example.com',
    industry: 'Marketing',
    city: 'Berlin',
    country: 'Germany',
    emails: [
      { address: 'jobs@berlindigital.de', type: 'recruiter/HR' }
    ],
    relevanceScore: 7,
    createdAt: '2024-03-20T11:30:00Z'
  },
  {
    id: '3',
    placeId: 'place-3',
    name: 'Paris Gastronomy Group',
    address: 'Champs-Élysées 5, Paris',
    phone: '+33 1 4567 8901',
    website: 'https://paris-gastro.fr',
    industry: 'Food & Beverage',
    city: 'Paris',
    country: 'France',
    emails: [
      { address: 'contact@paris-gastro.fr', type: 'general/contact' }
    ],
    relevanceScore: 8,
    createdAt: '2024-03-19T14:20:00Z'
  }
];

export default function LeadsPage() {
  const [searchTerm, setSearchTerm] = useState('');
  
  const handleExport = () => {
    // Generate CSV simulation
    const headers = "Name,Industry,City,Country,Website,Emails\n";
    const csv = mockLeads.map(l => 
      `${l.name},${l.industry},${l.city},${l.country},${l.website},"${(l.emails || []).map(e => e.address).join('; ')}"`
    ).join('\n');
    
    const blob = new Blob([headers + csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'maplead_finder_leads.csv';
    a.click();
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-3xl font-bold">Leads Database</h2>
            <p className="text-muted-foreground">Manage and export your extracted business prospects.</p>
          </div>
          <Button onClick={handleExport} className="rounded-full">
            <Download className="mr-2 w-4 h-4" /> Export CSV
          </Button>
        </div>

        <Card className="border-none shadow-sm">
          <CardHeader className="p-4 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input 
                placeholder="Filter leads..." 
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Button variant="outline" size="sm" className="gap-2">
                <Filter className="w-4 h-4" /> Filter <ChevronDown className="w-4 h-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted/50">
                  <TableHead className="w-[250px]">Business Name</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Industry</TableHead>
                  <TableHead>Emails Found</TableHead>
                  <TableHead>Relevance</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockLeads.map((lead) => (
                  <TableRow key={lead.id} className="hover:bg-muted/20">
                    <TableCell className="font-medium">
                      <div className="flex flex-col">
                        <span>{lead.name}</span>
                        <a href={lead.website} target="_blank" rel="noopener noreferrer" className="text-xs text-primary hover:underline flex items-center">
                          {lead.website.replace('https://', '')} <ExternalLink className="ml-1 w-2 h-2" />
                        </a>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm">{lead.city}, {lead.country}</span>
                    </TableCell>
                    <TableCell>
                      <span className="text-xs px-2 py-0.5 rounded bg-muted font-medium">
                        {lead.industry}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        {lead.emails?.map((e, i) => (
                          <div key={i} className="flex items-center gap-1.5">
                            <span className="text-sm">{e.address}</span>
                            <span className={`text-[10px] px-1 rounded-full uppercase font-bold ${
                              e.type === 'recruiter/HR' ? 'text-orange-600 bg-orange-50' : 'text-blue-600 bg-blue-50'
                            }`}>
                              {e.type === 'recruiter/HR' ? 'HR' : 'Gen'}
                            </span>
                          </div>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className="w-full bg-muted rounded-full h-1.5 max-w-[60px]">
                          <div 
                            className="bg-primary h-full rounded-full" 
                            style={{ width: `${(lead.relevanceScore || 0) * 10}%` }}
                          ></div>
                        </div>
                        <span className="text-xs font-bold">{lead.relevanceScore}/10</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem className="gap-2">
                            <Mail className="w-4 h-4" /> Send Email
                          </DropdownMenuItem>
                          <DropdownMenuItem className="gap-2">
                            <Download className="w-4 h-4" /> Export VCF
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem className="text-destructive gap-2">
                            Remove Lead
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
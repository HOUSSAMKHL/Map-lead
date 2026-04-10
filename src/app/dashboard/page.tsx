import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  Users, 
  Search as SearchIcon, 
  Mail, 
  TrendingUp,
  ArrowUpRight,
  Clock
} from 'lucide-react';
import Link from 'next/link';

export default function DashboardOverview() {
  const stats = [
    { label: 'Total Leads Found', value: '1,284', icon: Users, color: 'text-blue-600', trend: '+12%' },
    { label: 'Emails Extracted', value: '3,502', icon: Mail, color: 'text-primary', trend: '+18%' },
    { label: 'Search Operations', value: '42', icon: SearchIcon, color: 'text-purple-600', trend: '+5%' },
    { label: 'Conversion Rate', value: '8.4%', icon: TrendingUp, color: 'text-orange-600', trend: '+2%' },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Welcome back, Alex!</h2>
            <p className="text-muted-foreground">Here's what's happening with your prospecting campaigns.</p>
          </div>
          <Button asChild size="lg" className="rounded-full shadow-lg">
            <Link href="/dashboard/search">
              <SearchIcon className="mr-2 w-5 h-5" /> New Search
            </Link>
          </Button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <Card key={i} className="border-none shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex justify-between items-start">
                  <div className={`p-3 rounded-xl bg-muted/50 ${stat.color}`}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                  <div className="flex items-center text-xs font-medium text-green-600 bg-green-50 px-2 py-1 rounded-full">
                    <ArrowUpRight className="w-3 h-3 mr-1" />
                    {stat.trend}
                  </div>
                </div>
                <div className="mt-4">
                  <h3 className="text-sm font-medium text-muted-foreground">{stat.label}</h3>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <Card className="lg:col-span-2 shadow-sm">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Recent Prospecting Activity</CardTitle>
                <CardDescription>Your latest searches and extractions</CardDescription>
              </div>
              <Button variant="outline" size="sm" asChild>
                <Link href="/dashboard/history">View All</Link>
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {[
                  { query: 'IT Companies in Berlin', date: '2 hours ago', count: 124, status: 'Completed' },
                  { query: 'Restaurants in Paris', date: '5 hours ago', count: 86, status: 'Completed' },
                  { query: 'Legal Firms London', date: 'Yesterday', count: 210, status: 'Completed' },
                  { query: 'Boutiques in Milan', date: '2 days ago', count: 45, status: 'Processing' },
                ].map((item, i) => (
                  <div key={i} className="flex items-center justify-between group">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                        <Clock className="w-5 h-5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="font-medium group-hover:text-primary transition-colors">{item.query}</p>
                        <p className="text-xs text-muted-foreground">{item.date} • {item.count} leads</p>
                      </div>
                    </div>
                    <div className={`text-xs px-2 py-1 rounded-full ${
                      item.status === 'Completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {item.status}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-sm overflow-hidden">
            <CardHeader>
              <CardTitle>Usage Limits</CardTitle>
              <CardDescription>Plan: Professional Monthly</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Searches this month</span>
                  <span className="font-bold">42 / 100</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-[42%]"></div>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Email extractions</span>
                  <span className="font-bold">3,502 / 10,000</span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                  <div className="h-full bg-primary w-[35%]"></div>
                </div>
              </div>
              <div className="bg-primary/5 p-4 rounded-xl border border-primary/10 mt-6">
                <h4 className="text-sm font-bold text-primary mb-1">Need more capacity?</h4>
                <p className="text-xs text-primary/70 mb-3">Upgrade to Enterprise for unlimited searches and team accounts.</p>
                <Button size="sm" className="w-full">Upgrade Now</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
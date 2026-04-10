import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Search, Mail, Filter, Download, ArrowRight, ShieldCheck } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      {/* Header */}
      <header className="border-b px-6 py-4 flex items-center justify-between bg-white/50 backdrop-blur-md sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-primary rounded-lg flex items-center justify-center text-primary-foreground">
            <Search className="w-6 h-6" />
          </div>
          <span className="font-headline font-bold text-xl tracking-tighter">MapLead <span className="text-primary">Finder</span></span>
        </div>
        <nav className="hidden md:flex items-center gap-6">
          <Link href="#features" className="text-sm font-medium hover:text-primary transition-colors">Features</Link>
          <Link href="#how-it-works" className="text-sm font-medium hover:text-primary transition-colors">How it Works</Link>
          <Link href="/dashboard" className="text-sm font-medium hover:text-primary transition-colors">Dashboard</Link>
        </nav>
        <div className="flex items-center gap-3">
          <Button variant="ghost" asChild>
            <Link href="/login">Sign In</Link>
          </Button>
          <Button asChild>
            <Link href="/dashboard">Get Started Free</Link>
          </Button>
        </div>
      </header>

      <main>
        {/* Hero Section */}
        <section className="relative px-6 py-20 lg:py-32 overflow-hidden">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8 relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
                </span>
                Powered by AI & Google Maps
              </div>
              <h1 className="text-5xl lg:text-7xl font-headline font-extrabold leading-[1.1] text-foreground">
                Find your next <span className="text-primary italic">ideal prospect</span> in seconds.
              </h1>
              <p className="text-xl text-muted-foreground max-w-lg leading-relaxed">
                MapLead Finder automates the heavy lifting. Find businesses, extract emails, and classify leads using advanced AI. Built for modern sales teams.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" className="h-14 px-8 text-lg rounded-full" asChild>
                  <Link href="/dashboard">Start Prospecting <ArrowRight className="ml-2 w-5 h-5" /></Link>
                </Button>
                <Button size="lg" variant="outline" className="h-14 px-8 text-lg rounded-full border-2">
                  Book a Demo
                </Button>
              </div>
              <div className="flex items-center gap-4 pt-4">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-muted overflow-hidden">
                      <img src={`https://picsum.photos/seed/user${i}/100/100`} alt="user" />
                    </div>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground">
                  <span className="font-bold text-foreground">500+</span> teams growing with MapLead
                </p>
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-4 bg-primary/20 rounded-3xl blur-3xl -z-10 animate-pulse"></div>
              <div className="bg-card border-2 rounded-2xl shadow-2xl overflow-hidden transform rotate-2 hover:rotate-0 transition-transform duration-500">
                 <img src="https://picsum.photos/seed/maplead-dash/1200/800" alt="Dashboard Preview" className="w-full h-auto" data-ai-hint="data dashboard" />
              </div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="px-6 py-20 bg-muted/30">
          <div className="max-w-6xl mx-auto">
            <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
              <h2 className="text-4xl font-headline font-bold">A complete prospecting engine</h2>
              <p className="text-lg text-muted-foreground">Everything you need to fill your pipeline without manual data entry.</p>
            </div>
            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: <Search className="w-6 h-6" />,
                  title: "Maps Search",
                  desc: "Hyper-targeted searches based on location, keyword, and industry from live Google Maps data."
                },
                {
                  icon: <Mail className="w-6 h-6" />,
                  title: "AI Extraction",
                  desc: "Automatically visit websites to find professional emails. AI separates recruiters from generic contacts."
                },
                {
                  icon: <Download className="w-6 h-6" />,
                  title: "One-Click Export",
                  desc: "Export your leads directly to CSV or Excel for your CRM or cold outreach tools."
                },
                {
                  icon: <ShieldCheck className="w-6 h-6" />,
                  title: "GDPR Compliant",
                  desc: "We respect data privacy and only extract publicly available professional information."
                },
                {
                  icon: <Filter className="w-6 h-6" />,
                  title: "Advanced Filters",
                  desc: "Narrow down leads by city, industry, relevance score, and specifically target HR or hiring managers."
                },
                {
                  icon: <Mail className="w-6 h-6" />,
                  title: "Recruiter Detection",
                  desc: "Our AI identifies 'hiring' and 'careers' intent, letting you find the right person faster."
                }
              ].map((f, i) => (
                <div key={i} className="p-8 bg-card border rounded-2xl hover:shadow-xl transition-all hover:-translate-y-1">
                  <div className="w-12 h-12 bg-primary/10 text-primary rounded-xl flex items-center justify-center mb-6">
                    {f.icon}
                  </div>
                  <h3 className="text-xl font-bold mb-3">{f.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t py-12 px-6 bg-white">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-primary-foreground">
              <Search className="w-4 h-4" />
            </div>
            <span className="font-headline font-bold text-lg tracking-tighter">MapLead Finder</span>
          </div>
          <p className="text-muted-foreground text-sm">© 2024 MapLead Finder. All rights reserved.</p>
          <div className="flex gap-6">
            <Link href="#" className="text-sm hover:text-primary">Terms</Link>
            <Link href="#" className="text-sm hover:text-primary">Privacy</Link>
            <Link href="#" className="text-sm hover:text-primary">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
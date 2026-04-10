import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Search, Github, Mail } from 'lucide-react';

export default function LoginPage() {
  return (
    <div className="min-h-screen grid lg:grid-cols-2">
      <div className="hidden lg:flex flex-col justify-between bg-primary p-12 text-primary-foreground relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://picsum.photos/seed/maplead-login/1920/1080')] opacity-10 bg-cover bg-center"></div>
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-12">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center text-primary">
              <Search className="w-6 h-6" />
            </div>
            <span className="font-headline font-bold text-2xl tracking-tighter">MapLead Finder</span>
          </div>
          <h2 className="text-5xl font-bold leading-tight mb-6">Start building your pipeline today.</h2>
          <p className="text-xl text-primary-foreground/80 max-w-md">Join over 500+ sales professionals using MapLead to automate their business prospect research.</p>
        </div>
        <div className="relative z-10 pt-12 border-t border-white/20">
          <div className="flex items-center gap-4">
             <div className="flex -space-x-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="w-8 h-8 rounded-full border-2 border-primary bg-muted overflow-hidden">
                  <img src={`https://picsum.photos/seed/user${i+10}/100/100`} alt="user" />
                </div>
              ))}
            </div>
            <p className="text-sm">"The best tool we've used for local business lead generation."</p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-sm space-y-8">
          <div className="space-y-2">
            <h1 className="text-3xl font-bold">Welcome back</h1>
            <p className="text-muted-foreground">Enter your credentials to access your dashboard</p>
          </div>
          <div className="space-y-4">
            <div className="grid gap-2">
              <Label htmlFor="email">Email address</Label>
              <Input id="email" type="email" placeholder="name@company.com" className="h-11" />
            </div>
            <div className="grid gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <Link href="#" className="text-sm text-primary hover:underline">Forgot password?</Link>
              </div>
              <Input id="password" type="password" className="h-11" />
            </div>
            <Button className="w-full h-11 text-lg rounded-full shadow-lg" asChild>
              <Link href="/dashboard">Sign In</Link>
            </Button>
          </div>
          
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t"></span>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or continue with</span>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <Button variant="outline" className="h-11 rounded-full border-2">
              <Mail className="mr-2 w-4 h-4" /> Google
            </Button>
            <Button variant="outline" className="h-11 rounded-full border-2">
              <Github className="mr-2 w-4 h-4" /> GitHub
            </Button>
          </div>
          
          <p className="text-center text-sm text-muted-foreground">
            Don&apos;t have an account?{' '}
            <Link href="#" className="text-primary font-bold hover:underline">Sign up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
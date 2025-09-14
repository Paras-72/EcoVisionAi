import { HowItWorks } from '@/components/how-it-works';
import { WasteClassifier } from '@/components/waste-classifier';
import { Button } from '@/components/ui/button';
import { Leaf, Info, Shield, Mail, Twitter, Facebook, Instagram, LayoutDashboard } from 'lucide-react';
import Image from 'next/image';
import LanguageSwitcher from '@/components/language-switcher';
import { Suspense } from 'react';

export default function Home() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <div className="relative flex flex-col min-h-screen items-center p-4 sm:p-6 md:p-8 bg-gradient-to-br from-background via-secondary to-background">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('/grid.svg')] bg-repeat opacity-5 dark:opacity-20"></div>

        <header className="z-10 w-full max-w-6xl flex justify-between items-center py-4 px-2">
          <div className="flex items-center gap-2">
            <Leaf className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold text-foreground tracking-tighter">
              EcoVision AI
            </h1>
          </div>
          <nav className="hidden md:flex items-center gap-2">
            <LanguageSwitcher />
            <Button variant="ghost" asChild>
              <a href="/dashboard">
                <LayoutDashboard className="w-4 h-4 mr-2" /> Dashboard
              </a>
            </Button>
            <Button variant="ghost" asChild>
              <a href="#">
                <Info className="w-4 h-4 mr-2" /> About
              </a>
            </Button>
            <Button variant="ghost" asChild>
              <a href="#">
                <Shield className="w-4 h-4 mr-2" /> Support
              </a>
            </Button>
            <Button variant="ghost" asChild>
              <a href="#">
                <Mail className="w-4 h-4 mr-2" /> Contact
              </a>
            </Button>
          </nav>
        </header>

        <main className="z-10 flex flex-col items-center w-full max-w-4xl flex-1">
          <section className="w-full text-center py-8 md:py-16">
            <h2 className="text-4xl md:text-6xl font-black text-foreground tracking-tighter">
              AI-Powered Waste Classification
            </h2>
            <p className="max-w-2xl mx-auto mt-4 text-lg md:text-xl text-muted-foreground">
              Snap a picture of waste, and let our AI tell you how to dispose of it responsibly. Promoting a cleaner planet, one snap at a time.
            </p>
            <div className="mt-6">
              <HowItWorks />
            </div>
          </section>

          <WasteClassifier />

          <section className="w-full mt-16 md:mt-24 grid md:grid-cols-2 gap-8 md:gap-12 items-center">
              <div className="space-y-4 text-center md:text-left">
                  <h3 className="text-3xl font-bold tracking-tighter">Recycle Smarter, Not Harder</h3>
                  <p className="text-muted-foreground text-lg">Our platform helps you easily identify recyclable materials, provides tips for proper disposal, and contributes to a more sustainable environment.</p>
              </div>
              <div className="w-full h-64 relative rounded-lg overflow-hidden shadow-xl">
                   <Image src="/recycling-event.jpg" alt="People participating in a recycling event" layout="fill" objectFit="cover" data-ai-hint="recycling event" />
              </div>
          </section>
          
          <section className="w-full my-16 md:my-24 grid md:grid-cols-2 gap-8 md:gap-12 items-center">
               <div className="w-full h-64 relative rounded-lg overflow-hidden shadow-xl order-last md:order-first">
                   <Image src="/phone-scanning-bottle.jpg" alt="A person holding a smartphone and scanning a plastic bottle" layout="fill" objectFit="cover" data-ai-hint="phone scanning" />
              </div>
              <div className="space-y-4 text-center md:text-left">
                  <h3 className="text-3xl font-bold tracking-tighter">Instant Analysis on the Go</h3>
                  <p className="text-muted-foreground text-lg">Use your phone's camera to get immediate feedback on waste items anywhere, anytime. Our AI is ready to assist you in making eco-friendly choices.</p>
              </div>
          </section>


        </main>

        <footer className="w-full max-w-6xl text-center py-8 text-muted-foreground text-sm z-10 mt-16 border-t border-border">
          <div className="flex justify-center gap-6 mb-4">
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors"><Twitter className="w-6 h-6" /></a>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors"><Facebook className="w-6 h-6" /></a>
            <a href="#" className="text-muted-foreground hover:text-primary transition-colors"><Instagram className="w-6 h-6" /></a>
          </div>
          <p>
            Created by{' '}
            <span className="font-medium text-primary">
              Paras Shendre
            </span>
            .
          </p>
        </footer>
      </div>
    </Suspense>
  );
}

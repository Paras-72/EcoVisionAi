
'use client';

import { HowItWorks } from '@/components/how-it-works';
import { WasteClassifier } from '@/components/waste-classifier';
import { Button } from '@/components/ui/button';
import { Leaf, Info, Shield, Mail, Twitter, Facebook, Instagram, LayoutDashboard, Menu, Settings } from 'lucide-react';
import Image from 'next/image';
import LanguageSwitcher from '@/components/language-switcher';
import { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { SettingsDialog } from '@/components/settings';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import Link from 'next/link';

function MobileNav() {
  const { t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button variant="outline" size="icon" className="md:hidden">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Open Menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left">
        <div className="flex flex-col gap-4 py-8">
            <Link href="/dashboard" className="flex items-center gap-3 text-lg font-medium" onClick={() => setIsOpen(false)}>
                <LayoutDashboard className="w-5 h-5" /> {t('nav.dashboard')}
            </Link>
            <Link href="#" className="flex items-center gap-3 text-lg font-medium" onClick={() => setIsOpen(false)}>
                <Info className="w-5 h-5" /> {t('nav.about')}
            </Link>
            <Link href="#" className="flex items-center gap-3 text-lg font-medium" onClick={() => setIsOpen(false)}>
                <Shield className="w-5 h-5" /> {t('nav.support')}
            </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}

export default function Home() {
  const { t } = useTranslation();

  return (
    <Suspense fallback={<div>Loading...</div>}>
      <div className="relative flex flex-col min-h-screen items-center p-4 sm:p-6 md:p-8 bg-background">
        <div className="absolute top-0 left-0 w-full h-full bg-[url('/grid.svg')] bg-repeat opacity-[0.03] dark:opacity-5"></div>
        <header className="z-10 w-full max-w-7xl flex justify-between items-center py-4 px-2 border-b">
          <div className="flex items-center gap-3">
            <Leaf className="w-8 h-8 text-primary" />
            <h1 className="text-2xl font-bold font-poppins text-foreground tracking-tighter">
              {t('app_title')}
            </h1>
          </div>
          
          <div className="flex items-center gap-2">
            <nav className="hidden md:flex items-center gap-1">
                <Button variant="ghost" asChild>
                <Link href="/dashboard">
                    <LayoutDashboard className="w-4 h-4 mr-2" /> {t('nav.dashboard')}
                </Link>
                </Button>
                <Button variant="ghost" asChild>
                <Link href="#">
                    <Info className="w-4 h-4 mr-2" /> {t('nav.about')}
                </Link>
                </Button>
                <Button variant="ghost" asChild>
                <Link href="#">
                    <Shield className="w-4 h-4 mr-2" /> {t('nav.support')}
                </Link>
                </Button>
            </nav>
            <SettingsDialog />
            <MobileNav />
          </div>
        </header>

        <main className="z-10 flex flex-col items-center w-full max-w-4xl flex-1 mt-8">
          <section className="w-full text-center py-12 md:py-20">
            <h2 className="text-4xl md:text-6xl font-extrabold font-poppins text-foreground tracking-tight leading-tight">
              {t('hero.title')}
            </h2>
            <p className="max-w-2xl mx-auto mt-4 text-lg text-muted-foreground/80">
              {t('hero.subtitle')}
            </p>
            <div className="mt-8">
              <HowItWorks />
            </div>
          </section>

          <WasteClassifier />

          <section className="w-full mt-24 md:mt-32 grid md:grid-cols-2 gap-12 md:gap-16 items-center">
              <div className="space-y-4 text-center md:text-left">
                  <h3 className="text-3xl font-bold font-poppins tracking-tight">{t('features.feature1.title')}</h3>
                  <p className="text-muted-foreground/80 text-lg">{t('features.feature1.description')}</p>
              </div>
              <div className="w-full h-80 relative rounded-2xl overflow-hidden shadow-2xl shadow-primary/10 border-4 border-white dark:border-gray-800">
                   <Image src="https://picsum.photos/seed/recycling-event/600/400" alt="People participating in a recycling event" fill={true} objectFit="cover" data-ai-hint="recycling event" />
              </div>
          </section>
          
          <section className="w-full my-24 md:my-32 grid md:grid-cols-2 gap-12 md:gap-16 items-center">
               <div className="w-full h-80 relative rounded-2xl overflow-hidden shadow-2xl shadow-primary/10 border-4 border-white dark:border-gray-800 order-last md:order-first">
                   <Image src="https://picsum.photos/seed/phone-scan/600/400" alt="A person holding a smartphone and scanning a plastic bottle" fill={true} objectFit="cover" data-ai-hint="phone scanning bottle" />
              </div>
              <div className="space-y-4 text-center md:text-left">
                  <h3 className="text-3xl font-bold font-poppins tracking-tight">{t('features.feature2.title')}</h3>
                  <p className="text-muted-foreground/80 text-lg">{t('features.feature2.description')}</p>
              </div>
          </section>
        </main>

        <footer className="w-full max-w-7xl text-center py-8 text-muted-foreground/60 text-sm z-10 mt-16 border-t">
          <div className="flex justify-center gap-6 mb-4">
            <a href="#" className="text-muted-foreground/60 hover:text-primary transition-colors"><Twitter className="w-5 h-5" /></a>
            <a href="#" className="text-muted-foreground/60 hover:text-primary transition-colors"><Facebook className="w-5 h-5" /></a>
            <a href="#" className="text-muted-foreground/60 hover:text-primary transition-colors"><Instagram className="w-5 h-5" /></a>
          </div>
          <p>
            {t('footer.created_by')}{' '}
            <span className="font-medium text-foreground">
              Paras Shendre
            </span>
            .
          </p>
        </footer>
      </div>
    </Suspense>
  );
}

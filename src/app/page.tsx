import { HowItWorks } from '@/components/how-it-works';
import { WasteClassifier } from '@/components/waste-classifier';
import { Leaf } from 'lucide-react';

export default function Home() {
  return (
    <div className="relative flex flex-col min-h-screen items-center p-4 sm:p-6 md:p-8 bg-gradient-to-br from-background via-secondary to-background">
      <div className="absolute top-0 left-0 w-full h-full bg-[url('/grid.svg')] bg-repeat opacity-5 dark:opacity-20"></div>
      <main className="z-10 flex flex-col items-center w-full max-w-4xl flex-1">
        <header className="w-full text-center py-8 md:py-16">
          <div className="inline-block p-4 mb-4 bg-primary/20 rounded-full">
            <Leaf className="w-12 h-12 text-primary" />
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-foreground tracking-tighter">
            EcoVision AI
          </h1>
          <p className="max-w-2xl mx-auto mt-4 text-lg md:text-xl text-muted-foreground">
            Snap a picture of waste, and let our AI tell you how to dispose of it responsibly. Promoting a cleaner planet, one snap at a time.
          </p>
          <div className="mt-6">
            <HowItWorks />
          </div>
        </header>

        <WasteClassifier />
      </main>

      <footer className="w-full text-center py-6 text-muted-foreground text-sm z-10">
        <p>
          Created by{' '}
          <a
            href="https://firebase.google.com/studio"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-primary hover:underline"
          >
            Firebase Studio
          </a>
          .
        </p>
      </footer>
    </div>
  );
}

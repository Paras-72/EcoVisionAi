
"use client";

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Info, Upload, Sparkles, Recycle } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function HowItWorks() {
  const { t } = useTranslation();
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="gap-2 bg-background/50">
          <Info className="w-4 h-4" />
          {t('how_it_works.button_text')}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md bg-card/80 backdrop-blur-lg">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">{t('how_it_works.title')}</DialogTitle>
          <DialogDescription>
            {t('how_it_works.description')}
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 py-4">
          <div className="flex items-start gap-4">
            <div className="flex items-center justify-center flex-shrink-0 w-12 h-12 rounded-lg bg-primary/20 text-primary">
              <Upload className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold">{t('how_it_works.step1.title')}</h3>
              <p className="text-sm text-muted-foreground">
                {t('how_it_works.step1.description')}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex items-center justify-center flex-shrink-0 w-12 h-12 rounded-lg bg-primary/20 text-primary">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold">{t('how_it_works.step2.title')}</h3>
              <p className="text-sm text-muted-foreground">
                {t('how_it_works.step2.description')}
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="flex items-center justify-center flex-shrink-0 w-12 h-12 rounded-lg bg-primary/20 text-primary">
              <Recycle className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-semibold">{t('how_it_works.step3.title')}</h3>
              <p className="text-sm text-muted-foreground">
                {t('how_it_works.step3.description')}
              </p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

    
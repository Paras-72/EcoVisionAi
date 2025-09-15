
'use client';

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Button } from './ui/button';
import { Settings, Trash, Languages, Moon, Sun } from 'lucide-react';
import LanguageSwitcher from './language-switcher';
import { useTranslation } from 'react-i18next';
import { useTheme } from 'next-themes';
import { Label } from './ui/label';
import { Switch } from './ui/switch';
import { Separator } from './ui/separator';

export function SettingsDialog() {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();

  const clearHistory = () => {
    if(window.confirm(t('settings.clear_history.confirm'))) {
        localStorage.removeItem('userData');
        window.location.reload();
    }
  };

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon">
          <Settings className="w-5 h-5" />
          <span className="sr-only">{t('nav.settings')}</span>
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>{t('settings.title')}</SheetTitle>
          <SheetDescription>{t('settings.description')}</SheetDescription>
        </SheetHeader>
        <div className="py-8 space-y-6">
          <div className="space-y-4">
            <h3 className="font-medium">{t('settings.language.title')}</h3>
             <LanguageSwitcher className="w-full justify-start" />
          </div>

          <Separator />
          
          <div className="space-y-4">
            <h3 className="font-medium">{t('settings.appearance.title')}</h3>
            <div className="flex items-center justify-between p-3 rounded-lg border bg-secondary/30">
                <Label htmlFor="dark-mode" className="flex items-center gap-3">
                    <Moon className="w-5 h-5" />
                    <span className="font-normal">{t('settings.appearance.dark_mode')}</span>
                </Label>
                <Switch 
                    id="dark-mode"
                    checked={theme === 'dark'}
                    onCheckedChange={(checked) => setTheme(checked ? 'dark' : 'light')}
                />
            </div>
          </div>
          
          <Separator />

          <div className="space-y-4">
            <h3 className="font-medium">{t('settings.data.title')}</h3>
            <Button variant="destructive" className="w-full justify-start" onClick={clearHistory}>
              <Trash className="mr-2" /> {t('settings.clear_history.button')}
            </Button>
             <p className="text-xs text-muted-foreground px-1">{t('settings.clear_history.description')}</p>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

    
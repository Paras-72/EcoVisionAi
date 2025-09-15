
"use client";

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Lightbulb, Loader2 } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getRecyclingTipsAction } from '@/app/actions';
import { Skeleton } from './ui/skeleton';

export function EcoTips({ category }: { category: string }) {
  const { t } = useTranslation();
  const [tips, setTips] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (category) {
      setIsLoading(true);
      getRecyclingTipsAction(category)
        .then((result) => {
          if (result.success) {
            setTips(result.data.tips);
          } else {
            console.error(result.error);
            setTips([t('eco_tips.error_message')]);
          }
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [category, t]);

  const translatedCategory = t(`categories.${category.toLowerCase()}`, category);

  return (
    <Card className="w-full bg-card/80 backdrop-blur-sm border-primary/20 shadow-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-lg">
          <Lightbulb className="w-6 h-6 text-primary" />
          <span>{t('eco_tips.title', { category: translatedCategory })}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        ) : (
          <ul className="space-y-3 list-disc list-inside text-card-foreground/90">
            {tips.map((tip, index) => (
              <li key={index}>{tip}</li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}

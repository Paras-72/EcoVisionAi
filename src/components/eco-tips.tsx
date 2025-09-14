
"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Lightbulb } from 'lucide-react';
import { useTranslation } from 'react-i18next';

const tipKeys: Record<string, string[]> = {
  Plastic: ['tip1', 'tip2', 'tip3'],
  Organic: ['tip1', 'tip2', 'tip3'],
  Paper: ['tip1', 'tip2', 'tip3'],
  'E-waste': ['tip1', 'tip2', 'tip3'],
  Metal: ['tip1', 'tip2', 'tip3'],
  Recyclable: ['tip1', 'tip2', 'tip3'],
  default: ['tip1', 'tip2', 'tip3'],
};

const getTipsForCategory = (category: string): string[] => {
  const normalizedCategory = Object.keys(tipKeys).find((key) =>
    category.toLowerCase().includes(key.toLowerCase())
  );
  return tipKeys[normalizedCategory || 'default'];
};

export function EcoTips({ category }: { category: string }) {
  const { t } = useTranslation();
  const keyCategory =
    Object.keys(tipKeys).find((key) =>
      category.toLowerCase().includes(key.toLowerCase())
    ) || 'default';
  
  const relevantTipKeys = getTipsForCategory(category);
  const relevantTips = relevantTipKeys.map(tipKey => t(`tips.${keyCategory.toLowerCase()}.${tipKey}`));
  const translatedCategory = t(`categories.${keyCategory.toLowerCase()}`, keyCategory);

  return (
    <Card className="w-full bg-card/80 backdrop-blur-sm border-primary/20 shadow-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-lg">
          <Lightbulb className="w-6 h-6 text-primary" />
          <span>{t('eco_tips.title', { category: translatedCategory })}</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3 list-disc list-inside text-card-foreground/90">
          {relevantTips.map((tip, index) => (
            <li key={index}>{tip}</li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}

    
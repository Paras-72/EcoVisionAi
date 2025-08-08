"use client";

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Lightbulb } from 'lucide-react';

const tips: Record<string, string[]> = {
  Plastic: [
    'Rinse plastic containers before recycling to remove food residue.',
    "Check for the recycling symbol (a number inside a triangle) to see if it's recyclable in your area.",
    'Reuse plastic bags or opt for reusable shopping bags.',
  ],
  Organic: [
    'Start a compost bin for fruit and vegetable scraps, coffee grounds, and eggshells.',
    'Use organic waste as a natural fertilizer for your garden.',
    'Avoid putting meat, dairy, or oily foods in your home compost.',
  ],
  Paper: [
    'Recycle all clean and dry paper and cardboard.',
    'Flatten cardboard boxes to save space in your recycling bin.',
    'Opt for digital bills and statements to reduce paper waste.',
  ],
  'E-waste': [
    'Never throw electronics in the regular trash; they contain hazardous materials.',
    'Look for local e-waste collection events or drop-off locations.',
    'Consider donating or selling old electronics that are still in working condition.',
  ],
  Metal: [
    'Rinse food and drink cans before recycling.',
    'Recycle aluminum foil and trays, but make sure they are clean.',
    'Separate different types of metals if required by your local recycling program.',
  ],
  Recyclable: [
    'Ensure items are clean and dry before placing them in the recycling bin.',
    'Do not bag your recyclables unless your local program requires it.',
    'When in doubt, throw it out to avoid contaminating the recycling stream.',
  ],
  default: [
    'Familiarize yourself with your local recycling guidelines.',
    'Try to reduce consumption to minimize waste in the first place.',
    'Support companies that use recycled materials and sustainable packaging.',
  ],
};

const getTipsForCategory = (category: string): string[] => {
  const normalizedCategory = Object.keys(tips).find((key) =>
    category.toLowerCase().includes(key.toLowerCase())
  );
  return tips[normalizedCategory || 'default'];
};

export function EcoTips({ category }: { category: string }) {
  const relevantTips = getTipsForCategory(category);
  const keyCategory =
    Object.keys(tips).find((key) =>
      category.toLowerCase().includes(key.toLowerCase())
    ) || 'Waste';

  return (
    <Card className="w-full bg-card/80 backdrop-blur-sm border-primary/20 shadow-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-3 text-lg">
          <Lightbulb className="w-6 h-6 text-primary" />
          <span>Eco-Friendly Tips for {keyCategory}</span>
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

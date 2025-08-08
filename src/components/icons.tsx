import type { LucideProps } from 'lucide-react';
import { Recycle, Leaf, Newspaper, Cpu, Wrench, Trash2 } from 'lucide-react';
import type { FC } from 'react';

export const WasteIcons: Record<string, FC<LucideProps>> = {
  Plastic: Recycle,
  Organic: Leaf,
  Paper: Newspaper,
  'E-waste': Cpu,
  Metal: Wrench,
  Recyclable: Recycle,
  default: Trash2,
};

export const getWasteIcon = (category: string) => {
  const normalizedCategory = Object.keys(WasteIcons).find(key =>
    category.toLowerCase().includes(key.toLowerCase())
  );
  return WasteIcons[normalizedCategory || 'default'];
};

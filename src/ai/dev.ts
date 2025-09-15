import { config } from 'dotenv';
config();

import '@/ai/flows/suggest-waste-categories.ts';
import '@/ai/flows/classify-waste.ts';
import '@/ai/flows/generate-recycling-tips.ts';

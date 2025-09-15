"use server";

import { classifyWaste, type ClassifyWasteOutput } from '@/ai/flows/classify-waste';
import { generateRecyclingTips, type GenerateRecyclingTipsOutput } from '@/ai/flows/generate-recycling-tips';

export async function classifyImageAction(
  photoDataUri: string
): Promise<{ success: true; data: ClassifyWasteOutput } | { success: false; error: string }> {
  if (!photoDataUri) {
    return { success: false, error: 'No image data provided.' };
  }

  try {
    const result = await classifyWaste({ photoDataUri });
    return { success: true, data: result };
  } catch (e) {
    console.error(e);
    // Provide a more user-friendly error message
    const errorMessage = e instanceof Error ? e.message : 'An unexpected error occurred.';
    return { success: false, error: `Failed to classify image: ${errorMessage}` };
  }
}

export async function getRecyclingTipsAction(
  category: string
): Promise<{ success: true; data: GenerateRecyclingTipsOutput } | { success: false; error: string }> {
  if (!category) {
    return { success: false, error: 'No category provided.' };
  }

  try {
    const result = await generateRecyclingTips({ category });
    return { success: true, data: result };
  } catch (e) {
    console.error(e);
    const errorMessage = e instanceof Error ? e.message : 'An unexpected error occurred.';
    return { success: false, error: `Failed to generate tips: ${errorMessage}` };
  }
}

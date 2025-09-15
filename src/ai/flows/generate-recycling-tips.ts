
'use server';

/**
 * @fileOverview Generates detailed recycling tips for a given waste category.
 *
 * - generateRecyclingTips - A function that provides tips for a waste category.
 * - GenerateRecyclingTipsInput - The input type for the generateRecyclingTips function.
 * - GenerateRecyclingTipsOutput - The return type for the generateRecyclingTips function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GenerateRecyclingTipsInputSchema = z.object({
  category: z.string().describe('The waste category to generate tips for.'),
});
export type GenerateRecyclingTipsInput = z.infer<typeof GenerateRecyclingTipsInputSchema>;

const GenerateRecyclingTipsOutputSchema = z.object({
  tips: z
    .array(z.string())
    .describe('A list of detailed recycling tips and tricks for the given waste category.'),
});
export type GenerateRecyclingTipsOutput = z.infer<typeof GenerateRecyclingTipsOutputSchema>;

export async function generateRecyclingTips(
  input: GenerateRecyclingTipsInput
): Promise<GenerateRecyclingTipsOutput> {
  return generateRecyclingTipsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateRecyclingTipsPrompt',
  input: { schema: GenerateRecyclingTipsInputSchema },
  output: { schema: GenerateRecyclingTipsOutputSchema },
  prompt: `You are an expert in waste management and recycling.
Given the waste category of '{{{category}}}', provide a list of 3 to 4 simple, easy-to-understand tips for managing and recycling this type of waste.
Use clear and simple language. Avoid jargon. Focus on practical advice that a person can easily follow.
`,
});

const generateRecyclingTipsFlow = ai.defineFlow(
  {
    name: 'generateRecyclingTipsFlow',
    inputSchema: GenerateRecyclingTipsInputSchema,
    outputSchema: GenerateRecyclingTipsOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);

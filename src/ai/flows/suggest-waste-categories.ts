// This file is machine-generated - edit at your own risk.

'use server';

/**
 * @fileOverview An AI agent that analyzes uploaded images and suggests new waste categories.
 *
 * - suggestWasteCategories - A function that handles the suggestion of new waste categories.
 * - SuggestWasteCategoriesInput - The input type for the suggestWasteCategories function.
 * - SuggestWasteCategoriesOutput - The return type for the suggestWasteCategories function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestWasteCategoriesInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of waste, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  existingCategories: z
    .array(z.string())
    .describe('The list of existing waste categories.'),
});
export type SuggestWasteCategoriesInput = z.infer<typeof SuggestWasteCategoriesInputSchema>;

const SuggestWasteCategoriesOutputSchema = z.object({
  suggestedCategories: z
    .array(z.string())
    .describe("A list of suggested new waste categories based on the image, if any."),
});
export type SuggestWasteCategoriesOutput = z.infer<typeof SuggestWasteCategoriesOutputSchema>;

export async function suggestWasteCategories(
  input: SuggestWasteCategoriesInput
): Promise<SuggestWasteCategoriesOutput> {
  return suggestWasteCategoriesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestWasteCategoriesPrompt',
  input: {schema: SuggestWasteCategoriesInputSchema},
  output: {schema: SuggestWasteCategoriesOutputSchema},
  prompt: `You are an AI expert in waste management. Given an image of waste and a list of existing waste categories, your task is to analyze the image and suggest new waste categories if necessary.

Here's the image of the waste: {{media url=photoDataUri}}

Here are the existing waste categories: {{existingCategories}}

Based on the image, if the waste does not fall into any of the existing categories, suggest new waste categories that would be appropriate. Only suggest new categories if the waste type in the image warrants it, and otherwise return an empty array.

If you suggest new categories, provide a concise name for each category.
`,
});

const suggestWasteCategoriesFlow = ai.defineFlow(
  {
    name: 'suggestWasteCategoriesFlow',
    inputSchema: SuggestWasteCategoriesInputSchema,
    outputSchema: SuggestWasteCategoriesOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

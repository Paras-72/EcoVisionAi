// This file uses server-side code.
'use server';

/**
 * @fileOverview Classifies waste type from an image.
 *
 * - classifyWaste - A function that classifies waste from an image.
 * - ClassifyWasteInput - The input type for the classifyWaste function.
 * - ClassifyWasteOutput - The return type for the classifyWaste function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ClassifyWasteInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of waste, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type ClassifyWasteInput = z.infer<typeof ClassifyWasteInputSchema>;

const ClassifyWasteOutputSchema = z.object({
  category: z.string().describe('The predicted waste category.'),
  confidence: z.number().describe('The confidence level of the prediction.'),
  additionalCategories: z.array(z.string()).optional().describe('Additional waste categories that might apply.'),
});
export type ClassifyWasteOutput = z.infer<typeof ClassifyWasteOutputSchema>;

export async function classifyWaste(input: ClassifyWasteInput): Promise<ClassifyWasteOutput> {
  return classifyWasteFlow(input);
}

const addWasteCategories = ai.defineTool({
  name: 'addWasteCategories',
  description: 'Suggests other possible waste categories applicable to the waste in the image.',
  inputSchema: z.object({
    category: z.string().describe('Primary predicted waste category'),
    photoDataUri: z.string().describe("A photo of waste, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
  }),
  outputSchema: z.array(z.string()).describe('A list of other possible waste categories'),
}, async (input) => {
  // Placeholder implementation for suggesting waste categories.
  // In a real application, this would involve a more sophisticated AI model or rule-based system.
  return ['Recyclable', 'Non-recyclable'];
});

const classifyWastePrompt = ai.definePrompt({
  name: 'classifyWastePrompt',
  input: {schema: ClassifyWasteInputSchema},
  output: {schema: ClassifyWasteOutputSchema},
  tools: [addWasteCategories],
  prompt: `You are an AI waste classification expert. Analyze the image of waste and determine its category.

  Photo: {{media url=photoDataUri}}

  Respond with the most likely waste category, a confidence level (0-1), and use the addWasteCategories tool to suggest up to 2 other waste categories if relevant.
  Do not add extra details, only list waste categories.`, config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const classifyWasteFlow = ai.defineFlow(
  {
    name: 'classifyWasteFlow',
    inputSchema: ClassifyWasteInputSchema,
    outputSchema: ClassifyWasteOutputSchema,
  },
  async input => {
    const {output} = await classifyWastePrompt(input);
    if (output?.additionalCategories) {
      output.additionalCategories = await addWasteCategories({
        category: output.category,
        photoDataUri: input.photoDataUri
      });
    }
    return output!;
  }
);


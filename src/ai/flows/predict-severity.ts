'use server';
/**
 * @fileOverview Predicts the severity of a flood report using GenAI.
 *
 * - predictSeverity - A function that predicts the severity of a flood report.
 * - PredictSeverityInput - The input type for the predictSeverity function.
 * - PredictSeverityOutput - The return type for the predictSeverity function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const PredictSeverityInputSchema = z.object({
  report: z.string().describe('The flood report text to analyze.'),
});
export type PredictSeverityInput = z.infer<typeof PredictSeverityInputSchema>;

const PredictSeverityOutputSchema = z.object({
  severity: z.enum(['Low', 'Medium', 'High', 'Critical']).describe('The predicted severity of the flood report.'),
});
export type PredictSeverityOutput = z.infer<typeof PredictSeverityOutputSchema>;

export async function predictSeverity(input: PredictSeverityInput): Promise<PredictSeverityOutput> {
  return predictSeverityFlow(input);
}

const prompt = ai.definePrompt({
  name: 'predictSeverityPrompt',
  input: {schema: PredictSeverityInputSchema},
  output: {schema: PredictSeverityOutputSchema},
  prompt: `Analyze the following flood report and classify its severity as one of 'Low', 'Medium', 'High', or 'Critical'.

Consider the following keywords and context:
- 'Low': Minor waterlogging, slow traffic, no immediate danger.
- 'Medium': Water entering compounds, roads partially blocked, significant traffic disruption.
- 'High': Water entering homes, vehicles submerged, people stranded, power outages.
- 'Critical': Imminent danger to life, rapid water rise, buildings collapsing, requires immediate evacuation.

Report:
"{{{report}}}"

Based on this, determine the most appropriate severity level.`,
});

const predictSeverityFlow = ai.defineFlow(
  {
    name: 'predictSeverityFlow',
    inputSchema: PredictSeverityInputSchema,
    outputSchema: PredictSeverityOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

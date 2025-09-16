// SummarizeFloodReports
'use server';
/**
 * @fileOverview Summarizes flood reports using GenAI.
 *
 * - summarizeFloodReport - A function that summarizes a flood report.
 * - SummarizeFloodReportInput - The input type for the summarizeFloodReport function.
 * - SummarizeFloodReportOutput - The return type for the summarizeFloodReport function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SummarizeFloodReportInputSchema = z.object({
  report: z.string().describe('The flood report to summarize.'),
});
export type SummarizeFloodReportInput = z.infer<typeof SummarizeFloodReportInputSchema>;

const SummarizeFloodReportOutputSchema = z.object({
  summary: z.string().describe('A short summary of the flood report.'),
});
export type SummarizeFloodReportOutput = z.infer<typeof SummarizeFloodReportOutputSchema>;

export async function summarizeFloodReport(input: SummarizeFloodReportInput): Promise<SummarizeFloodReportOutput> {
  return summarizeFloodReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'summarizeFloodReportPrompt',
  input: {schema: SummarizeFloodReportInputSchema},
  output: {schema: SummarizeFloodReportOutputSchema},
  prompt: `Summarize the following flood report in a concise manner:\n\n{{{report}}}`,
});

const summarizeFloodReportFlow = ai.defineFlow(
  {
    name: 'summarizeFloodReportFlow',
    inputSchema: SummarizeFloodReportInputSchema,
    outputSchema: SummarizeFloodReportOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);

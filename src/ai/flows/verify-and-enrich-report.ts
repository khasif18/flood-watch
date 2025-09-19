'use server';
/**
 * @fileOverview Verifies and enriches a flood report using GenAI, including image analysis.
 *
 * - verifyAndEnrichReport - A function that verifies a flood report.
 * - VerifyAndEnrichReportInput - The input type for the function.
 * - VerifyAndEnrichReportOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { findNearbyAlerts } from '@/app/actions';
import { getStorage, ref, uploadString, getDownloadURL } from "firebase/storage";
import { app, db } from '@/lib/firebase';
import { doc, updateDoc } from 'firebase/firestore';

const storage = getStorage(app);

const VerifyAndEnrichReportInputSchema = z.object({
  docId: z.string().describe('The ID of the Firestore document for the report.'),
  description: z.string().describe('The user-submitted text description of the flood.'),
  photoDataUri: z.string().optional().describe("A photo of the flood, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."),
  lat: z.number().describe('The latitude of the report.'),
  lng: z.number().describe('The longitude of the report.'),
});
export type VerifyAndEnrichReportInput = z.infer<typeof VerifyAndEnrichReportInputSchema>;

const VerifyAndEnrichReportOutputSchema = z.object({
  severity: z.enum(['Low', 'Medium', 'High', 'Critical']).describe('The predicted severity of the flood report.'),
  verified: z.boolean().describe('Whether the report is considered verified.'),
  reason: z.string().describe('The reasoning behind the verification decision and severity assessment.'),
  photoUrl: z.string().optional().describe('The public URL of the stored photo.'),
});
export type VerifyAndEnrichReportOutput = z.infer<typeof VerifyAndEnrichReportOutputSchema>;

// Tool to find nearby reports
const findNearbyReportsTool = ai.defineTool(
    {
      name: 'findNearbyReports',
      description: 'Finds recent flood reports within a 1km radius of a given location.',
      inputSchema: z.object({
        lat: z.number(),
        lng: z.number(),
      }),
      outputSchema: z.array(z.object({
        location: z.string(),
        severity: z.string(),
        report: z.string(),
      })),
    },
    async ({ lat, lng }) => {
      console.log(`AI is searching for nearby reports at lat: ${lat}, lng: ${lng}`);
      const alerts = await findNearbyAlerts(lat, lng, 1000); // 1km radius
      return alerts.map(a => ({ location: a.location, severity: a.severity, report: a.report }));
    }
);

export async function verifyAndEnrichReport(input: VerifyAndEnrichReportInput): Promise<VerifyAndEnrichReportOutput> {
    return verifyAndEnrichReportFlow(input);
}

const prompt = ai.definePrompt({
  name: 'verifyAndEnrichReportPrompt',
  input: {schema: z.object({
    description: z.string(),
    photoDataUri: z.string().optional(),
    nearbyReports: z.array(z.any())
  })},
  output: {schema: z.object({
    severity: z.enum(['Low', 'Medium', 'High', 'Critical']),
    verified: z.boolean(),
    reason: z.string(),
  })},
  tools: [findNearbyReportsTool],
  prompt: `You are a flood crisis assessment AI. Your task is to analyze a new flood report to determine its severity and verify its authenticity.

You must use all available information to make a robust assessment.

**Severity Classification:**
- 'Low': Minor waterlogging, slow traffic, no immediate danger.
- 'Medium': Water entering compounds, roads partially blocked, significant traffic disruption.
- 'High': Water entering homes, vehicles submerged, people stranded.
- 'Critical': Imminent danger to life, rapid water rise, buildings collapsing, requires immediate evacuation.

**Verification Logic:**
- A report with a photo showing clear evidence of flooding is considered **verified**.
- A report with no photo but with multiple other **nearby reports** is also considered **verified**.
- A report with no photo and no nearby reports is **unverified**.
- If a photo is provided but it does not show any signs of flooding, the report is **unverified** and likely a false alarm.

**Input Data:**
1.  **User's Description:** "{{{description}}}"
{{#if photoDataUri}}
2.  **Photo Content:**
    {{media url=photoDataUri}}
{{else}}
2.  **Photo Provided:** No
{{/if}}
3.  **Nearby Reports:**
    {{#if nearbyReports}}
        {{#each nearbyReports}}
        - Location: {{this.location}}, Severity: {{this.severity}}, Report: "{{this.report}}"
        {{/each}}
    {{else}}
        No other reports in this area recently.
    {{/if}}

**Your Task:**
Based on all the evidence, determine the severity and verification status. Provide a concise reason for your decision, mentioning the evidence you used (e.g., "Verified based on photo evidence showing water at knee-level," or "Unverified due to lack of photo and no other reports in the area.").`,
});


const verifyAndEnrichReportFlow = ai.defineFlow(
  {
    name: 'verifyAndEnrichReportFlow',
    inputSchema: VerifyAndEnrichReportInputSchema,
    outputSchema: VerifyAndEnrichReportOutputSchema,
  },
  async (input) => {
    
    // 1. Upload photo to Firebase Storage if it exists
    let photoUrl: string | undefined = undefined;
    if (input.photoDataUri) {
        const storageRef = ref(storage, `flood-reports/${new Date().toISOString()}-${Math.random().toString(36).substring(2)}.jpg`);
        try {
            const snapshot = await uploadString(storageRef, input.photoDataUri, 'data_url');
            photoUrl = await getDownloadURL(snapshot.ref);
        } catch (e) {
            console.error("Failed to upload image:", e);
            // Continue without photo if upload fails
        }
    }

    // 2. Find nearby reports
    const nearbyReports = await findNearbyAlerts(input.lat, input.lng, 1000);

    // 3. Call the AI prompt with all the context
    const { output } = await prompt({
        description: input.description,
        photoDataUri: input.photoDataUri,
        nearbyReports,
    });
    
    if (!output) {
      throw new Error("The AI failed to provide an analysis.");
    }
    
    // 4. Update the Firestore document with the AI analysis
    const docRef = doc(db, 'flood-alerts', input.docId);
    await updateDoc(docRef, {
        severity: output.severity,
        verified: output.verified,
        verificationReason: output.reason,
        photoUrl: photoUrl || null, // Ensure we write null instead of undefined
        status: 'analyzed'
    });

    return {
      ...output,
      photoUrl,
    };
  }
);

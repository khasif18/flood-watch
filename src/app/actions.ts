'use server';

import { summarizeFloodReport } from '@/ai/flows/summarize-flood-reports';
import { verifyAndEnrichReport } from '@/ai/flows/verify-and-enrich-report';
import { generateAudioSummary } from '@/ai/flows/generate-audio-summary';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import type { FloodAlert } from '@/lib/types';
import haversine from 'haversine-distance';
import { floodAlerts as mockAlerts } from '@/lib/data';

const summarySchema = z.object({
  report: z.string().min(1, { message: 'Report cannot be empty.' }),
});

export async function getSummary(prevState: any, formData: FormData) {
  const validatedFields = summarySchema.safeParse({
    report: formData.get('report'),
  });

  if (!validatedFields.success) {
    return {
      message: 'Invalid report data.',
      summary: null,
    };
  }

  try {
    const { summary } = await summarizeFloodReport({ report: validatedFields.data.report });
    return { summary, message: null };
  } catch (error) {
    console.error('AI Summary Error:', error);
    return {
      message: 'Failed to generate summary. Please try again.',
      summary: null,
    };
  }
}

const reportSchema = z.object({
    name: z.string().min(1, 'Name is required.'),
    location: z.string().min(1, 'Location is required.'),
    notes: z.string().optional(),
    lat: z.coerce.number().optional(),
    lng: z.coerce.number().optional(),
    photo: z.string().optional(),
});


export async function submitReport(prevState: any, formData: FormData): Promise<{ message: string | null; success: boolean, errors: any }> {
    const validatedFields = reportSchema.safeParse({
        name: formData.get('name'),
        location: formData.get('location'),
        notes: formData.get('notes'),
        lat: formData.get('lat'),
        lng: formData.get('lng'),
        photo: formData.get('photo'),
    });

    if (!validatedFields.success) {
        return {
            message: 'Invalid data. Please check your inputs.',
            errors: validatedFields.error.flatten().fieldErrors,
            success: false,
        };
    }

    try {
        const { name, location, notes, lat, lng, photo } = validatedFields.data;

        await verifyAndEnrichReport({
            description: notes || 'No details provided.',
            photoDataUri: photo,
            lat: lat || 17.6868,
            lng: lng || 83.2185
        });

        // NOTE: addDoc call is commented out to prevent Firestore errors
        /*
        await addDoc(collection(db, 'flood-alerts'), {
            name,
            location,
            severity,
            verified,
            verificationReason: reason,
            report: notes,
            photoUrl: photoUrl || null,
            time: serverTimestamp(),
            coordinates: {
                lat: lat || 17.6868, // Default to vizag if not provided
                lng: lng || 83.2185,
            }
        });
        */

        console.log("Mock report submission successful.");
        revalidatePath('/dashboard');

        return {
            message: 'Report submitted successfully! (Mocked)',
            success: true,
            errors: null,
        }

    } catch (error) {
        console.error("Error adding document: ", error);
        return {
            message: 'Failed to submit report. Please try again.',
            success: false,
            errors: null,
        };
    }
}


export async function findNearbyAlerts(lat: number, lng: number, radiusInMeters: number): Promise<FloodAlert[]> {
    // Using mock data as a fallback
    const nearbyAlerts: FloodAlert[] = [];

    mockAlerts.forEach(alert => {
        const distance = haversine({ latitude: lat, longitude: lng }, { latitude: alert.coordinates.lat, longitude: alert.coordinates.lng });
        if (distance <= radiusInMeters) {
            nearbyAlerts.push({
                ...alert,
                time: new Date(alert.time).toISOString(),
            });
        }
    });

    return nearbyAlerts;
}

const audioSummarySchema = z.object({
  location: z.string(),
  severity: z.string(),
  verificationReason: z.string(),
  report: z.string(),
});

export async function getAudioSummary(input: {
  location: string,
  severity: string,
  verificationReason: string,
  report: string
}): Promise<{ audioDataUri: string | null; message: string | null; }> {
  const validatedFields = audioSummarySchema.safeParse(input);

  if (!validatedFields.success) {
    return { audioDataUri: null, message: 'Invalid data for audio summary.' };
  }

  try {
    const { audioDataUri } = await generateAudioSummary(validatedFields.data);
    return { audioDataUri, message: null };
  } catch (error) {
    console.error('AI Audio Summary Error:', error);
    return { audioDataUri: null, message: 'Failed to generate audio summary.' };
  }
}

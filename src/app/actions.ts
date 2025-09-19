'use server';

import { summarizeFloodReport } from '@/ai/flows/summarize-flood-reports';
import { verifyAndEnrichReport } from '@/ai/flows/verify-and-enrich-report';
import { generateAudioSummary } from '@/ai/flows/generate-audio-summary';
import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import type { FloodAlert } from '@/lib/types';
import haversine from 'haversine-distance';
import { floodAlerts as mockAlerts } from '@/lib/data';
import { db } from '@/lib/firebase';
import { addDoc, collection, serverTimestamp, getDocs, query, where } from 'firebase/firestore';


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
    isOffline: z.string().transform(v => v === 'true').optional(),
});


export async function submitReport(prevState: any, formData: FormData): Promise<{ message: string | null; success: boolean, errors: any }> {
    const validatedFields = reportSchema.safeParse({
        name: formData.get('name'),
        location: formData.get('location'),
        notes: formData.get('notes'),
        lat: formData.get('lat'),
        lng: formData.get('lng'),
        photo: formData.get('photo'),
        isOffline: formData.get('isOffline'),
    });

    if (!validatedFields.success) {
        return {
            message: 'Invalid data. Please check your inputs.',
            errors: validatedFields.error.flatten().fieldErrors,
            success: false,
        };
    }

    const { name, location, notes, lat, lng, photo, isOffline } = validatedFields.data;

    // Handle offline submission
    if (isOffline) {
        // In a real app, this is where you would save the report to IndexedDB.
        // For this demo, we'll just simulate success and show a message.
        console.log("Offline submission received. Data would be stored locally:", validatedFields.data);
        return {
            message: 'You are offline. Report has been saved and will be sent when you reconnect.',
            success: false, // Set to false to allow the form to interpret it as a special case
            errors: null,
        }
    }


    try {
        const reportData = {
            name,
            location,
            status: 'pending', // Mark status as pending AI analysis
            report: notes,
            time: serverTimestamp(),
            coordinates: {
                lat: lat || 17.6868, // Default to vizag if not provided
                lng: lng || 83.2185,
            },
            severity: 'Low', // Default severity
            verified: false,
        };

        const docRef = await addDoc(collection(db, 'flood-alerts'), reportData);
        console.log("Report submitted with ID: ", docRef.id);

        // Fire-and-forget the AI processing.
        // We don't await this, so the UI can respond immediately.
        verifyAndEnrichReport({
            docId: docRef.id,
            description: notes || 'No details provided.',
            photoDataUri: photo,
            lat: lat || 17.6868,
            lng: lng || 83.2185
        });

        revalidatePath('/dashboard');

        return {
            message: 'Report submitted successfully! It will be analyzed by AI shortly.',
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
    const alerts: FloodAlert[] = [];
    const alertsSnapshot = await getDocs(collection(db, 'flood-alerts'));
    
    alertsSnapshot.forEach(doc => {
        const alert = doc.data() as Omit<FloodAlert, 'id' | 'time'> & { time: any };
        if (alert.coordinates && alert.time) { // Ensure coordinates and time exist
             const distance = haversine({ latitude: lat, longitude: lng }, { latitude: alert.coordinates.lat, longitude: alert.coordinates.lng });
            if (distance <= radiusInMeters) {
                alerts.push({
                    id: doc.id,
                    ...alert,
                    time: alert.time.toDate().toISOString(),
                });
            }
        }
    });

    return alerts;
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

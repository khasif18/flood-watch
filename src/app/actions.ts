'use server';

import { summarizeFloodReport } from '@/ai/flows/summarize-flood-reports';
import { z } from 'zod';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { revalidatePath } from 'next/cache';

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
    severity: z.enum(['Low', 'Medium', 'High', 'Critical']),
    notes: z.string().optional(),
    lat: z.coerce.number().optional(),
    lng: z.coerce.number().optional(),
});


export async function submitReport(prevState: any, formData: FormData) {
    const validatedFields = reportSchema.safeParse({
        name: formData.get('name'),
        location: formData.get('location'),
        severity: formData.get('severity'),
        notes: formData.get('notes'),
        lat: formData.get('lat'),
        lng: formData.get('lng'),
    });

    if (!validatedFields.success) {
        return {
            message: 'Invalid data. Please check your inputs.',
            errors: validatedFields.error.flatten().fieldErrors,
            success: false,
        };
    }

    try {
        const { name, location, severity, notes, lat, lng } = validatedFields.data;

        await addDoc(collection(db, 'flood-alerts'), {
            name,
            location,
            severity,
            report: notes,
            time: serverTimestamp(),
            coordinates: {
                lat: lat || 17.6868, // Default to vizag if not provided
                lng: lng || 83.2185,
            }
        });

        revalidatePath('/dashboard');

        return {
            message: 'Report submitted successfully!',
            success: true,
        }

    } catch (error) {
        console.error("Error adding document: ", error);
        return {
            message: 'Failed to submit report. Please try again.',
            success: false,
        };
    }
}

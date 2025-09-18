import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-flood-reports.ts';
import '@/ai/flows/verify-and-enrich-report.ts';
import '@/ai/flows/generate-audio-summary.ts';

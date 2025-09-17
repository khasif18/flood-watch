import { config } from 'dotenv';
config();

import '@/ai/flows/summarize-flood-reports.ts';
import '@/ai/flows/predict-severity.ts';

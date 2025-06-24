
import { z } from 'zod';

export const serviceRequestSchema = z.object({
  title: z.string().min(1, 'כותרת נדרשת'),
  description: z.string().min(10, 'תיאור חייב להכיל לפחות 10 תווים'),
  category: z.enum([
    'electricity',
    'plumbing', 
    'hvac',
    'gas',
    'dampness',
    'windows',
    'doors',
    'cleaning',
    'painting',
    'other'
  ]),
  priority: z.enum(['low', 'medium', 'high', 'urgent']).default('medium'),
});

export const projectSchema = z.object({
  name: z.string().min(1, 'שם הפרויקט נדרש'),
  address: z.string().min(1, 'כתובת נדרשת'),
  description: z.string().optional(),
  start_date: z.date().optional(),
  end_date: z.date().optional(),
});

export const announcementSchema = z.object({
  title: z.string().min(1, 'כותרת נדרשת'),
  content: z.string().min(10, 'תוכן ההודעה חייב להכיל לפחות 10 תווים'),
  project_ids: z.array(z.string()).min(1, 'יש לבחור לפחות פרויקט אחד'),
});

export type ServiceRequestFormData = z.infer<typeof serviceRequestSchema>;
export type ProjectFormData = z.infer<typeof projectSchema>;
export type AnnouncementFormData = z.infer<typeof announcementSchema>;

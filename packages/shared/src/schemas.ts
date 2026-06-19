import { z } from "zod"

export const signUpSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  full_name: z.string().min(1),
  phone: z.string().optional(),
})

export const studioCreateSchema = z.object({
  name: z.string().min(1).max(100),
  slug: z
    .string()
    .min(2)
    .max(40)
    .regex(/^[a-z0-9-]+$/, "Only lowercase letters, numbers, and hyphens"),
})

export const serviceSchema = z.object({
  name: z.string().min(1),
  duration_minutes: z.number().int().min(15).max(480),
  color: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
})

export const dependentSchema = z.object({
  full_name: z.string().min(1),
  dob: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
})

export const lessonNoteSchema = z.object({
  what_we_covered: z.string().optional(),
  practice_assignment: z.string().optional(),
  teacher_private_notes: z.string().optional(),
  visible_to_parent: z.boolean().default(true),
})

export const messageSchema = z.object({
  subject: z.string().min(1).max(200),
  body: z.string().min(1),
  recipient_ids: z.array(z.string().uuid()).min(1),
})

export type SignUpInput = z.infer<typeof signUpSchema>
export type StudioCreateInput = z.infer<typeof studioCreateSchema>
export type ServiceInput = z.infer<typeof serviceSchema>
export type DependentInput = z.infer<typeof dependentSchema>
export type LessonNoteInput = z.infer<typeof lessonNoteSchema>
export type MessageInput = z.infer<typeof messageSchema>

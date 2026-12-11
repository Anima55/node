import { z } from 'zod';

export const userSchema = z.object({
  email: z.string().email({ message: 'Невірний email' }),
  username: z.string().min(3, { message: 'Мінімум 3 символи' }),
  fullName: z.string().optional(),
  password: z.string().min(8, { message: 'Мінімум 8 символів' }).optional().or(z.literal('')),
  role: z.enum(['USER', 'MODERATOR', 'ADMIN']),
});

export type UserFormData = z.infer<typeof userSchema>;
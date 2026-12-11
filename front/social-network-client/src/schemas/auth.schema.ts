import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email({ message: 'Невірний формат email' }),
  password: z.string().min(8, { message: 'Пароль має містити мінімум 8 символів' }),
});

export const registerSchema = z
  .object({
    email: z.string().email({ message: 'Невірний формат email' }),
    username: z.string().min(3, { message: 'Мінімум 3 символи' }).regex(/^[a-zA-Z0-9_]+$/, { message: 'Лише латиниця та _' }),
    fullName: z.string().optional(),
    password: z.string().min(8, { message: 'Пароль має містити мінімум 8 символів' }),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Паролі не збігаються',
    path: ['confirmPassword'],
  });

export type LoginFormData = z.infer<typeof loginSchema>;
export type RegisterFormData = z.infer<typeof registerSchema>;
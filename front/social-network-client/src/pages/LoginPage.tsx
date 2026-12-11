import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router';
import toast from 'react-hot-toast';
import { loginSchema, type LoginFormData } from '@/schemas/auth.schema';
import { useAuthStore } from '@/stores/authStore';
import api from '@/services/api';
import type { AuthResponse } from '@/types/api.types';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((state) => state.login);
  const from = (location.state as any)?.from?.pathname ?? '/dashboard';

  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      const res = await api.post<AuthResponse>('/auth/login', data);
      login(res.data.user, res.data.tokens.accessToken);
      toast.success('Успішний вхід!');
      navigate(from, { replace: true });
    } catch (error) {
        const msg = (error as { friendlyMessage?: string }).friendlyMessage;
        setError('root', { message: msg ?? 'Помилка входу' });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg dark:bg-gray-900">
        <h2 className="mb-6 text-center text-3xl font-bold">Вхід</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label className="mb-1 block text-sm font-medium">Email</label>
            <Input type="email" {...register('email')} />
            {errors.email && <span className="text-sm text-red-500">{errors.email.message}</span>}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Пароль</label>
            <Input type="password" {...register('password')} />
            {errors.password && <span className="text-sm text-red-500">{errors.password.message}</span>}
          </div>
          {errors.root && <p className="text-sm text-red-500 text-center">{errors.root.message}</p>}
          <Button type="submit" className="w-full" isLoading={isSubmitting}>Увійти</Button>
        </form>
        <p className="mt-4 text-center text-sm">
          Немає акаунту? <Link to="/register" className="text-primary-600 hover:underline">Зареєструватися</Link>
        </p>
      </div>
    </div>
  );
}
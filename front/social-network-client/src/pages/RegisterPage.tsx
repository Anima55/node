import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router';
import toast from 'react-hot-toast';
import { registerSchema, type RegisterFormData } from '@/schemas/auth.schema';
import api from '@/services/api';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterFormData) => {
    try {
      const { confirmPassword: _confirmPassword, ...payload } = data;
      await api.post('/auth/register', payload);
      toast.success('Акаунт створено! Тепер увійдіть.');
      navigate('/login');
    } catch (error) {
        const msg = (error as { friendlyMessage?: string }).friendlyMessage;
        setError('root', { message: msg ?? 'Помилка реєстрації' });
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 dark:bg-gray-950 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg dark:bg-gray-900">
        <h2 className="mb-6 text-center text-3xl font-bold">Реєстрація</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div><label className="mb-1 block text-sm font-medium">Email</label><Input type="email" {...register('email')} />{errors.email && <span className="text-sm text-red-500">{errors.email.message}</span>}</div>
          <div><label className="mb-1 block text-sm font-medium">Username</label><Input {...register('username')} />{errors.username && <span className="text-sm text-red-500">{errors.username.message}</span>}</div>
          <div><label className="mb-1 block text-sm font-medium">Повне ім'я</label><Input {...register('fullName')} />{errors.fullName && <span className="text-sm text-red-500">{errors.fullName.message}</span>}</div>
          <div><label className="mb-1 block text-sm font-medium">Пароль</label><Input type="password" {...register('password')} />{errors.password && <span className="text-sm text-red-500">{errors.password.message}</span>}</div>
          <div><label className="mb-1 block text-sm font-medium">Підтвердження пароля</label><Input type="password" {...register('confirmPassword')} />{errors.confirmPassword && <span className="text-sm text-red-500">{errors.confirmPassword.message}</span>}</div>
          {errors.root && <p className="text-sm text-red-500 text-center">{errors.root.message}</p>}
          <Button type="submit" className="w-full" isLoading={isSubmitting}>Зареєструватися</Button>
        </form>
        <p className="mt-4 text-center text-sm">Вже є акаунт? <Link to="/login" className="text-primary-600 hover:underline">Увійти</Link></p>
      </div>
    </div>
  );
}
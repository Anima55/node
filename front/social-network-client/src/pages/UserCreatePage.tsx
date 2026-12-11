import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { userSchema, type UserFormData } from '@/schemas/user.schema';
import { usersService } from '@/services/users.service';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';

export default function UserCreatePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { register, handleSubmit, formState: { errors } } = useForm<UserFormData>({
  resolver: zodResolver(userSchema),
  defaultValues: { role: 'USER' }
});

  const createUser = useMutation({
    mutationFn: usersService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] });
      toast.success('Користувача створено');
      navigate('/users');
    },
    onError: (err) => toast.error((err as { friendlyMessage?: string }).friendlyMessage ?? 'Помилка створення'),
  });

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-6 text-3xl font-bold">Новий користувач</h1>
      <form onSubmit={handleSubmit((data) => createUser.mutate(data))} className="space-y-4 rounded-lg bg-white p-6 shadow dark:bg-gray-900" noValidate>
        <div><label className="mb-1 block text-sm font-medium">Username</label><Input {...register('username')} />{errors.username && <span className="text-sm text-red-500">{errors.username.message}</span>}</div>
        <div><label className="mb-1 block text-sm font-medium">Email</label><Input type="email" {...register('email')} />{errors.email && <span className="text-sm text-red-500">{errors.email.message}</span>}</div>
        <div><label className="mb-1 block text-sm font-medium">Повне ім'я</label><Input {...register('fullName')} /></div>
        <div><label className="mb-1 block text-sm font-medium">Пароль</label><Input type="password" {...register('password')} />{errors.password && <span className="text-sm text-red-500">{errors.password.message}</span>}</div>
        
        <div>
          <label className="mb-1 block text-sm font-medium">Роль</label>
          <select {...register('role')} className="w-full rounded-lg border px-3 py-2 dark:bg-gray-800 dark:border-gray-700">
            <option value="USER">USER</option>
            <option value="MODERATOR">MODERATOR</option>
            <option value="ADMIN">ADMIN</option>
          </select>
        </div>

        <div className="flex gap-4">
          <Button type="submit" isLoading={createUser.isPending}>Створити</Button>
          <Button type="button" variant="secondary" onClick={() => navigate('/users')}>Скасувати</Button>
        </div>
      </form>
    </div>
  );
}
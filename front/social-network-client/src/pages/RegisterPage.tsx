import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Card from '@/components/common/Card';
import { authService } from '@/services/auth.service';
import { ROUTES } from '@/constants/routes';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', username: '', password: '', fullName: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authService.register(form);
      navigate(ROUTES.HOME);
    } catch (err: any) {
      setError(err.friendlyMessage ?? 'Помилка реєстрації');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-8">
      <Card padding="lg">
        <h1 className="mb-6 text-2xl font-bold">Реєстрація</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input label="Email" type="email" name="email" required value={form.email} onChange={update('email')} />
          <Input label="Username" name="username" required value={form.username} onChange={update('username')} hint="3-30 символів, лише латиниця та _" />
          <Input label="Повне ім'я" name="fullName" value={form.fullName} onChange={update('fullName')} />
          <Input label="Пароль" type="password" name="password" required value={form.password} onChange={update('password')} hint="Мінімум 8 символів" />
          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
              {error}
            </div>
          )}
          <Button type="submit" isLoading={loading} fullWidth>
            Створити акаунт
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
          Вже маєте акаунт?{' '}
          <Link to={ROUTES.LOGIN} className="text-primary-600 hover:underline">
            Увійти
          </Link>
        </p>
      </Card>
    </div>
  );
}
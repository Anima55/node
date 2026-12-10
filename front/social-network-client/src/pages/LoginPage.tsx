import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Card from '@/components/common/Card';
import { authService } from '@/services/auth.service';
import { ROUTES } from '@/constants/routes';

export default function LoginPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authService.login({ email, password });
      navigate(ROUTES.HOME);
    } catch (err: any) {
      setError(err.friendlyMessage ?? 'Помилка входу');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-8">
      <Card padding="lg">
        <h1 className="mb-6 text-2xl font-bold">Вхід</h1>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <Input
            label="Email"
            type="email"
            name="email"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            label="Пароль"
            type="password"
            name="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
              {error}
            </div>
          )}
          <Button type="submit" isLoading={loading} fullWidth>
            Увійти
          </Button>
        </form>
        <p className="mt-4 text-center text-sm text-gray-600 dark:text-gray-400">
          Немає акаунту?{' '}
          <Link to={ROUTES.REGISTER} className="text-primary-600 hover:underline">
            Зареєструватись
          </Link>
        </p>
      </Card>
    </div>
  );
}
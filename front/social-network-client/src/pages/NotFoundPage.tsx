import { Link } from 'react-router';
import Button from '@/components/common/Button';
import { ROUTES } from '@/constants/routes';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 text-center">
      <div className="text-8xl font-black text-primary-600">404</div>
      <h1 className="text-3xl font-bold">Сторінку не знайдено</h1>
      <p className="max-w-md text-gray-600 dark:text-gray-400">
        Можливо, ви перейшли за застарілим посиланням або допустили помилку в адресі.
      </p>
      <Link to={ROUTES.HOME}>
        <Button size="lg">На головну</Button>
      </Link>
    </div>
  );
}
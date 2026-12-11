import { Link } from 'react-router';
import { useAuthStore } from '@/stores/authStore';
import Card from '@/components/common/Card';

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Вітаємо, {user?.fullName || user?.username}!</h1>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        <Link to="/users">
          <Card hoverable>
            <h3 className="mb-2 text-xl font-semibold">Користувачі</h3>
            <p className="text-gray-600 dark:text-gray-400">Керування користувачами системи</p>
          </Card>
        </Link>
        <Card>
          <h3 className="mb-2 text-xl font-semibold">Пости</h3>
          <p className="text-gray-600 dark:text-gray-400">Каталог постів (в розробці)</p>
        </Card>
        <Card>
          <h3 className="mb-2 text-xl font-semibold">Сповіщення</h3>
          <p className="text-gray-600 dark:text-gray-400">Системні сповіщення (в розробці)</p>
        </Card>
      </div>
    </div>
  );
}
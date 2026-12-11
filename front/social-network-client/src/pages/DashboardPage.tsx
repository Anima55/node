import { Link } from 'react-router';
import { useAuthStore } from '@/stores/authStore';
import Card from '@/components/common/Card';
import TaskBoard from '@/components/TaskBoard';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const chartData = [
  { name: 'Пн', users: 40 },
  { name: 'Вт', users: 55 },
  { name: 'Ср', users: 30 },
  { name: 'Чт', users: 70 },
  { name: 'Пт', users: 90 },
  { name: 'Сб', users: 120 },
];

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Вітаємо, {user?.fullName || user?.username}!</h1>
      
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3 mb-8">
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

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Графік */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
          <h3 className="text-xl font-bold mb-6">Активність користувачів</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.2} />
              <XAxis dataKey="name" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1f2937', border: 'none', borderRadius: '8px', color: '#fff' }}
                itemStyle={{ color: '#818cf8' }}
              />
              <Line type="monotone" dataKey="users" name="Користувачі" stroke="#6366f1" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Drag & Drop */}
        <div className="bg-white dark:bg-gray-900 p-6 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800">
          <h3 className="text-xl font-bold mb-6">Список завдань (Drag & Drop)</h3>
          <TaskBoard />
        </div>
      </div>
    </div>
  );
}
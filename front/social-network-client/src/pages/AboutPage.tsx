import Card from '@/components/common/Card';
import Badge from '@/components/common/Badge';

const stack = [
  { name: 'React 19', version: 'UI', desc: 'Component-based архітектура' },
  { name: 'TypeScript', version: '6', desc: 'Статична типізація' },
  { name: 'Vite', version: '8', desc: 'Швидка збірка' },
  { name: 'Tailwind CSS', version: '4', desc: 'Utility-first стилізація' },
  { name: 'React Router', version: '8', desc: 'Маршрутизація SPA' },
  { name: 'Axios', version: '1.x', desc: 'HTTP-клієнт з interceptors' },
];

export default function AboutPage() {
  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-10">
      <section>
        <h1 className="mb-3 text-4xl font-bold">Про проєкт</h1>
        <p className="text-lg text-gray-600 dark:text-gray-400">
          Це клієнтська частина соціальної мережі, розроблена в межах курсу
          «Вебтехнології». Backend — Node.js + Express + Prisma + PostgreSQL + Socket.io
          (лабораторні 1–3). Frontend — React + TypeScript + Tailwind (лабораторна 4 і далі).
        </p>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-semibold">Технологічний стек</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {stack.map((t) => (
            <Card key={t.name}>
              <div className="mb-1 flex items-center justify-between">
                <h3 className="font-semibold">{t.name}</h3>
                <Badge variant="primary">v{t.version}</Badge>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">{t.desc}</p>
            </Card>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-semibold">Архітектура</h2>
        <Card>
          <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-300">
            <li>📁 <strong>components/</strong> — повторно використовувані UI-компоненти (common) та layout</li>
            <li>📁 <strong>pages/</strong> — компоненти сторінок (route-компоненти)</li>
            <li>📁 <strong>services/</strong> — HTTP-сервіси та конфігурація Axios</li>
            <li>📁 <strong>types/</strong> — TypeScript-інтерфейси API</li>
            <li>📁 <strong>utils/</strong> — допоміжні функції</li>
            <li>📁 <strong>hooks/</strong> — кастомні хуки React</li>
            <li>📁 <strong>constants/</strong> — константи (routes, etc.)</li>
          </ul>
        </Card>
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-semibold">Контакти</h2>
        <Card>
          <p className="text-sm text-gray-700 dark:text-gray-300">
            📧 Email: info@social-network.ua<br />
            📱 Телефон: +380 (44) 123-45-67<br />
            📍 Адреса: м. Луцьк, вул. Львівська, 75
          </p>
        </Card>
      </section>
    </div>
  );
}
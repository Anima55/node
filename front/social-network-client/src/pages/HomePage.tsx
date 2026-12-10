import { Link } from 'react-router';
import Button from '@/components/common/Button';
import Card from '@/components/common/Card';
import Badge from '@/components/common/Badge';
import { ROUTES, APP_NAME } from '@/constants/routes';

const features = [
  {
    icon: '📝',
    title: 'Пости та коментарі',
    description: 'Ділись думками, коментуй та отримуй зворотний зв’язок у реальному часі.',
    badge: 'Real-time',
  },
  {
    icon: '❤️',
    title: 'Лайки та підписки',
    description: 'Підписуйся на цікавих авторів, став лайки та формуй власну стрічку.',
    badge: 'Social',
  },
  {
    icon: '🔔',
    title: 'Сповіщення',
    description: 'Отримуй миттєві сповіщення про нові активності, що тебе стосуються.',
    badge: 'Live',
  },
  {
    icon: '🖼️',
    title: 'Файли та зображення',
    description: 'Завантажуй зображення та ділись ними зі своєю аудиторією.',
    badge: 'Media',
  },
];

export default function HomePage() {
  return (
    <div className="flex flex-col gap-16">
      {/* Hero */}
      <section className="flex flex-col items-center gap-6 py-8 text-center">
        <Badge variant="primary" className="text-sm">✨ Нова соціальна мережа</Badge>
        <h1 className="max-w-3xl text-4xl font-extrabold tracking-tight md:text-6xl">
          Спілкуйся.{' '}
          <span className="bg-gradient-to-r from-primary-600 to-accent-500 bg-clip-text text-transparent">
            Ділись.
          </span>{' '}
          Знаходь друзів.
        </h1>
        <p className="max-w-2xl text-lg text-gray-600 dark:text-gray-400">
          {APP_NAME} — це сучасна платформа для спілкування з підтримкою реального часу,
          файлів, сповіщень та багато іншого.
        </p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to={ROUTES.REGISTER}>
            <Button size="lg">Приєднатись безкоштовно</Button>
          </Link>
          <Link to={ROUTES.ABOUT}>
            <Button variant="secondary" size="lg">Дізнатись більше</Button>
          </Link>
        </div>
      </section>

      {/* Features */}
      <section>
        <h2 className="mb-8 text-center text-2xl font-bold md:text-3xl">
          Що вміє {APP_NAME}?
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((f) => (
            <Card key={f.title} hoverable>
              <div className="mb-3 text-4xl">{f.icon}</div>
              <div className="mb-2 flex items-center gap-2">
                <h3 className="font-semibold">{f.title}</h3>
                <Badge variant="primary">{f.badge}</Badge>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">{f.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="rounded-2xl bg-gradient-to-br from-primary-600 to-accent-600 p-10 text-center text-white">
        <h2 className="mb-3 text-3xl font-bold">Готовий приєднатись?</h2>
        <p className="mb-6 text-primary-100">
          Створи акаунт за 30 секунд і почни спілкуватися з тисячами людей.
        </p>
        <Link to={ROUTES.REGISTER}>
          <Button
            size="lg"
            className="bg-white text-primary-700 hover:bg-gray-100 focus-visible:ring-white"
          >
            Зареєструватись
          </Button>
        </Link>
      </section>
    </div>
  );
}
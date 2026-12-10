import { Link, NavLink } from 'react-router';
import { useTheme } from '@/hooks/useTheme';
import { ROUTES, APP_NAME } from '@/constants/routes';
import Button from '@/components/common/Button';

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  [
    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
    isActive
      ? 'bg-primary-100 text-primary-700 dark:bg-primary-900 dark:text-primary-200'
      : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900 dark:text-gray-400 dark:hover:bg-gray-800 dark:hover:text-gray-100',
  ].join(' ');

export default function Header() {
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/80 backdrop-blur-md dark:border-gray-800 dark:bg-gray-950/80">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link to={ROUTES.HOME} className="flex items-center gap-2 text-xl font-bold text-primary-600">
          <span className="text-2xl">🌐</span>
          <span>{APP_NAME}</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          <NavLink to={ROUTES.HOME} className={navLinkClass} end>
            Головна
          </NavLink>
          <NavLink to={ROUTES.ABOUT} className={navLinkClass}>
            Про нас
          </NavLink>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggleTheme}
            aria-label="Перемкнути тему"
            title={theme === 'dark' ? 'Світла тема' : 'Темна тема'}
          >
            {theme === 'dark' ? '☀️' : '🌙'}
          </Button>
          <Link to={ROUTES.LOGIN} className="hidden md:inline-flex">
            <Button variant="secondary" size="sm">Вхід</Button>
          </Link>
          <Link to={ROUTES.REGISTER} className="hidden md:inline-flex">
            <Button size="sm">Реєстрація</Button>
          </Link>
        </div>
      </nav>
    </header>
  );
}
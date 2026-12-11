import { Link, useNavigate } from 'react-router';
import { useTheme } from '@/hooks/useTheme';
import { useAuthStore } from '@/stores/authStore';
import Button from '@/components/common/Button';
import { ROUTES } from '@/constants/routes';

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const isAdmin = user?.role === 'ADMIN';

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/80 backdrop-blur-md dark:border-gray-800 dark:bg-gray-950/80">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        
        {/* Логотип */}
        <Link to={ROUTES.HOME} className="flex items-center gap-2 text-xl font-bold text-primary-600">
          <span className="text-2xl">🌐</span>
          <span className="hidden sm:inline">Social Network</span>
        </Link>

        {/* Навігація */}
        <div className="flex items-center gap-3 sm:gap-6">
          {user ? (
            <>
              <Link to="/dashboard" className="text-sm font-medium text-gray-600 hover:text-primary-600 dark:text-gray-300">
                Панель
              </Link>
              
              {/* Посилання на управління користувачами бачить ТІЛЬКИ адмін */}
              {isAdmin && (
                <Link to="/users" className="text-sm font-medium text-gray-600 hover:text-primary-600 dark:text-gray-300">
                  Користувачі
                </Link>
              )}
              
              <div className="hidden flex-col items-end sm:flex">
                <span className="text-sm font-medium">{user.fullName || user.username}</span>
                <span className="text-xs text-gray-500">{user.role}</span>
              </div>
              
              <Button size="sm" variant="secondary" onClick={handleLogout}>
                Вийти
              </Button>
            </>
          ) : (
            <>
              <Link to={ROUTES.LOGIN} className="text-sm font-medium text-gray-600 hover:text-primary-600 dark:text-gray-300">
                Вхід
              </Link>
              <Link to={ROUTES.REGISTER}>
                <Button size="sm">Реєстрація</Button>
              </Link>
            </>
          )}

          {/* Перемикач теми */}
          <Button variant="ghost" size="sm" onClick={toggleTheme} aria-label="Перемкнути тему">
            {theme === 'dark' ? '☀️' : '🌙'}
          </Button>
        </div>
      </nav>
    </header>
  );
}
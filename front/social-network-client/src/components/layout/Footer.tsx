import { Link } from 'react-router';
import { ROUTES, APP_NAME } from '@/constants/routes';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-gray-200 bg-gray-100 dark:border-gray-800 dark:bg-gray-900">
      <div className="mx-auto max-w-6xl px-4 py-8">
        <div className="grid gap-6 md:grid-cols-3">
          <div>
            <h3 className="mb-2 text-lg font-semibold text-primary-600">🌐 {APP_NAME}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Соціальна мережа нового покоління — спілкуйся, ділись, знаходь друзів.
            </p>
          </div>

          <div>
            <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500">Навігація</h4>
            <ul className="space-y-1 text-sm">
              <li>
                <Link to={ROUTES.HOME} className="text-gray-600 hover:text-primary-600 dark:text-gray-400">
                  Головна
                </Link>
              </li>
              <li>
                <Link to={ROUTES.ABOUT} className="text-gray-600 hover:text-primary-600 dark:text-gray-400">
                  Про нас
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-gray-500">Контакти</h4>
            <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
              <li>📧 info@social-network.ua</li>
              <li>📱 +380 (44) 123-45-67</li>
              <li>📍 м. Луцьк, вул. Львівська, 75</li>
            </ul>
          </div>
        </div>

        <p className="mt-6 border-t border-gray-200 pt-4 text-center text-xs text-gray-500 dark:border-gray-800 dark:text-gray-500">
          © {new Date().getFullYear()} {APP_NAME}. Усі права захищені.
        </p>
      </div>
    </footer>
  );
}
import { Outlet } from 'react-router';
import Header from './Header';
import Footer from './Footer';
import ErrorBoundary from '@/components/common/ErrorBoundary';
import { useSocketConnection } from '@/hooks/useSocketConnection'; // Хук для підключення сокета

export default function Layout() {
  // Підключаємо Socket.io один раз на весь додаток
  useSocketConnection();

  return (
    <div className="flex min-h-screen flex-col bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <Header />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <ErrorBoundary>
          <Outlet />
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  );
}
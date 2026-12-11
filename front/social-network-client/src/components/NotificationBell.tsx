import { useState } from 'react';
import { useNotificationsStore } from '@/stores/notificationsStore';
import { useSocketEvent } from '@/hooks/useSocketEvent';

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const notifications = useNotificationsStore((state) => state.notifications);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const { add, markAllAsRead } = useNotificationsStore.getState();

  // Слухаємо подію з бекенду (лаб 3)
  useSocketEvent<{ title: string; message: string }>('notification', (data) => {
    add({ title: data.title, message: data.message });
  });

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative rounded-full p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
      >
        🔔
        {unreadCount > 0 && (
          <span className="absolute right-0 top-0 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] text-white">
            {unreadCount}
          </span>
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 z-50 mt-2 w-80 rounded-lg border bg-white shadow-lg dark:border-gray-700 dark:bg-gray-900">
          <div className="flex justify-between border-b p-3 dark:border-gray-700">
            <h3 className="font-semibold">Сповіщення</h3>
            <button onClick={markAllAsRead} className="text-xs text-primary-600 hover:underline">Прочитати всі</button>
          </div>
          <ul className="max-h-64 overflow-y-auto p-2">
            {notifications.length === 0 ? (
              <li className="text-center text-sm text-gray-500 py-4">Немає сповіщень</li>
            ) : (
              notifications.map((n) => (
                <li key={n.id} className="border-b p-2 text-sm last:border-0 dark:border-gray-800">
                  <span className="font-bold">{n.title}</span>
                  <p className="text-gray-600 dark:text-gray-400">{n.message}</p>
                </li>
              ))
            )}
          </ul>
        </div>
      )}
    </div>
  );
}
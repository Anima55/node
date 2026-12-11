import { useState } from 'react';
import { Link } from 'react-router';
import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { usersService } from '@/services/users.service';
import { useDebounce } from '@/hooks/useDebounce';
import { useAuthStore } from '@/stores/authStore';
import { useSocketEvent } from '@/hooks/useSocketEvent'; // Для real-time
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Loading from '@/components/common/Loading';
import Modal from '@/components/common/Modal'; // Для модалки видалення

export default function UsersListPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [userToDelete, setUserToDelete] = useState<number | null>(null); // Стейт для модалки
  
  const debouncedSearch = useDebounce(search);
  const queryClient = useQueryClient();
  
  const currentUser = useAuthStore((state) => state.user);
  const isAdmin = currentUser?.role === 'ADMIN';

  const { data, isPending, isError, error } = useQuery({
    queryKey: ['users', { page, search: debouncedSearch }],
    queryFn: () => usersService.getAll({ page, limit: 10, search: debouncedSearch || undefined }),
    placeholderData: keepPreviousData,
  });

  // REAL-TIME: слухаємо подію про зміну користувачів і оновлюємо кеш
  useSocketEvent('users:changed', () => {
    queryClient.invalidateQueries({ queryKey: ['users'] });
  });

  const deleteUser = useMutation({
    mutationFn: usersService.remove,
    onSuccess: () => {
      toast.success('Користувача видалено');
      queryClient.invalidateQueries({ queryKey: ['users'] });
      setUserToDelete(null); // Закриваємо модалку після успіху
    },
    onError: (err) => {
      const msg = (err as { friendlyMessage?: string }).friendlyMessage;
      toast.error(msg ?? 'Не вдалося видалити');
    },
  });

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-3xl font-bold">Користувачі</h1>
        
        {isAdmin && (
          <Link to="/users/create">
            <Button>Додати користувача</Button>
          </Link>
        )}
      </div>

      <Input
        placeholder="Пошук за username або email..."
        value={search}
        onChange={(e) => {
          setSearch(e.target.value);
          setPage(1);
        }}
        className="mb-4 max-w-md"
      />

      {isPending && <Loading />}
      
      {isError && (
        <p className="text-red-500">Помилка: {error.message}</p>
      )}

      {data && (
        <>
          <div className="overflow-x-auto rounded-lg bg-white shadow dark:bg-gray-900">
            <table className="min-w-full">
              <thead className="bg-gray-50 dark:bg-gray-800">
                <tr>
                  {['ID', 'Username', 'Email', 'Роль', 'Дії'].map((title) => (
                    <th key={title} className="px-6 py-3 text-left text-xs font-medium uppercase text-gray-500">
                      {title}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                {data.data.map((user) => (
                  <tr key={user.id}>
                    <td className="px-6 py-4">{user.id}</td>
                    <td className="px-6 py-4">{user.username}</td>
                    <td className="px-6 py-4">{user.email}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-2 py-1 rounded text-xs font-bold ${
                          user.role === 'ADMIN'
                            ? 'bg-red-100 text-red-700'
                            : user.role === 'MODERATOR'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-gray-100 text-gray-700'
                        }`}
                      >
                        {user.role}
                      </span>
                    </td>
                    <td className="space-x-2 px-6 py-4 text-right">
                      {isAdmin && (
                        <Link to={`/users/${user.id}/edit`}>
                          <Button size="sm" variant="secondary">Редагувати</Button>
                        </Link>
                      )}
                      
                      {isAdmin && currentUser?.id !== user.id && (
                        <Button
                          size="sm"
                          variant="danger"
                          onClick={() => setUserToDelete(user.id)} // Відкриваємо модалку
                        >
                          Видалити
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex items-center justify-center gap-4">
            <Button
              variant="secondary"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Назад
            </Button>
            <span>
              Сторінка {data.pagination.page} з {data.pagination.pages || 1}
            </span>
            <Button
              variant="secondary"
              disabled={page >= (data.pagination.pages || 1)}
              onClick={() => setPage((p) => p + 1)}
            >
              Далі
            </Button>
          </div>
        </>
      )}

      {/* МОДАЛЬНЕ ВІКНО ДЛЯ ПІДТВЕРДЖЕННЯ ВИДАЛЕННЯ */}
      <Modal isOpen={userToDelete !== null} onClose={() => setUserToDelete(null)} title="Видалення користувача">
        <p className="mb-6 text-gray-600 dark:text-gray-400">
          Ви впевнені, що хочете видалити цього користувача? Цю дію неможливо скасувати.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setUserToDelete(null)}>
            Скасувати
          </Button>
          <Button 
            variant="danger" 
            isLoading={deleteUser.isPending} 
            onClick={() => {
              if (userToDelete) deleteUser.mutate(userToDelete);
            }}
          >
            Видалити
          </Button>
        </div>
      </Modal>
    </div>
  );
}
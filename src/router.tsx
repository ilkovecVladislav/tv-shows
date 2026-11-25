import { createBrowserRouter } from 'react-router';
import AppShell from './components/AppShell';
import FavoritesPage from './pages/FavoritesPage';
import LoginPage from './pages/LoginPage';
import ShowsPage from './pages/ShowsPage';

/** Единственная таблица маршрутов; AppShell — общая оболочка всех страниц. */
export const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { path: '/', element: <ShowsPage /> },
      { path: '/login', element: <LoginPage /> },
      { path: '/favorites', element: <FavoritesPage /> },
    ],
  },
]);

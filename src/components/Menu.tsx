import { NavLink, useLocation } from 'react-router-dom';
import { useAuthStore } from '../Store/Store';
import './Menu.css';

interface AppPage {
  url: string;
  icon: string;
  title: string;
}

const appPages: AppPage[] = [
  {
    title: 'Главная',
    url: '/',
    icon: '⌂',
  },
  {
    title: 'Грузы',
    url: '/customer',
    icon: '▦',
  },
  {
    title: 'Водитель',
    url: '/driver',
    icon: '☷',
  },
  {
    title: 'Логистика',
    url: '/operations',
    icon: '☰',
  },
  {
    title: 'Кабинет',
    url: '/account',
    icon: '◫',
  },
  {
    title: 'Чат',
    url: '/chat',
    icon: '▱',
  },
  {
    title: 'AI',
    url: '/ai',
    icon: '✦',
  }
];

const makeInitials = (name?: string) =>
  (name ?? 'ГР')
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

const getRoleLabel = (role?: string) => {
  if (role === 'driver') return 'Перевозчик';
  if (role === 'dispatcher') return 'Логистическая компания';
  if (role === 'manager') return 'Менеджер';
  return 'Грузовладелец';
};

const Menu: React.FC = () => {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  return (
    <aside className="grv-sidebar" aria-label="Навигация">
      <a className="grv-brand" href="/">
        <span className="grv-brand-mark">ГР</span>
        <span className="grv-brand-text">
          <strong>Груз в Рейс</strong>
          <small>логистическая платформа</small>
        </span>
      </a>

      <nav className="grv-side-nav" aria-label="Разделы">
        {appPages.map((appPage) => (
          <NavLink
            activeClassName="is-active"
            className={location.pathname === appPage.url ? 'is-active' : ''}
            exact={appPage.url === '/'}
            to={appPage.url}
            key={appPage.url}
          >
            <span className="grv-nav-icon" aria-hidden="true">{appPage.icon}</span>
            <span>{appPage.title}</span>
          </NavLink>
        ))}
      </nav>

      <div className="grv-sidebar-footer">
        <div className="grv-sidebar-user-card">
          <span className="grv-profile-avatar">{makeInitials(user?.name)}</span>
          <span className="grv-sidebar-user-info">
            <strong>{user?.name ?? 'Пользователь'}</strong>
            <span>{getRoleLabel(user?.role)}</span>
          </span>
        </div>
        <button className="grv-button secondary full" type="button" onClick={logout}>
          Выйти
        </button>
      </div>
    </aside>
  );
};

export default Menu;

import { IonApp } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Redirect, Route, Switch } from 'react-router-dom';
import Menu from './components/Menu';
import AccountPage from './pages/account/AccountPage';
import AiPage from './pages/ai/AiPage';
import ChatPage from './pages/chat/ChatPage';
import CustomerPage from './pages/customer/CustomerPage';
import DriverPage from './pages/driver/DriverPage';
import HomePage from './pages/HomePage';
import OperationsPage from './pages/operations/OperationsPage';
import { useAuthStore } from './Store/Store';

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

const getCompanyLabel = (company: unknown, role?: string) =>
  typeof company === 'string' && company.trim() ? company : getRoleLabel(role);

const DefApp: React.FC = () => {
  const user = useAuthStore((state) => state.user);

  return (
    <IonApp>
      <IonReactRouter>
        <div className="grv-app-shell">
          <Menu />
          <main className="grv-app-main" id="main">
            <header className="grv-topbar">
              <label className="grv-topbar-search">
                <span aria-hidden="true">⌕</span>
                <input type="search" placeholder="Найти заявку, перевозчика или документ" />
              </label>
              <div className="grv-topbar-actions">
                <select className="grv-language-select" aria-label="Выбор языка" defaultValue="ru">
                  <option value="ru">RU</option>
                  <option value="en">EN</option>
                </select>
                <button className="grv-icon-button" type="button" aria-label="Уведомления">
                  ♡
                </button>
                <div className="grv-profile-button">
                  <span className="grv-profile-avatar">{makeInitials(user?.name)}</span>
                  <span>
                    <strong>{user?.name ?? 'Пользователь'}</strong>
                    <small>{getCompanyLabel(user?.company, user?.role)}</small>
                  </span>
                </div>
              </div>
            </header>
            <Switch>
              <Route path="/login" exact={true}>
                <Redirect to="/" />
              </Route>
              <Route path="/" exact={true}>
                <HomePage />
              </Route>
              <Route path="/customer" exact={true} component={CustomerPage} />
              <Route path="/driver" exact={true} component={DriverPage} />
              <Route path="/operations" exact={true} component={OperationsPage} />
              <Route path="/account" exact={true} component={AccountPage} />
              <Route path="/chat" exact={true} component={ChatPage} />
              <Route path="/ai" exact={true} component={AiPage} />
              <Route path="*">
                <Redirect to="/" />
              </Route>
            </Switch>
          </main>
        </div>
      </IonReactRouter>
    </IonApp>
  );
};

export default DefApp;

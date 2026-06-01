import {
  IonContent,
  IonIcon,
  IonItem,
  IonLabel,
  IonList,
  IonListHeader,
  IonMenu,
  IonMenuToggle,
  IonNote,
} from '@ionic/react';

import { useLocation } from 'react-router-dom';
import {
  briefcaseOutline,
  businessOutline,
  carOutline,
  chatbubbleEllipsesOutline,
  logOutOutline,
  sparklesOutline,
} from 'ionicons/icons';
import { useAuthStore } from '../Store/Store';
import './Menu.css';

interface AppPage {
  url: string;
  iosIcon: string;
  mdIcon: string;
  title: string;
}

const appPages: AppPage[] = [
  {
    title: 'Главная',
    url: '/',
    iosIcon: businessOutline,
    mdIcon: businessOutline
  },
  {
    title: 'Заказчик',
    url: '/customer',
    iosIcon: briefcaseOutline,
    mdIcon: briefcaseOutline
  },
  {
    title: 'Водитель',
    url: '/driver',
    iosIcon: carOutline,
    mdIcon: carOutline
  },
  {
    title: 'Кабинет',
    url: '/account',
    iosIcon: businessOutline,
    mdIcon: businessOutline
  },
  {
    title: 'Чат',
    url: '/chat',
    iosIcon: chatbubbleEllipsesOutline,
    mdIcon: chatbubbleEllipsesOutline
  },
  {
    title: 'AI',
    url: '/ai',
    iosIcon: sparklesOutline,
    mdIcon: sparklesOutline
  }
];

const Menu: React.FC = () => {
  const location = useLocation();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  return (
    <IonMenu contentId="main" type="overlay">
      <IonContent>
        <IonList id="inbox-list">
          <IonListHeader>GruzReis</IonListHeader>
          <IonNote>{user?.name ?? 'Пользователь'}</IonNote>
          {appPages.map((appPage, index) => {
            return (
              <IonMenuToggle key={index} autoHide={false}>
                <IonItem className={location.pathname === appPage.url ? 'selected' : ''} routerLink={appPage.url} routerDirection="none" lines="none" detail={false}>
                  <IonIcon aria-hidden="true" slot="start" ios={appPage.iosIcon} md={appPage.mdIcon} />
                  <IonLabel>{appPage.title}</IonLabel>
                </IonItem>
              </IonMenuToggle>
            );
          })}
          <IonItem lines="none" detail={false} button onClick={logout}>
            <IonIcon aria-hidden="true" slot="start" icon={logOutOutline} />
            <IonLabel>Выйти</IonLabel>
          </IonItem>
        </IonList>
      </IonContent>
    </IonMenu>
  );
};

export default Menu;

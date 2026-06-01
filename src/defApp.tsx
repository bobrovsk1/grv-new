import { IonApp, IonSplitPane } from '@ionic/react';
import { IonReactRouter } from '@ionic/react-router';
import { Redirect, Route, Switch } from 'react-router-dom';
import Menu from './components/Menu';
import AccountPage from './pages/account/AccountPage';
import AiPage from './pages/ai/AiPage';
import ChatPage from './pages/chat/ChatPage';
import CustomerPage from './pages/customer/CustomerPage';
import DriverPage from './pages/driver/DriverPage';
import HomePage from './pages/HomePage';

const DefApp: React.FC = () => {
  return (
    <IonApp>
      <IonReactRouter>
        <IonSplitPane contentId="main">
          <Menu />
          <main id="main">
            <Switch>
            <Route path="/login" exact={true}>
              <Redirect to="/" />
            </Route>
            <Route path="/" exact={true}>
              <HomePage />
            </Route>
            <Route path="/customer" exact={true} component={CustomerPage} />
            <Route path="/driver" exact={true} component={DriverPage} />
            <Route path="/account" exact={true} component={AccountPage} />
            <Route path="/chat" exact={true} component={ChatPage} />
            <Route path="/ai" exact={true} component={AiPage} />
            <Route path="*">
              <Redirect to="/" />
            </Route>
            </Switch>
          </main>
        </IonSplitPane>
      </IonReactRouter>
    </IonApp>
  );
};

export default DefApp;

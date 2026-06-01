import { IonApp, setupIonicReact } from '@ionic/react';
import { useEffect } from 'react';
import { apiConfig } from './api/client';
import Login from './components/Login/Login';
import { useAuthStore } from './Store/Store';
import { useSocket } from './Store/socketStore';
import DefApp from './defApp';

/* Core CSS required for Ionic components to work properly */
import '@ionic/react/css/core.css';

/* Basic CSS for apps built with Ionic */
import '@ionic/react/css/normalize.css';
import '@ionic/react/css/structure.css';
import '@ionic/react/css/typography.css';

/* Optional CSS utils that can be commented out */
import '@ionic/react/css/padding.css';
import '@ionic/react/css/float-elements.css';
import '@ionic/react/css/text-alignment.css';
import '@ionic/react/css/text-transformation.css';
import '@ionic/react/css/flex-utils.css';
import '@ionic/react/css/display.css';

/**
 * Ionic Dark Mode
 * -----------------------------------------------------
 * For more info, please see:
 * https://ionicframework.com/docs/theming/dark-mode
 */

/* import '@ionic/react/css/palettes/dark.always.css'; */
/* import '@ionic/react/css/palettes/dark.class.css'; */

/* Theme variables */
import './theme/variables.css';

setupIonicReact();

const App: React.FC = () => {
  const auth = useAuthStore((state) => state.auth);
  const initCargosListener = useAuthStore((state) => state.initCargosListener);
  const { socket } = useSocket({ autoConnect: !apiConfig.useMockApi });

  useEffect(() => {
    initCargosListener();
  }, [initCargosListener, socket]);

  if (auth) {
    return <DefApp />;
  }

  return (
    <IonApp>  
      <Login />
    </IonApp>
  );
};

export default App;

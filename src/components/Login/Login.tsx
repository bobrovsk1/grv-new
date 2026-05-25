import {
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonPage,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { useEffect, useState } from 'react';
import { useAuthStore } from '../../Store/Store';
import { socketAuth } from '../../Store/socketAuth';
import { useSocket } from '../../Store/socketStore';
import './Login.css';

const Login: React.FC = () => {
  const setAuthData = useAuthStore((state) => state.setAuthData);
  const { connected, on } = useSocket();
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    console.log('[socket] login page connected:', connected);
  }, [connected]);

  useEffect(() => {
    const offConnect = on('connect', () => {
      console.log('[socket] connected');
    });

    const offDisconnect = on('disconnect', (reason) => {
      console.log('[socket] disconnected:', reason);
    });

    const offConnectError = on('connect_error', (error) => {
      console.log('[socket] connect_error:', error);
    });

    return () => {
      offConnect?.();
      offDisconnect?.();
      offConnectError?.();
    };
  }, [on]);

  const handleLogin = async () => {
    if (!phone.trim() || !password.trim()) {
      setError('Введите телефон и пароль');
      return;
    }

    try {
      setLoading(true);
      setError('');

      const { user, token } = await socketAuth.authorization({
        phone: phone.trim(),
        password,
      });

      setAuthData({ user, token });
      console.log('[auth] authorization success:', user);
    } catch (requestError) {
      const message =
        requestError instanceof Error ? requestError.message : 'Ошибка авторизации';
      setError(message);
      console.log('[auth] authorization error:', requestError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>Авторизация</IonTitle>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen className="login-content">
        <div className="login-wrapper">
          <h2>Вход в аккаунт</h2>
          <IonItem>
            <IonLabel position="stacked">Телефон</IonLabel>
            <IonInput
              type="tel"
              placeholder="+79990000000"
              value={phone}
              onIonInput={(event) => setPhone(event.detail.value ?? '')}
            />
          </IonItem>
          <IonItem>
            <IonLabel position="stacked">Пароль</IonLabel>
            <IonInput
              type="password"
              placeholder="Введите пароль"
              value={password}
              onIonInput={(event) => setPassword(event.detail.value ?? '')}
            />
          </IonItem>
          {!!error && <IonText color="danger">{error}</IonText>}
          <IonButton
            expand="block"
            className="login-button"
            onClick={handleLogin}
            disabled={loading}
          >
            Войти
          </IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Login;

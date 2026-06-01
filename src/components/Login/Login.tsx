import {
  IonButton,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonPage,
  IonSegment,
  IonSegmentButton,
  IonText,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { useEffect, useState } from 'react';
import { authorization, check_phone, check_registration, check_sms, save_password } from '../../api';
import { useAuthStore } from '../../Store/Store';
import { useSocket } from '../../Store/socketStore';
import './Login.css';

type AuthMode = 'login' | 'register';

const pickToken = (response: unknown): string | null => {
  if (typeof response !== 'object' || response === null) {
    return null;
  }

  const data = response as Record<string, unknown>;
  const nestedData = data.data;

  if (typeof data.token === 'string' && data.token.trim()) {
    return data.token;
  }

  if (
    typeof nestedData === 'object' &&
    nestedData !== null &&
    typeof (nestedData as Record<string, unknown>).token === 'string'
  ) {
    return (nestedData as Record<string, string>).token;
  }

  return null;
};

const Login: React.FC = () => {
  const setAuthData = useAuthStore((state) => state.setAuthData);
  const { connected, on } = useSocket();
  const [mode, setMode] = useState<AuthMode>('login');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [smsCode, setSmsCode] = useState('');
  const [registrationToken, setRegistrationToken] = useState('');
  const [smsSent, setSmsSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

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

      const { user, token } = await authorization({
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

  const handleModeChange = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError('');
    setSuccess('');
    setSmsCode('');
    setRegistrationToken('');
    setSmsSent(false);
  };

  const handleSendRegistrationCode = async () => {
    if (!phone.trim()) {
      setError('Введите телефон');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      await check_phone({ phone: phone.trim(), type: 0 });

      setSmsSent(true);
      setSuccess('Код отправлен по СМС');
    } catch (requestError) {
      const message =
        requestError instanceof Error ? requestError.message : 'Ошибка отправки кода';
      setError(message);
      console.log('[auth] registration code error:', requestError);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!phone.trim() || !smsCode.trim() || !password.trim()) {
      setError('Введите телефон, код и пароль');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');

      const smsResponse = registrationToken
        ? null
        : await check_sms({ phone: phone.trim(), code: smsCode.trim() });
      const registrationResponse = await check_registration({
        phone: phone.trim(),
        code: smsCode.trim(),
      });
      const token = registrationToken || pickToken(smsResponse) || pickToken(registrationResponse);

      if (!token) {
        throw new Error('Ответ проверки СМС не содержит токен');
      }

      setRegistrationToken(token);
      await save_password({ token, password });

      const { user, token: authToken } = await authorization({
        phone: phone.trim(),
        password,
      });

      setAuthData({ user, token: authToken });
      console.log('[auth] registration success:', user);
    } catch (requestError) {
      const message =
        requestError instanceof Error ? requestError.message : 'Ошибка регистрации';
      setError(message);
      console.log('[auth] registration error:', requestError);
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
          <IonSegment
            value={mode}
            onIonChange={(event) => handleModeChange(event.detail.value as AuthMode)}
          >
            <IonSegmentButton value="login">Вход</IonSegmentButton>
            <IonSegmentButton value="register">Регистрация</IonSegmentButton>
          </IonSegment>

          <h2>{mode === 'login' ? 'Вход в аккаунт' : 'Новый аккаунт'}</h2>
          <IonItem>
            <IonLabel position="stacked">Телефон</IonLabel>
            <IonInput
              type="tel"
              placeholder="+79990000000"
              value={phone}
              onIonInput={(event) => setPhone(event.detail.value ?? '')}
            />
          </IonItem>

          {mode === 'register' && (
            <IonButton
              expand="block"
              fill="outline"
              className="login-button"
              onClick={handleSendRegistrationCode}
              disabled={loading}
            >
              {smsSent ? 'Отправить код еще раз' : 'Получить код'}
            </IonButton>
          )}

          {mode === 'register' && smsSent && (
            <IonItem>
              <IonLabel position="stacked">Код из СМС</IonLabel>
              <IonInput
                type="text"
                inputMode="numeric"
                placeholder="Введите код"
                value={smsCode}
                onIonInput={(event) => setSmsCode(event.detail.value ?? '')}
              />
            </IonItem>
          )}

          {(mode === 'login' || smsSent) && (
            <IonItem>
              <IonLabel position="stacked">Пароль</IonLabel>
              <IonInput
                type="password"
                placeholder="Введите пароль"
                value={password}
                onIonInput={(event) => setPassword(event.detail.value ?? '')}
              />
            </IonItem>
          )}

          {!!error && <IonText color="danger">{error}</IonText>}
          {!!success && <IonText color="success">{success}</IonText>}
          <IonButton
            expand="block"
            className="login-button"
            onClick={mode === 'login' ? handleLogin : handleRegister}
            disabled={loading || (mode === 'register' && !smsSent)}
          >
            {mode === 'login' ? 'Войти' : 'Зарегистрироваться'}
          </IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default Login;

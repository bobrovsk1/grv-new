import { Link } from 'react-router-dom';
import { apiConfig } from '../api/client';
import { useAuthStore } from '../Store/Store';
import { Button, Card, PageFrame, StatusBadge } from '../ui';

const HomePage = () => {
  const user = useAuthStore((state) => state.user);

  return (
    <PageFrame title="GruzReis" subtitle="Рабочий frontend с mock API для проверки сценариев до подключения backend">
      <div className="grv-grid three">
        <Card>
          <h2 className="grv-card-title">Режим API</h2>
          <p>
            <StatusBadge status={apiConfig.useMockApi ? 'pending' : 'done'} />
          </p>
          <p className="grv-muted">{apiConfig.useMockApi ? 'Включены mock-данные' : apiConfig.baseURL}</p>
        </Card>
        <Card>
          <h2 className="grv-card-title">Пользователь</h2>
          <p>{user?.name}</p>
          <p className="grv-muted">{user?.role === 'driver' ? 'Водитель' : 'Заказчик'}</p>
        </Card>
        <Card>
          <h2 className="grv-card-title">Быстрый старт</h2>
          <div className="grv-actions">
            <Link to="/customer">
              <Button>Заказчик</Button>
            </Link>
            <Link to="/driver">
              <Button variant="secondary">Водитель</Button>
            </Link>
          </div>
        </Card>
      </div>
    </PageFrame>
  );
};

export default HomePage;

import { Link } from 'react-router-dom';
import { apiConfig } from '../api/client';
import { useAuthStore } from '../Store/Store';
import { Button, Card, PageFrame, StatusBadge } from '../ui';

const HomePage = () => {
  const user = useAuthStore((state) => state.user);

  return (
    <PageFrame title="Груз в Рейс" subtitle="Платформа для заявок, перевозчиков, логистов и менеджеров">
      <div className="grv-hero-layout">
        <section className="grv-hero-panel">
          <span className="grv-section-kicker">Платформа для грузоперевозок между городами</span>
          <h1>Размещайте грузы, выбирайте перевозчиков и держите сделки под контролем</h1>
          <p>
            Сервис помогает грузовладельцам быстро создать заявку, перевозчикам найти рейс,
            а логистическим компаниям и менеджерам соединять стороны без хаоса в переписках.
          </p>
          <div className="grv-actions">
            <Link to="/customer">
              <Button>Разместить заявку</Button>
            </Link>
            <Link to="/driver">
              <Button variant="secondary">Доска грузов</Button>
            </Link>
            <Link to="/operations">
              <Button variant="secondary">Рабочий стол логиста</Button>
            </Link>
          </div>
        </section>

        <section className="grv-route-preview" aria-label="Карта маршрута">
          <img src="/assets/route-board.svg" alt="" />
          <div className="grv-route-preview-info">
            <span className="grv-badge success">Подбор машин</span>
            <strong>Якутск - Нерюнгри</strong>
            <small>3 отклика · ставка от 145 000 ₽</small>
          </div>
        </section>
      </div>

      <section className="grv-grid three" aria-label="Показатели">
        <article className="grv-metric-card">
          <strong>12 800+</strong>
          <span>перевозчиков в базе</span>
        </article>
        <article className="grv-metric-card">
          <strong>15 мин</strong>
          <span>до первого отклика</span>
        </article>
        <article className="grv-metric-card">
          <strong>1 окно</strong>
          <span>для заявок, чатов и документов</span>
        </article>
      </section>

      <div className="grv-grid three">
        <Card>
          <span className="grv-section-kicker">Роль</span>
          <h2 className="grv-card-title">Грузовладелец</h2>
          <p className="grv-muted">Создает груз, публикует заявку, выбирает отклик, получает документы и счета.</p>
        </Card>
        <Card>
          <span className="grv-section-kicker">Роль</span>
          <h2 className="grv-card-title">Перевозчик</h2>
          <p className="grv-muted">Смотрит доступные грузы, отправляет ставку, ведет рейс и закрывает доставку.</p>
        </Card>
        <Card>
          <span className="grv-section-kicker">Роль</span>
          <h2 className="grv-card-title">Логист / менеджер</h2>
          <p className="grv-muted">Соединяет стороны, контролирует статусы, документы, чат и финансовые действия.</p>
        </Card>
      </div>

      <div className="grv-grid two">
        <Card>
          <h2 className="grv-card-title">Текущий режим</h2>
          <p>
            <StatusBadge status={apiConfig.useMockApi ? 'pending' : 'done'} />
          </p>
          <p className="grv-muted">{apiConfig.useMockApi ? 'Включены mock-данные для проверки сценариев' : apiConfig.baseURL}</p>
        </Card>
        <Card>
          <h2 className="grv-card-title">Пользователь</h2>
          <p>{user?.name}</p>
          <p className="grv-muted">
            {user?.role === 'driver'
              ? 'Перевозчик'
              : user?.role === 'dispatcher'
                ? 'Логистическая компания'
                : user?.role === 'manager'
                  ? 'Менеджер'
                  : 'Грузовладелец'}
          </p>
        </Card>
      </div>
    </PageFrame>
  );
};

export default HomePage;

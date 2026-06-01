import { useEffect, useState } from 'react';
import { Cargo, del_offer, get_cargos, get_work_archives, get_works, set_offer, set_status, Work } from '../../api';
import { useAuthStore } from '../../Store/Store';
import { Button, Card, EmptyState, ErrorBlock, Loader, PageFrame, StatusBadge, Tabs } from '../../ui';

const money = (value: number) => new Intl.NumberFormat('ru-RU').format(value);

const DriverPage = () => {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const [tab, setTab] = useState('available');
  const [cargos, setCargos] = useState<Cargo[]>([]);
  const [works, setWorks] = useState<Work[]>([]);
  const [archives, setArchives] = useState<Work[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const [nextCargos, nextWorks, nextArchives] = await Promise.all([
        get_cargos({ token: token ?? undefined }),
        get_works({ token: token ?? undefined }),
        get_work_archives({ token: token ?? undefined }),
      ]);
      setCargos(nextCargos.filter((cargo) => cargo.status === 'published' || cargo.status === 'offers'));
      setWorks(nextWorks);
      setArchives(nextArchives);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Не удалось загрузить работу');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [token]);

  const sendOffer = async (cargo: Cargo) => {
    await set_offer({
      token: token ?? undefined,
      cargo: cargo.id,
      recipient: user?.id ?? 'u-driver-1',
      price: Math.max(cargo.price - 3000, 0),
    });
    setNotice('Отклик отправлен');
    await load();
  };

  const revokeOffer = async (cargo: Cargo) => {
    await del_offer({ token: token ?? undefined, cargo: cargo.id, recipient: user?.id ?? 'u-driver-1' });
    setNotice('Отклик отозван');
    await load();
  };

  const changeStatus = async (work: Work, status: string) => {
    await set_status({ token: token ?? undefined, order_id: work.order_id, status });
    setNotice('Статус рейса обновлен');
    await load();
  };

  return (
    <PageFrame title="Работа водителя" subtitle="Доступные грузы, отклики, рейсы в работе и архив">
      <div className="grv-actions" style={{ marginBottom: 16 }}>
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: 'available', label: 'Доступные' },
            { value: 'work', label: 'В работе' },
            { value: 'archive', label: 'Архив' },
          ]}
        />
        {notice && <span className="grv-badge success">{notice}</span>}
      </div>

      {loading && <Loader />}
      {error && <ErrorBlock error={error} />}

      {tab === 'available' && !loading && (
        <div className="grv-grid">
          {!cargos.length && <EmptyState title="Доступных грузов нет" />}
          {cargos.map((cargo) => (
            <Card key={cargo.id}>
              <div className="grv-page-header">
                <div>
                  <h2 className="grv-card-title">{cargo.title}</h2>
                  <p className="grv-muted">
                    {cargo.routeFrom} - {cargo.routeTo} · {cargo.pickupDate} · {cargo.cargoType}
                  </p>
                </div>
                <StatusBadge status={cargo.status} />
              </div>
              <div className="grv-grid three">
                <div>
                  <b>{cargo.weightKg} кг</b>
                  <p className="grv-muted">Вес</p>
                </div>
                <div>
                  <b>{money(cargo.price)} ₽</b>
                  <p className="grv-muted">Ставка</p>
                </div>
                <div>
                  <b>{cargo.offers?.length ?? 0}</b>
                  <p className="grv-muted">Откликов</p>
                </div>
              </div>
              <div className="grv-actions">
                <Button onClick={() => sendOffer(cargo)}>Откликнуться</Button>
                <Button variant="secondary" onClick={() => revokeOffer(cargo)}>
                  Отозвать отклик
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'work' && !loading && (
        <div className="grv-grid">
          {!works.length && <EmptyState title="Активных рейсов нет" />}
          {works.map((work) => (
            <Card key={work.id}>
              <div className="grv-page-header">
                <div>
                  <h2 className="grv-card-title">{work.cargo.title}</h2>
                  <p className="grv-muted">
                    {work.cargo.routeFrom} - {work.cargo.routeTo} · {work.nextStep}
                  </p>
                </div>
                <StatusBadge status={work.status} />
              </div>
              <div className="grv-actions">
                <Button variant="secondary" onClick={() => changeStatus(work, 'loading')}>
                  Погрузка
                </Button>
                <Button variant="secondary" onClick={() => changeStatus(work, 'on_way')}>
                  В пути
                </Button>
                <Button onClick={() => changeStatus(work, 'delivered')}>Доставлен</Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {tab === 'archive' && !loading && (
        <div className="grv-grid">
          {!archives.length && <EmptyState title="Архив пуст" />}
          {archives.map((work) => (
            <Card key={work.id}>
              <div className="grv-page-header">
                <div>
                  <h2 className="grv-card-title">{work.cargo.title}</h2>
                  <p className="grv-muted">
                    {work.cargo.routeFrom} - {work.cargo.routeTo}
                  </p>
                </div>
                <StatusBadge status={work.status} />
              </div>
            </Card>
          ))}
        </div>
      )}
    </PageFrame>
  );
};

export default DriverPage;

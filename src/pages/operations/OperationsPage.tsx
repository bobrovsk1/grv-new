import { useEffect, useMemo, useState } from 'react';
import {
  Cargo,
  Chat,
  get_balance,
  get_cargos,
  get_chats,
  get_works,
  set_inv,
  set_offer,
  Work,
} from '../../api';
import { useAuthStore } from '../../Store/Store';
import { Button, Card, EmptyState, ErrorBlock, Input, Loader, PageFrame, StatusBadge, Tabs } from '../../ui';

const money = (value: number) => new Intl.NumberFormat('ru-RU').format(value);

const rolePipelines = [
  {
    title: 'Грузовладелец',
    text: 'Создает заявку, получает отклики и документы по рейсу.',
    badge: 'заявка',
  },
  {
    title: 'Перевозчик',
    text: 'Видит доску грузов, отправляет ставку и ведет рейс по статусам.',
    badge: 'ставка',
  },
  {
    title: 'Логист / менеджер',
    text: 'Сводит стороны, контролирует договоренности, счет и переписку.',
    badge: 'сделка',
  },
];

const OperationsPage = () => {
  const token = useAuthStore((state) => state.token);
  const [tab, setTab] = useState('pipeline');
  const [cargos, setCargos] = useState<Cargo[]>([]);
  const [works, setWorks] = useState<Work[]>([]);
  const [chats, setChats] = useState<Chat[]>([]);
  const [balance, setBalance] = useState(0);
  const [query, setQuery] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const [nextCargos, nextWorks, nextChats, nextBalance] = await Promise.all([
        get_cargos({ token: token ?? undefined }),
        get_works({ token: token ?? undefined }),
        get_chats({ token: token ?? undefined }),
        get_balance({ token: token ?? undefined }),
      ]);
      setCargos(nextCargos);
      setWorks(nextWorks);
      setChats(nextChats);
      setBalance(nextBalance.available);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Не удалось загрузить рабочий стол логиста');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [token]);

  const filteredCargos = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) {
      return cargos;
    }

    return cargos.filter((cargo) =>
      [cargo.title, cargo.routeFrom, cargo.routeTo, cargo.cargoType, cargo.description]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(normalized))
    );
  }, [cargos, query]);

  const connectCargo = async (cargo: Cargo) => {
    await set_offer({
      token: token ?? undefined,
      cargo: cargo.id,
      recipient: 'u-driver-1',
      price: Math.max(cargo.price - 2000, 0),
    });
    await set_inv({ token: token ?? undefined, recipient: 'u-driver-1', cargo: cargo.id });
    setNotice(`Связка по грузу "${cargo.title}" создана: отклик + счет`);
    await load();
  };

  return (
    <PageFrame
      title="Рабочий стол логиста"
      subtitle="Соединяйте грузовладельцев, перевозчиков и менеджеров в одном окне"
      actions={<Button onClick={() => setNotice('Быстрый расчет создан в mock-режиме')}>Быстрый расчет</Button>}
    >
      <div className="grv-grid three">
        <Card>
          <h2 className="grv-card-title">Грузы в работе</h2>
          <div className="grv-kpi">{cargos.length}</div>
          <p className="grv-muted">активные и черновики</p>
        </Card>
        <Card>
          <h2 className="grv-card-title">Рейсы</h2>
          <div className="grv-kpi">{works.length}</div>
          <p className="grv-muted">отклики, погрузка, доставка</p>
        </Card>
        <Card>
          <h2 className="grv-card-title">Баланс площадки</h2>
          <div className="grv-kpi">{money(balance)} ₽</div>
          <p className="grv-muted">mock-финансы для проверки сценариев</p>
        </Card>
      </div>

      <Card>
        <div className="grv-actions" style={{ justifyContent: 'space-between', marginBottom: 14 }}>
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'pipeline', label: 'Сделки' },
              { value: 'roles', label: 'Роли' },
            ]}
          />
          {notice && <span className="grv-badge success">{notice}</span>}
        </div>

        {loading && <Loader />}
        {error && <ErrorBlock error={error} />}

        {!loading && tab === 'pipeline' && (
          <div className="grv-grid">
            <Input label="Поиск по маршруту, грузу или кузову" value={query} onChange={(event) => setQuery(event.target.value)} />
            {!filteredCargos.length && <EmptyState title="Подходящих заявок нет" />}
            {filteredCargos.map((cargo) => (
              <article className="grv-card compact grv-market-row" key={cargo.id}>
                <div>
                  <h3>{cargo.routeFrom} - {cargo.routeTo}</h3>
                  <p className="grv-muted">
                    {cargo.title} · {cargo.pickupDate} · {cargo.cargoType} · {cargo.weightKg} кг
                  </p>
                </div>
                <StatusBadge status={cargo.status} />
                <strong>{money(cargo.price)} ₽</strong>
                <div className="grv-actions">
                  <Button onClick={() => connectCargo(cargo)}>Соединить стороны</Button>
                  <Button variant="secondary" onClick={() => setNotice(`Открыт чат по грузу ${cargo.id}`)}>
                    Чат
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}

        {!loading && tab === 'roles' && (
          <div className="grv-grid three">
            {rolePipelines.map((item) => (
              <Card compact key={item.title}>
                <span className="grv-badge primary">{item.badge}</span>
                <h3 style={{ marginTop: 12 }}>{item.title}</h3>
                <p className="grv-muted">{item.text}</p>
              </Card>
            ))}
            <Card compact>
              <span className="grv-badge success">{chats.length} чата</span>
              <h3 style={{ marginTop: 12 }}>Коммуникации</h3>
              <p className="grv-muted">История сообщений остается привязанной к грузу и получателю.</p>
            </Card>
          </div>
        )}
      </Card>
    </PageFrame>
  );
};

export default OperationsPage;

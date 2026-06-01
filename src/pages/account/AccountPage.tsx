import { useEffect, useState } from 'react';
import {
  Agreement,
  Balance,
  Company,
  create_invoice,
  create_payment_sbp,
  get_agreement,
  get_balance,
  get_company,
  get_passport,
  get_transactions,
  get_transport,
  Passport,
  set_agreement,
  set_company,
  set_passport,
  set_transport,
  Transaction,
  Transport,
} from '../../api';
import { useAuthStore } from '../../Store/Store';
import { Button, Card, ErrorBlock, Input, Loader, PageFrame, StatusBadge } from '../../ui';

const money = (value: number) => new Intl.NumberFormat('ru-RU').format(value);
const getRoleLabel = (role?: string) => {
  if (role === 'driver') return 'Перевозчик';
  if (role === 'dispatcher') return 'Логистическая компания';
  if (role === 'manager') return 'Менеджер';
  return 'Грузовладелец';
};

const AccountPage = () => {
  const token = useAuthStore((state) => state.token);
  const user = useAuthStore((state) => state.user);
  const setAuthData = useAuthStore((state) => state.setAuthData);
  const [balance, setBalance] = useState<Balance | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [passport, setPassportState] = useState<Passport | null>(null);
  const [transport, setTransportState] = useState<Transport | null>(null);
  const [company, setCompanyState] = useState<Company | null>(null);
  const [agreement, setAgreementState] = useState<Agreement | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      const [nextBalance, nextTransactions, nextPassport, nextTransport, nextCompany, nextAgreement] =
        await Promise.all([
          get_balance({ token: token ?? undefined }),
          get_transactions({ token: token ?? undefined }),
          get_passport({ token: token ?? undefined }),
          get_transport({ token: token ?? undefined }),
          get_company({ token: token ?? undefined }),
          get_agreement({ token: token ?? undefined }),
        ]);
      setBalance(nextBalance);
      setTransactions(nextTransactions);
      setPassportState(nextPassport);
      setTransportState(nextTransport);
      setCompanyState(nextCompany);
      setAgreementState(nextAgreement);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Не удалось загрузить кабинет');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [token]);

  const saveProfile = () => {
    if (user && token) {
      setAuthData({ user: { ...user }, token });
      setNotice('Профиль сохранен локально');
    }
  };

  return (
    <PageFrame title="Личный кабинет" subtitle="Профиль, документы, финансы, договор и платежи">
      {loading && <Loader />}
      {error && <ErrorBlock error={error} />}
      {notice && <p className="grv-badge success">{notice}</p>}

      {!loading && (
        <div className="grv-grid two">
          <Card>
            <h2 className="grv-card-title">Профиль</h2>
            <div className="grv-grid">
              <Input label="Имя" value={user?.name ?? ''} readOnly />
              <Input label="Телефон" value={user?.phone ?? ''} readOnly />
              <Input label="Роль" value={getRoleLabel(user?.role)} readOnly />
              <Button onClick={saveProfile}>Сохранить профиль</Button>
            </div>
          </Card>

          <Card>
            <h2 className="grv-card-title">Баланс</h2>
            <div className="grv-grid two">
              <div>
                <div className="grv-kpi">{money(balance?.available ?? 0)} ₽</div>
                <p className="grv-muted">Доступно</p>
              </div>
              <div>
                <div className="grv-kpi">{money(balance?.hold ?? 0)} ₽</div>
                <p className="grv-muted">В холде</p>
              </div>
            </div>
            <div className="grv-actions">
              <Button
                onClick={() =>
                  create_payment_sbp({ amount: 5000, description: 'Пополнение баланса', phone: user?.phone ?? '' }).then(() =>
                    setNotice('Mock СБП-платеж создан')
                  )
                }
              >
                Оплата СБП
              </Button>
              <Button
                variant="secondary"
                onClick={() => create_invoice({ token: token ?? undefined, amount: 25000 }).then(() => setNotice('Mock счет создан'))}
              >
                Счет юрлицу
              </Button>
            </div>
          </Card>

          <Card>
            <h2 className="grv-card-title">Паспорт</h2>
            {passport && (
              <div className="grv-grid">
                <Input label="Серия" value={passport.series} onChange={(event) => setPassportState({ ...passport, series: event.target.value })} />
                <Input label="Номер" value={passport.number} onChange={(event) => setPassportState({ ...passport, number: event.target.value })} />
                <Input label="Кем выдан" value={passport.issuedBy} onChange={(event) => setPassportState({ ...passport, issuedBy: event.target.value })} />
                <Input label="Адрес регистрации" value={passport.registrationAddress} onChange={(event) => setPassportState({ ...passport, registrationAddress: event.target.value })} />
                <Button onClick={() => set_passport({ token: token ?? undefined, ...passport }).then(() => setNotice('Паспорт сохранен'))}>
                  Сохранить паспорт
                </Button>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="grv-card-title">Транспорт</h2>
            {transport && (
              <div className="grv-grid">
                <Input label="Марка" value={transport.brand} onChange={(event) => setTransportState({ ...transport, brand: event.target.value })} />
                <Input label="Модель" value={transport.model} onChange={(event) => setTransportState({ ...transport, model: event.target.value })} />
                <Input label="Госномер" value={transport.plateNumber} onChange={(event) => setTransportState({ ...transport, plateNumber: event.target.value })} />
                <Input label="Кузов" value={transport.bodyType} onChange={(event) => setTransportState({ ...transport, bodyType: event.target.value })} />
                <Button onClick={() => set_transport({ token: token ?? undefined, ...transport }).then(() => setNotice('Транспорт сохранен'))}>
                  Сохранить транспорт
                </Button>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="grv-card-title">Компания</h2>
            {company && (
              <div className="grv-grid">
                <Input label="Название" value={company.name} onChange={(event) => setCompanyState({ ...company, name: event.target.value })} />
                <Input label="ИНН" value={company.inn} onChange={(event) => setCompanyState({ ...company, inn: event.target.value })} />
                <Input label="Адрес" value={company.address} onChange={(event) => setCompanyState({ ...company, address: event.target.value })} />
                <Input label="Расчетный счет" value={company.bankAccount} onChange={(event) => setCompanyState({ ...company, bankAccount: event.target.value })} />
                <Button onClick={() => set_company({ token: token ?? undefined, ...company }).then(() => setNotice('Компания сохранена'))}>
                  Сохранить компанию
                </Button>
              </div>
            )}
          </Card>

          <Card>
            <h2 className="grv-card-title">Договор оферты</h2>
            <p>{agreement?.text}</p>
            <p>
              <StatusBadge status={agreement?.accepted ? 'done' : 'pending'} />
            </p>
            <Button onClick={() => set_agreement({ token: token ?? undefined, data: { accepted: true } }).then(load)}>
              Принять договор
            </Button>
          </Card>

          <Card>
            <h2 className="grv-card-title">История транзакций</h2>
            <table className="grv-table">
              <thead>
                <tr>
                  <th>Дата</th>
                  <th>Операция</th>
                  <th>Сумма</th>
                  <th>Статус</th>
                </tr>
              </thead>
              <tbody>
                {transactions.map((item) => (
                  <tr key={item.id}>
                    <td>{item.date}</td>
                    <td>{item.title}</td>
                    <td>{money(item.amount)} ₽</td>
                    <td>
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}
    </PageFrame>
  );
};

export default AccountPage;

import { useEffect, useMemo, useState } from 'react';
import {
  ai_analyze_cargo,
  cancel_offer,
  Cargo,
  create_invoice,
  del_document,
  get_cargo_archives,
  get_cargos,
  get_inv_pdf,
  get_pdf1,
  publish_cargo,
  set_cargo,
  set_document,
  set_inv,
} from '../../api';
import { useAuthStore } from '../../Store/Store';
import { Button, Card, EmptyState, ErrorBlock, Input, Loader, Modal, PageFrame, StatusBadge, Tabs } from '../../ui';

type CargoForm = {
  title: string;
  routeFrom: string;
  routeTo: string;
  pickupDate: string;
  deliveryDate: string;
  weightKg: string;
  volumeM3: string;
  price: string;
  cargoType: string;
  description: string;
};

const emptyForm: CargoForm = {
  title: '',
  routeFrom: '',
  routeTo: '',
  pickupDate: '',
  deliveryDate: '',
  weightKg: '',
  volumeM3: '',
  price: '',
  cargoType: 'Тент',
  description: '',
};

const toForm = (cargo?: Cargo): CargoForm =>
  cargo
    ? {
        title: cargo.title,
        routeFrom: cargo.routeFrom,
        routeTo: cargo.routeTo,
        pickupDate: cargo.pickupDate,
        deliveryDate: cargo.deliveryDate ?? '',
        weightKg: String(cargo.weightKg),
        volumeM3: String(cargo.volumeM3 ?? ''),
        price: String(cargo.price),
        cargoType: cargo.cargoType,
        description: cargo.description ?? '',
      }
    : { ...emptyForm };

const money = (value: number) => new Intl.NumberFormat('ru-RU').format(value);

const CustomerPage = () => {
  const token = useAuthStore((state) => state.token);
  const [tab, setTab] = useState('active');
  const [cargos, setCargos] = useState<Cargo[]>([]);
  const [archives, setArchives] = useState<Cargo[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [editingCargo, setEditingCargo] = useState<Cargo | null>(null);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [form, setForm] = useState<CargoForm>({ ...emptyForm });

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      const [nextCargos, nextArchives] = await Promise.all([
        get_cargos({ token: token ?? undefined }),
        get_cargo_archives({ token: token ?? undefined }),
      ]);
      setCargos(nextCargos);
      setArchives(nextArchives);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Не удалось загрузить грузы');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, [token]);

  const activeList = useMemo(() => (tab === 'archive' ? archives : cargos), [archives, cargos, tab]);

  const openForm = (cargo?: Cargo) => {
    setEditingCargo(cargo ?? null);
    setForm(toForm(cargo));
    setIsFormOpen(true);
  };

  const closeForm = () => {
    setEditingCargo(null);
    setForm({ ...emptyForm });
    setIsFormOpen(false);
  };

  const saveCargo = async () => {
    try {
      const saved = await set_cargo({
        token: token ?? undefined,
        cargo_id: editingCargo?.id,
        ...form,
        weightKg: Number(form.weightKg),
        volumeM3: Number(form.volumeM3),
        price: Number(form.price),
      });
      setCargos((items) => [saved, ...items.filter((item) => item.id !== saved.id)]);
      setNotice('Груз сохранен');
      closeForm();
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'Не удалось сохранить груз');
    }
  };

  const handlePublish = async (cargo: Cargo) => {
    const published = await publish_cargo({ token: token ?? undefined, cargo_id: cargo.id });
    setCargos((items) => items.map((item) => (item.id === cargo.id ? published : item)));
    setNotice('Груз опубликован');
  };

  const handleDocument = async (cargo: Cargo) => {
    await set_document({ token: token ?? undefined, cargo_id: cargo.id, doc: 'mock-document.pdf' });
    await load();
    setNotice('Документ добавлен');
  };

  const handlePdf = async (cargo: Cargo) => {
    const pdf = await get_pdf1({ token: token ?? undefined, cargo_id: cargo.id });
    setNotice(`Mock PDF готов: ${pdf.fileName}, ${pdf.base64.length} символов base64`);
  };

  const handleInvoicePdf = async (cargo: Cargo) => {
    const pdf = await get_inv_pdf({ token: token ?? undefined, cargo_id: cargo.id, amount: cargo.price });
    setNotice(`Счет PDF готов: ${pdf.fileName}`);
  };

  const handleAnalyze = async (cargo: Cargo) => {
    const result = await ai_analyze_cargo({ cargo, action: 'customer_check' });
    setNotice(result.summary);
  };

  return (
    <PageFrame
      title="Грузы заказчика"
      subtitle="Создание, публикация, документы, отклики и счета"
      actions={<Button onClick={() => openForm()}>Новый груз</Button>}
    >
      <div className="grv-actions" style={{ marginBottom: 16 }}>
        <Tabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: 'active', label: 'Активные' },
            { value: 'archive', label: 'Архив' },
          ]}
        />
        {notice && <span className="grv-badge success">{notice}</span>}
      </div>

      {loading && <Loader />}
      {error && <ErrorBlock error={error} />}
      {!loading && !activeList.length && <EmptyState title="Грузов пока нет" />}

      <div className="grv-grid">
        {activeList.map((cargo) => (
          <Card key={cargo.id}>
            <div className="grv-page-header">
              <div>
                <h2 className="grv-card-title">{cargo.title}</h2>
                <p className="grv-muted">
                  {cargo.routeFrom} - {cargo.routeTo} · {cargo.pickupDate} · {cargo.weightKg} кг
                </p>
              </div>
              <StatusBadge status={cargo.status} />
            </div>
            <p>{cargo.description}</p>
            <div className="grv-grid two">
              <div>
                <b>{money(cargo.price)} ₽</b>
                <p className="grv-muted">Ставка</p>
              </div>
              <div>
                <b>{cargo.offers?.length ?? 0}</b>
                <p className="grv-muted">Откликов</p>
              </div>
            </div>
            {!!cargo.offers?.length && (
              <table className="grv-table">
                <thead>
                  <tr>
                    <th>Водитель</th>
                    <th>Ставка</th>
                    <th>Статус</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {cargo.offers.map((offer) => (
                    <tr key={offer.id}>
                      <td>{offer.driverName}</td>
                      <td>{money(offer.price)} ₽</td>
                      <td>
                        <StatusBadge status={offer.status} />
                      </td>
                      <td>
                        <Button
                          variant="danger"
                          onClick={() =>
                            cancel_offer({ token: token ?? undefined, cargo: cargo.id, recipient: offer.recipient }).then(load)
                          }
                        >
                          Отменить
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
            <div className="grv-actions" style={{ marginTop: 14 }}>
              <Button variant="secondary" onClick={() => openForm(cargo)}>
                Редактировать
              </Button>
              <Button onClick={() => handlePublish(cargo)} disabled={cargo.status === 'published'}>
                Опубликовать
              </Button>
              <Button variant="secondary" onClick={() => set_inv({ token: token ?? undefined, recipient: 'u-driver-1', cargo: cargo.id }).then(() => setNotice('Счет выставлен'))}>
                Выставить счет
              </Button>
              <Button variant="secondary" onClick={() => create_invoice({ token: token ?? undefined, amount: cargo.price, cargo_id: cargo.id }).then(() => setNotice('Счет юрлицу создан'))}>
                Счет юрлицу
              </Button>
              <Button variant="secondary" onClick={() => handleDocument(cargo)}>
                Добавить документ
              </Button>
              <Button variant="secondary" onClick={() => handlePdf(cargo)}>
                PDF заявки
              </Button>
              <Button variant="secondary" onClick={() => handleInvoicePdf(cargo)}>
                PDF счета
              </Button>
              <Button variant="secondary" onClick={() => handleAnalyze(cargo)}>
                AI-анализ
              </Button>
            </div>
            {!!cargo.documents?.length && (
              <div style={{ marginTop: 12 }}>
                {cargo.documents.map((doc) => (
                  <span className="grv-badge" key={doc.id} style={{ marginRight: 8 }}>
                    {doc.name}
                    <button
                      type="button"
                      onClick={() => del_document({ token: token ?? undefined, doc_id: doc.id }).then(load)}
                      style={{ marginLeft: 8, border: 0, background: 'transparent', cursor: 'pointer' }}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </Card>
        ))}
      </div>

      <Modal open={isFormOpen} title={editingCargo ? 'Редактирование груза' : 'Новый груз'} onClose={closeForm}>
        <div className="grv-grid two">
          <Input label="Название" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
          <Input label="Тип кузова" value={form.cargoType} onChange={(event) => setForm({ ...form, cargoType: event.target.value })} />
          <Input label="Откуда" value={form.routeFrom} onChange={(event) => setForm({ ...form, routeFrom: event.target.value })} />
          <Input label="Куда" value={form.routeTo} onChange={(event) => setForm({ ...form, routeTo: event.target.value })} />
          <Input label="Дата погрузки" type="date" value={form.pickupDate} onChange={(event) => setForm({ ...form, pickupDate: event.target.value })} />
          <Input label="Дата доставки" type="date" value={form.deliveryDate} onChange={(event) => setForm({ ...form, deliveryDate: event.target.value })} />
          <Input label="Вес, кг" type="number" value={form.weightKg} onChange={(event) => setForm({ ...form, weightKg: event.target.value })} />
          <Input label="Объем, м3" type="number" value={form.volumeM3} onChange={(event) => setForm({ ...form, volumeM3: event.target.value })} />
          <Input label="Ставка, ₽" type="number" value={form.price} onChange={(event) => setForm({ ...form, price: event.target.value })} />
        </div>
        <div style={{ marginTop: 12 }}>
          <Input label="Описание" textarea value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
        </div>
        <div className="grv-actions" style={{ marginTop: 16 }}>
          <Button onClick={saveCargo}>Сохранить</Button>
          <Button variant="secondary" onClick={closeForm}>
            Отмена
          </Button>
        </div>
      </Modal>
    </PageFrame>
  );
};

export default CustomerPage;

import * as data from './mockData';
import { RequestPayload } from './types';

const state = {
  users: [...data.mockUsers],
  cargos: data.cargos.map((cargo) => ({ ...cargo, offers: [...(cargo.offers ?? [])], documents: [...(cargo.documents ?? [])] })),
  cargoArchives: [...data.cargoArchives],
  works: data.works.map((work) => ({ ...work })),
  workArchives: [...data.workArchives],
  messages: [...data.messages],
  passport: { ...data.passport },
  transport: { ...data.transport },
  company: { ...data.company },
  agreement: { ...data.agreement },
};

const delay = <T>(value: T) =>
  new Promise<T>((resolve) => {
    window.setTimeout(() => resolve(value), 180);
  });

const tokenToUser = (token?: string) =>
  state.users.find((user) => user.token === token) ?? state.users[0];

const requireToken = (payload: RequestPayload) => {
  if (!payload.token) {
    return { success: false, code: 'UNAUTHORIZED', message: 'Требуется token' };
  }

  return null;
};

const makeId = (prefix: string) => `${prefix}-${Date.now()}`;

export const mockRequest = async (methodName: string, payload: RequestPayload = {}) => {
  const tokenError = !['authorization', 'check_registration', 'check_phone', 'check_sms', 'restore_password', 'create_payment_sbp', 'ai_analyze_cargo'].includes(methodName)
    ? requireToken(payload)
    : null;

  if (tokenError) {
    return delay(tokenError);
  }

  switch (methodName) {
    case 'authorization': {
      const phone = String(payload.phone ?? '');
      const user = state.users.find((item) => item.phone === phone) ?? state.users[0];
      return delay({ success: true, data: { user, token: user.token } });
    }

    case 'check_registration':
    case 'check_phone':
    case 'check_sms':
      return delay({ success: true, data: { token: 'mock-registration-token', code: '1111' } });

    case 'save_password':
    case 'restore_password':
      return delay({ success: true, data: { saved: true } });

    case 'get_cargos':
      return delay({ success: true, data: state.cargos });

    case 'get_cargo_archives':
      return delay({ success: true, data: state.cargoArchives });

    case 'set_cargo': {
      const id = String(payload.cargo_id ?? payload.id ?? makeId('cargo'));
      const existingIndex = state.cargos.findIndex((cargo) => cargo.id === id);
      const cargo = {
        id,
        cargo_id: id,
        title: String(payload.title ?? 'Новый груз'),
        routeFrom: String(payload.routeFrom ?? payload.from ?? 'Якутск'),
        routeTo: String(payload.routeTo ?? payload.to ?? 'Нерюнгри'),
        pickupDate: String(payload.pickupDate ?? new Date().toISOString().slice(0, 10)),
        deliveryDate: String(payload.deliveryDate ?? ''),
        weightKg: Number(payload.weightKg ?? 1000),
        volumeM3: Number(payload.volumeM3 ?? 12),
        price: Number(payload.price ?? 50000),
        status: 'draft' as const,
        cargoType: String(payload.cargoType ?? 'Тент'),
        customerId: tokenToUser(payload.token).id,
        description: String(payload.description ?? ''),
        documents: existingIndex >= 0 ? state.cargos[existingIndex].documents : [],
        offers: existingIndex >= 0 ? state.cargos[existingIndex].offers : [],
      };

      if (existingIndex >= 0) {
        state.cargos[existingIndex] = cargo;
      } else {
        state.cargos.unshift(cargo);
      }

      return delay({ success: true, data: cargo });
    }

    case 'publish_cargo': {
      const cargo = state.cargos.find((item) => item.id === payload.cargo_id);
      if (cargo) {
        cargo.status = 'published';
      }
      return delay({ success: true, data: cargo });
    }

    case 'set_document': {
      const cargo = state.cargos.find((item) => item.id === payload.cargo_id);
      const doc = {
        id: makeId('doc'),
        name: String(payload.doc ?? 'Документ.pdf'),
        type: 'application/pdf',
        createdAt: new Date().toISOString(),
      };
      cargo?.documents?.push(doc);
      return delay({ success: true, data: doc });
    }

    case 'del_document':
      state.cargos.forEach((cargo) => {
        cargo.documents = cargo.documents?.filter((doc) => doc.id !== payload.doc_id);
      });
      return delay({ success: true, data: { deleted: true } });

    case 'set_inv':
    case 'create_invoice':
      return delay({ success: true, data: { invoiceId: makeId('inv'), status: 'created', amount: payload.amount ?? 0 } });

    case 'cancel_offer':
    case 'del_offer': {
      state.cargos.forEach((cargo) => {
        cargo.offers = cargo.offers?.map((offer) =>
          offer.cargo === payload.cargo && offer.recipient === payload.recipient
            ? { ...offer, status: 'cancelled' as const }
            : offer
        );
      });
      return delay({ success: true, data: { cancelled: true } });
    }

    case 'get_works':
      return delay({ success: true, data: state.works });

    case 'get_work_archives':
      return delay({ success: true, data: state.workArchives });

    case 'set_offer': {
      const cargoId = String(payload.cargo);
      const offer = {
        id: makeId('offer'),
        cargo: cargoId,
        recipient: String(payload.recipient ?? tokenToUser(payload.token).id),
        driverName: tokenToUser(payload.token).name,
        phone: tokenToUser(payload.token).phone,
        price: Number(payload.price ?? 0),
        status: 'new' as const,
        createdAt: new Date().toISOString(),
      };
      const cargo = state.cargos.find((item) => item.id === cargoId);
      cargo?.offers?.push(offer);
      return delay({ success: true, data: offer });
    }

    case 'set_status': {
      const work = state.works.find((item) => item.order_id === payload.order_id);
      if (work && typeof payload.status === 'string') {
        work.status = payload.status as typeof work.status;
        work.nextStep = 'Статус обновлен';
      }
      return delay({ success: true, data: work });
    }

    case 'get_balance':
      return delay({ success: true, data: data.balance });

    case 'get_transactions':
      return delay({ success: true, data: data.transactions });

    case 'get_agreement':
      return delay({ success: true, data: state.agreement });

    case 'set_agreement':
      state.agreement = { ...state.agreement, accepted: true, acceptedAt: new Date().toISOString() };
      return delay({ success: true, data: state.agreement });

    case 'create_payment_sbp':
      return delay({ success: true, data: { paymentId: makeId('sbp'), qrUrl: 'mock://sbp/qr', status: 'pending' } });

    case 'set_user': {
      const user = tokenToUser(payload.token);
      Object.assign(user, payload);
      return delay({ success: true, data: user });
    }

    case 'set_passport':
      state.passport = { ...state.passport, ...payload };
      return delay({ success: true, data: state.passport });

    case 'get_passport':
      return delay({ success: true, data: state.passport });

    case 'set_transport':
      state.transport = { ...state.transport, ...payload };
      return delay({ success: true, data: state.transport });

    case 'get_transport':
      return delay({ success: true, data: state.transport });

    case 'set_company':
      state.company = { ...state.company, ...payload };
      return delay({ success: true, data: state.company });

    case 'get_company':
      return delay({ success: true, data: state.company });

    case 'get_pdf1':
      return delay({ success: true, data: data.pdfMock(`cargo-${payload.cargo_id ?? 'document'}.pdf`) });

    case 'get_inv_pdf':
      return delay({ success: true, data: data.pdfMock('invoice.pdf') });

    case 'get_chats':
      return delay({ success: true, data: data.chats });

    case 'get_messages':
      return delay({
        success: true,
        data: state.messages.filter(
          (message) => message.cargo === payload.cargo && message.recipient === payload.recipient
        ),
      });

    case 'send_message': {
      const message = {
        id: makeId('msg'),
        cargo: String(payload.cargo),
        recipient: String(payload.recipient),
        author: 'me' as const,
        text: String(payload.text ?? ''),
        createdAt: new Date().toISOString(),
      };
      state.messages.push(message);
      return delay({ success: true, data: message });
    }

    case 'ai_message':
      return delay({
        success: true,
        data: {
          answer: `AI: по запросу "${payload.text ?? ''}" рекомендую уточнить вес, даты погрузки и требования к кузову.`,
        },
      });

    case 'ai_analyze_cargo':
      return delay({
        success: true,
        data: {
          summary: 'Груз выглядит корректно: маршрут заполнен, цена близка к рынку, нужен контроль документов перед публикацией.',
          risk: 'medium',
        },
      });

    default:
      return delay({ success: false, message: `Mock method "${methodName}" is not implemented` });
  }
};

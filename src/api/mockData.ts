import {
  Agreement,
  Balance,
  Cargo,
  Chat,
  Company,
  Message,
  Passport,
  PdfResult,
  Transaction,
  Transport,
  User,
  Work,
} from './types';

export const mockUsers: User[] = [
  {
    id: 'u-customer-1',
    name: 'Анна Морозова',
    phone: '+79990000000',
    email: 'client@gruzreis.test',
    role: 'customer',
    company: 'ООО Север Логистик',
    city: 'Якутск',
    token: 'mock-customer-token',
    user_type: 0,
  },
  {
    id: 'u-driver-1',
    name: 'Илья Никифоров',
    phone: '+79991112233',
    email: 'driver@gruzreis.test',
    role: 'driver',
    city: 'Новосибирск',
    token: 'mock-driver-token',
    user_type: 1,
  },
  {
    id: 'u-dispatcher-1',
    name: 'Мария Соколова',
    phone: '+79992223344',
    email: 'dispatcher@gruzreis.test',
    role: 'dispatcher',
    company: 'ТК Восточный Маршрут',
    city: 'Иркутск',
    token: 'mock-dispatcher-token',
    user_type: 2,
  },
  {
    id: 'u-manager-1',
    name: 'Олег Матвеев',
    phone: '+79993334455',
    email: 'manager@gruzreis.test',
    role: 'manager',
    company: 'Частный логист',
    city: 'Красноярск',
    token: 'mock-manager-token',
    user_type: 3,
  },
];

export const cargos: Cargo[] = [
  {
    id: 'cargo-101',
    cargo_id: 'cargo-101',
    title: 'Пиломатериалы в пачках',
    routeFrom: 'Якутск',
    routeTo: 'Нерюнгри',
    pickupDate: '2026-06-04',
    deliveryDate: '2026-06-06',
    weightKg: 8200,
    volumeM3: 42,
    price: 148000,
    status: 'published',
    cargoType: 'Тент',
    customerId: 'u-customer-1',
    description: 'Погрузка верхняя, нужны ремни и фотофиксация.',
    documents: [
      {
        id: 'doc-1',
        name: 'Заявка на перевозку.pdf',
        type: 'application/pdf',
        createdAt: '2026-05-30T10:00:00.000Z',
      },
    ],
    offers: [
      {
        id: 'offer-1',
        cargo: 'cargo-101',
        recipient: 'u-driver-1',
        driverName: 'Илья Никифоров',
        phone: '+79991112233',
        price: 145000,
        status: 'new',
        createdAt: '2026-06-01T08:30:00.000Z',
      },
    ],
  },
  {
    id: 'cargo-102',
    cargo_id: 'cargo-102',
    title: 'Оборудование на паллетах',
    routeFrom: 'Новосибирск',
    routeTo: 'Красноярск',
    pickupDate: '2026-06-08',
    deliveryDate: '2026-06-10',
    weightKg: 5600,
    volumeM3: 28,
    price: 98000,
    status: 'draft',
    cargoType: 'Фургон',
    customerId: 'u-customer-1',
    description: 'Хрупкий груз, нужна ровная подача машины к складу.',
    documents: [],
    offers: [],
  },
  {
    id: 'cargo-103',
    cargo_id: 'cargo-103',
    title: 'Продукты глубокой заморозки',
    routeFrom: 'Иркутск',
    routeTo: 'Улан-Удэ',
    pickupDate: '2026-06-05',
    deliveryDate: '2026-06-05',
    weightKg: 3100,
    volumeM3: 18,
    price: 72000,
    status: 'offers',
    cargoType: 'Рефрижератор',
    customerId: 'u-customer-1',
    description: 'Температурный режим -18, загрузка утром.',
    documents: [],
    offers: [],
  },
];

export const cargoArchives: Cargo[] = [
  {
    id: 'cargo-090',
    cargo_id: 'cargo-090',
    title: 'Металлопрокат',
    routeFrom: 'Чита',
    routeTo: 'Хабаровск',
    pickupDate: '2026-05-12',
    deliveryDate: '2026-05-15',
    weightKg: 11200,
    volumeM3: 22,
    price: 214000,
    status: 'delivered',
    cargoType: 'Борт',
    customerId: 'u-customer-1',
  },
];

export const works: Work[] = [
  {
    id: 'work-201',
    order_id: 'order-201',
    cargo: {
      ...cargos[0],
      status: 'in_work',
    },
    recipient: 'u-driver-1',
    status: 'loading',
    nextStep: 'Отметить выезд после загрузки',
  },
  {
    id: 'work-202',
    order_id: 'order-202',
    cargo: cargos[2],
    recipient: 'u-driver-1',
    status: 'offer_sent',
    nextStep: 'Дождаться решения заказчика',
  },
];

export const workArchives: Work[] = [
  {
    id: 'work-190',
    order_id: 'order-190',
    cargo: cargoArchives[0],
    recipient: 'u-driver-1',
    status: 'closed',
    nextStep: 'Рейс завершен',
  },
];

export const balance: Balance = {
  available: 186500,
  hold: 24000,
  currency: 'RUB',
};

export const transactions: Transaction[] = [
  {
    id: 'tr-1',
    date: '2026-06-01',
    type: 'income',
    amount: 148000,
    title: 'Оплата рейса cargo-101',
    status: 'pending',
  },
  {
    id: 'tr-2',
    date: '2026-05-28',
    type: 'expense',
    amount: -12000,
    title: 'Комиссия сервиса',
    status: 'done',
  },
  {
    id: 'tr-3',
    date: '2026-05-20',
    type: 'income',
    amount: 214000,
    title: 'Металлопрокат, Чита - Хабаровск',
    status: 'done',
  },
];

export const passport: Passport = {
  series: '9819',
  number: '456789',
  issuedBy: 'МВД по Республике Саха',
  issuedAt: '2019-04-12',
  registrationAddress: 'г. Якутск, ул. Ленина, 10',
};

export const transport: Transport = {
  id: 'truck-1',
  brand: 'КАМАЗ',
  model: '5490',
  plateNumber: 'А123АА14',
  trailerNumber: 'Т777ТТ14',
  capacityKg: 20000,
  bodyType: 'Тент',
};

export const company: Company = {
  name: 'ООО Север Логистик',
  inn: '1435123456',
  kpp: '143501001',
  ogrn: '1201400000000',
  address: '677000, Якутск, ул. Кирова, 18',
  bankAccount: '40702810000000000001',
};

export const agreement: Agreement = {
  accepted: true,
  acceptedAt: '2026-05-12T09:20:00.000Z',
  text: 'Пользователь принимает условия перевозки, оплаты и обмена электронными документами в GruzReis.',
};

export const chats: Chat[] = [
  {
    id: 'chat-1',
    cargo: 'cargo-101',
    recipient: 'u-driver-1',
    title: 'Пиломатериалы: Илья Никифоров',
    lastMessage: 'Буду на загрузке к 10:30',
    updatedAt: '2026-06-01T08:45:00.000Z',
    unread: 1,
  },
  {
    id: 'chat-2',
    cargo: 'cargo-103',
    recipient: 'u-driver-2',
    title: 'Рефрижератор: Сергей Петров',
    lastMessage: 'Готов подтвердить температурный режим',
    updatedAt: '2026-05-31T18:10:00.000Z',
    unread: 0,
  },
];

export const messages: Message[] = [
  {
    id: 'msg-1',
    cargo: 'cargo-101',
    recipient: 'u-driver-1',
    author: 'them',
    text: 'Здравствуйте, могу забрать груз 4 июня.',
    createdAt: '2026-06-01T08:28:00.000Z',
  },
  {
    id: 'msg-2',
    cargo: 'cargo-101',
    recipient: 'u-driver-1',
    author: 'me',
    text: 'Добрый день. Нужен тент и ремни, условия подходят?',
    createdAt: '2026-06-01T08:35:00.000Z',
  },
  {
    id: 'msg-3',
    cargo: 'cargo-101',
    recipient: 'u-driver-1',
    author: 'them',
    text: 'Да, буду на загрузке к 10:30.',
    createdAt: '2026-06-01T08:45:00.000Z',
  },
];

export const pdfMock = (fileName: string): PdfResult => ({
  fileName,
  contentType: 'application/pdf',
  base64: 'JVBERi0xLjQKJcTl8uXrp/Og0MTGCjEgMCBvYmoKPDwvVHlwZS9DYXRhbG9nPj4KZW5kb2JqCnRyYWlsZXIKPDwvUm9vdCAxIDAgUj4+CiUlRU9G',
});

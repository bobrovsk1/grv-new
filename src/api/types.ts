export type ApiSuccess<T> = {
  success: true;
  data: T;
};

export type ApiFailure = {
  success: false;
  message?: string;
  error?: string;
  code?: string;
};

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure;

export type RequestPayload = {
  token?: string;
  [key: string]: unknown;
};

export type Role = 'customer' | 'driver' | 'dispatcher' | 'manager';

export type User = {
  id: string;
  name: string;
  phone: string;
  email?: string;
  role: Role;
  company?: string;
  city?: string;
  token?: string;
  user_type?: number;
  [key: string]: unknown;
};

export type CargoStatus =
  | 'draft'
  | 'published'
  | 'offers'
  | 'in_work'
  | 'delivered'
  | 'cancelled';

export type Cargo = {
  id: string;
  cargo_id?: string;
  title: string;
  routeFrom: string;
  routeTo: string;
  pickupDate: string;
  deliveryDate?: string;
  weightKg: number;
  volumeM3?: number;
  price: number;
  status: CargoStatus;
  cargoType: string;
  customerId: string;
  description?: string;
  documents?: DocumentFile[];
  offers?: Offer[];
};

export type Offer = {
  id: string;
  cargo: string;
  recipient: string;
  driverName: string;
  phone: string;
  price: number;
  status: 'new' | 'accepted' | 'cancelled';
  createdAt: string;
};

export type Work = {
  id: string;
  order_id: string;
  cargo: Cargo;
  recipient: string;
  status: 'offer_sent' | 'loading' | 'on_way' | 'delivered' | 'closed';
  nextStep: string;
};

export type DocumentFile = {
  id: string;
  name: string;
  type: string;
  createdAt: string;
  content?: string;
};

export type Transaction = {
  id: string;
  date: string;
  type: 'income' | 'expense' | 'hold';
  amount: number;
  title: string;
  status: 'done' | 'pending' | 'cancelled';
};

export type Balance = {
  available: number;
  hold: number;
  currency: 'RUB';
};

export type Passport = {
  series: string;
  number: string;
  issuedBy: string;
  issuedAt: string;
  registrationAddress: string;
};

export type Transport = {
  id: string;
  brand: string;
  model: string;
  plateNumber: string;
  trailerNumber: string;
  capacityKg: number;
  bodyType: string;
};

export type Company = {
  name: string;
  inn: string;
  kpp?: string;
  ogrn?: string;
  address: string;
  bankAccount: string;
};

export type Agreement = {
  accepted: boolean;
  acceptedAt?: string;
  text: string;
};

export type Chat = {
  id: string;
  cargo: string;
  recipient: string;
  title: string;
  lastMessage: string;
  updatedAt: string;
  unread: number;
};

export type Message = {
  id: string;
  cargo: string;
  recipient: string;
  author: 'me' | 'them' | 'ai';
  text: string;
  createdAt: string;
};

export type PdfResult = {
  fileName: string;
  contentType: 'application/pdf';
  base64: string;
};

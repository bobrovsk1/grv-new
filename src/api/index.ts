import { request } from './client';
import {
  Agreement,
  Balance,
  Cargo,
  Chat,
  Company,
  Message,
  Passport,
  PdfResult,
  RequestPayload,
  Transaction,
  Transport,
  User,
  Work,
} from './types';

export type {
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
};

export const authorization = (payload: { phone: string; password: string }) =>
  request<{ user: User; token: string }>('authorization', payload);
export const check_registration = (payload: RequestPayload & { phone: string }) =>
  request('check_registration', payload);
export const check_phone = (payload: { phone: string; type: number }) => request('check_phone', payload);
export const check_sms = (payload: { phone: string; code: string }) => request('check_sms', payload);
export const save_password = (payload: { token: string; password: string }) => request('save_password', payload);
export const restore_password = (payload: { phone: string; code: string; password: string }) =>
  request('restore_password', payload);

export const get_cargos = (payload: { token?: string }) => request<Cargo[]>('get_cargos', payload);
export const get_cargo_archives = (payload: { token?: string }) =>
  request<Cargo[]>('get_cargo_archives', payload);
export const set_cargo = (payload: RequestPayload) => request<Cargo>('set_cargo', payload);
export const publish_cargo = (payload: { token?: string; cargo_id: string }) =>
  request<Cargo>('publish_cargo', payload);
export const set_document = (payload: { token?: string; cargo_id: string; doc: unknown }) =>
  request('set_document', payload);
export const del_document = (payload: { token?: string; doc_id: string }) => request('del_document', payload);
export const set_inv = (payload: { token?: string; recipient: string; cargo: string }) =>
  request('set_inv', payload);
export const cancel_offer = (payload: { token?: string; cargo: string; recipient: string }) =>
  request('cancel_offer', payload);

export const get_works = (payload: { token?: string }) => request<Work[]>('get_works', payload);
export const get_work_archives = (payload: { token?: string }) =>
  request<Work[]>('get_work_archives', payload);
export const set_offer = (payload: { token?: string; cargo: string; recipient: string; price?: number }) =>
  request('set_offer', payload);
export const del_offer = (payload: { token?: string; cargo: string; recipient: string }) =>
  request('del_offer', payload);
export const set_status = (payload: { token?: string; order_id: string; status: string }) =>
  request<Work>('set_status', payload);

export const get_balance = (payload: { token?: string }) => request<Balance>('get_balance', payload);
export const get_transactions = (payload: { token?: string }) =>
  request<Transaction[]>('get_transactions', payload);
export const get_agreement = (payload: { token?: string }) => request<Agreement>('get_agreement', payload);
export const set_agreement = (payload: { token?: string; data: unknown }) =>
  request<Agreement>('set_agreement', payload);
export const create_payment_sbp = (payload: { amount: number; description: string; phone: string }) =>
  request('create_payment_sbp', payload);
export const create_invoice = (payload: RequestPayload & { amount: number }) =>
  request('create_invoice', payload);

export const set_user = (payload: RequestPayload) => request<User>('set_user', payload);
export const set_passport = (payload: RequestPayload) => request<Passport>('set_passport', payload);
export const get_passport = (payload: { token?: string }) => request<Passport>('get_passport', payload);
export const set_transport = (payload: RequestPayload) => request<Transport>('set_transport', payload);
export const get_transport = (payload: { token?: string }) => request<Transport>('get_transport', payload);
export const set_company = (payload: RequestPayload) => request<Company>('set_company', payload);
export const get_company = (payload: { token?: string }) => request<Company>('get_company', payload);
export const get_pdf1 = (payload: { token?: string; cargo_id: string }) => request<PdfResult>('get_pdf1', payload);
export const get_inv_pdf = (payload: RequestPayload) => request<PdfResult>('get_inv_pdf', payload);

export const get_chats = (payload: { token?: string }) => request<Chat[]>('get_chats', payload);
export const get_messages = (payload: { token?: string; cargo: string; recipient: string }) =>
  request<Message[]>('get_messages', payload);
export const send_message = (payload: { token?: string; recipient: string; cargo: string; text: string }) =>
  request<Message>('send_message', payload);

export const ai_message = (payload: { token?: string; text: string }) =>
  request<{ answer: string }>('ai_message', payload);
export const ai_analyze_cargo = (payload: { cargo: unknown; action: string }) =>
  request<{ summary: string; risk: string }>('ai_analyze_cargo', payload);

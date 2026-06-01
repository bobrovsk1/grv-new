import { describe, expect, test } from 'vitest';
import {
  authorization,
  get_cargos,
  get_messages,
  publish_cargo,
  send_message,
  set_cargo,
} from './index';

describe('mock api', () => {
  test('authorizes and returns token with user', async () => {
    const result = await authorization({ phone: '+79990000000', password: 'demo' });

    expect(result.token).toBeTruthy();
    expect(result.user.phone).toBe('+79990000000');
  });

  test('creates and publishes cargo', async () => {
    const auth = await authorization({ phone: '+79990000000', password: 'demo' });
    const cargo = await set_cargo({
      token: auth.token,
      title: 'Тестовый груз',
      routeFrom: 'Якутск',
      routeTo: 'Алдан',
      weightKg: 1200,
      price: 40000,
    });

    const published = await publish_cargo({ token: auth.token, cargo_id: cargo.id });
    const cargos = await get_cargos({ token: auth.token });

    expect(published.status).toBe('published');
    expect(cargos.some((item) => item.id === cargo.id)).toBe(true);
  });

  test('appends sent chat message locally', async () => {
    const auth = await authorization({ phone: '+79990000000', password: 'demo' });
    const message = await send_message({
      token: auth.token,
      cargo: 'cargo-101',
      recipient: 'u-driver-1',
      text: 'Проверочное сообщение',
    });
    const messages = await get_messages({
      token: auth.token,
      cargo: 'cargo-101',
      recipient: 'u-driver-1',
    });

    expect(message.text).toBe('Проверочное сообщение');
    expect(messages.some((item) => item.id === message.id)).toBe(true);
  });
});

import { createReadStream } from 'node:fs';
import { expect } from '@playwright/test';
import { studentCredentials } from '../configs/environment.js';

const advertisementEndpoint = '/api/v1/advertisement';

export function isCreateRequest(request) {
  return request.method() === 'POST' && new URL(request.url()).pathname === advertisementEndpoint;
}

export class AdvertisementsApi {
  constructor(request) {
    this.request = request;
  }

  async signIn() {
    const response = await this.request.post('/api/v1/auth/login', { data: studentCredentials() });
    expect(response.status(), 'Статус входа учебного пользователя через API').toBe(200);
    const { token, user } = await response.json();
    this.headers = { Authorization: 'Bearer ' + token };
    this.userId = user.id;
  }

  async create({ title, description, price, quantity, photo }) {
    const response = await this.request.post(advertisementEndpoint, {
      headers: this.headers,
      multipart: { title, description, price, quantity, photos: createReadStream(photo) },
    });
    expect(response.status(), 'Статус создания объявления через API').toBe(201);
    return response.json();
  }

  async removeOwned(id) {
    const options = { headers: this.headers, params: { id } };
    const advertisement = await this.request.get(advertisementEndpoint, options);
    expect(advertisement.status(), 'Статус проверки объявления ' + id).toBe(200);
    const { user_id: ownerId } = await advertisement.json();
    expect(ownerId, 'Владелец объявления ' + id).toBe(this.userId);

    const deleted = await this.request.delete(advertisementEndpoint, options);
    expect(deleted.status(), 'Статус удаления объявления ' + id).toBe(204);
  }
}

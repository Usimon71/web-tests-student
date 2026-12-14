import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { test as base, expect } from '@playwright/test';
import { studentCredentials } from '../configs/environment.js';
import { AdvertisementsApi, isCreateRequest } from '../helpers/advertisementsApi.js';
import { SitePage } from '../pages/sitePage.js';

export function adData() {
  return {
    title: 'Тестовое объявление ' + randomUUID().replaceAll('-', '').slice(0, 20),
    description: 'Объявление для проверки публикации на Testboard.',
    price: 750,
    quantity: 3,
    photo: fileURLToPath(new URL('../assets/test-photo.png', import.meta.url)),
  };
}

export const test = base.extend({
  authedPage: async ({ page }, use) => {
    await new SitePage(page).signIn(studentCredentials());
    await use(page);
  },

  adCleanup: async ({ request }, use) => {
    const api = new AdvertisementsApi(request);
    await api.signIn();
    const creations = [];

    try {
      await use({
        api,
        track(creation) {
          creations.push(creation);
          return creation;
        },
      });
    } finally {
      const results = await Promise.allSettled(creations.map(async creation => {
        const ad = await creation;
        if (ad) {
          await api.removeOwned(ad.id);
        }
      }));
      const errors = results.filter(result => result.status === 'rejected').map(result => result.reason);
      if (errors.length) {
        throw new AggregateError(errors, 'Не удалось очистить тестовые объявления');
      }
    }
  },

  seedAd: async ({ adCleanup }, use) => {
    await use(() => adCleanup.track(adCleanup.api.create(adData())));
  },

  publication: async ({ authedPage, adCleanup }, use) => {
    const submissions = [];
    const record = request => {
      if (isCreateRequest(request)) {
        submissions.push(adCleanup.track(request.response().then(response =>
          response?.status() === 201 ? response.json() : undefined
        )));
      }
    };
    authedPage.on('request', record);
    try {
      await use({
        submissions,
        async firstId() {
          expect(submissions, 'Запросы на публикацию объявления').toHaveLength(1);
          const ad = await submissions[0];
          expect(ad?.id, 'ID опубликованного объявления').toBeTruthy();
          return ad.id;
        },
      });
    } finally {
      authedPage.off('request', record);
    }
  },
});

export { expect };

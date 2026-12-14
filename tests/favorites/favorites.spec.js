import { expect, test } from '../../fixtures/test.js';
import { adPath, AdsPage } from '../../pages/adsPage.js';

test('У нового гостя избранное пусто', async ({ page }) => {
  const ads = new AdsPage(page);
  await ads.openCatalog();
  await ads.openFavorites();

  await expect(ads.favoritesTitle).toHaveText('Избранное');
  await expect(ads.emptyFavorites).toBeVisible();
  await expect(ads.cards).toHaveCount(0);
});

test('Гость добавляет объявление в избранное из каталога', async ({ page, seedAd }) => {
  const ad = await seedAd();
  const ads = new AdsPage(page);
  await ads.openCatalog();
  await ads.addFromCatalog(ad.title);
  await expect(ads.card(ad.title).heart).toHaveAttribute('aria-pressed', 'true');

  await ads.openFavorites();
  const card = ads.card(ad.title);
  await expect(card.title).toHaveText(ad.title);
  await expect(card.link).toHaveAttribute('href', adPath(ad.id));
});

test('Избранное сохраняется после перезагрузки', async ({ page, seedAd }) => {
  const ad = await seedAd();
  const ads = new AdsPage(page);
  await ads.openCatalog();
  await ads.addFromCatalog(ad.title);
  await expect(ads.card(ad.title).heart).toHaveAttribute('aria-pressed', 'true');
  await ads.openFavorites();
  await expect(ads.card(ad.title).title).toHaveText(ad.title);

  await page.reload();
  await expect(ads.favoritesTitle).toHaveText('Избранное');
  await expect(ads.card(ad.title).title).toHaveText(ad.title);
  await expect(ads.card(ad.title).heart).toHaveAttribute('aria-pressed', 'true');
});

test('Гость удаляет объявление из избранного', async ({ page, seedAd }) => {
  const ad = await seedAd();
  const ads = new AdsPage(page);
  await ads.openCatalog();
  await ads.addFromCatalog(ad.title);
  await expect(ads.card(ad.title).heart).toHaveAttribute('aria-pressed', 'true');

  await ads.openFavorites();
  await ads.card(ad.title).toggleFavorite();
  await expect(ads.card(ad.title).title).toHaveCount(0);
  await expect(ads.emptyFavorites).toBeVisible();
  await expect(ads.cards).toHaveCount(0);

  await ads.openCatalog();
  await ads.searchCatalog(ad.title);
  await expect(ads.card(ad.title).heart).toHaveAttribute('aria-pressed', 'false');
});

test('Поиск без совпадений скрывает карточки до очистки поля', async ({ page, seedAd }) => {
  const first = await seedAd();
  const second = await seedAd();
  const ads = new AdsPage(page);
  await ads.openCatalog();
  for (const ad of [first, second]) {
    await ads.addFromCatalog(ad.title);
    await expect(ads.card(ad.title).heart).toHaveAttribute('aria-pressed', 'true');
  }

  await ads.openFavorites();
  await expect(ads.cards).toHaveCount(2);
  await ads.searchFavorites('несуществующееслово');
  await expect(ads.cards).toHaveCount(0);
  await expect(ads.emptyFavorites).toBeVisible();

  await ads.searchFavorites('');
  await expect(ads.cards).toHaveCount(2);
  for (const ad of [first, second]) {
    await expect(ads.card(ad.title).title).toHaveText(ad.title);
    await expect(ads.card(ad.title).heart).toHaveAttribute('aria-pressed', 'true');
  }
});

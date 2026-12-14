import { adData, expect, test } from '../../fixtures/test.js';
import { adPath, AdsPage } from '../../pages/adsPage.js';
import { CreateAdPage } from '../../pages/createAdPage.js';
import { SitePage } from '../../pages/sitePage.js';

test('Публикация видна в профиле, поиске и карточке', async ({ authedPage, publication }) => {
  const ad = adData();
  const form = new CreateAdPage(authedPage);
  const site = new SitePage(authedPage);
  const ads = new AdsPage(authedPage);

  await form.open();
  await form.fill(ad);
  await form.submit();

  await expect(authedPage).toHaveURL(/\/my\/advertisements$/);
  const id = await publication.firstId();
  await site.openMyAds();
  await expect(site.myAdsTitle).toHaveText('Мои объявления');
  await expect(site.myAdsTitles.filter({ hasText: new RegExp('^' + ad.title + '$') })).toHaveText(ad.title);

  await ads.openCatalog();
  await ads.searchCatalog(ad.title);
  const card = ads.card(ad.title);
  await expect(card.title).toHaveText(ad.title);
  await expect(card.link).toHaveAttribute('href', adPath(id));

  await card.open();
  const details = ads.details(ad.title);
  await expect(details.title).toHaveText(ad.title);
  await expect(details.description).toHaveText(ad.description);
  await expect(details.price).toHaveText(ad.price.toLocaleString('ru-RU') + ' ₽');
  await expect(details.quantity).toHaveText('В наличии ' + ad.quantity + ' шт.');
  await expect(details.photo).toBeVisible();
  await expect.poll(() => details.photo.evaluate(img => img.naturalWidth)).toBeGreaterThan(0);
});

test('Пустая форма показывает три обязательных поля', async ({ authedPage, publication }) => {
  const form = new CreateAdPage(authedPage);
  await form.open();
  await form.submit();

  await expect(form.form).toBeVisible();
  await expect(form.error('title')).toHaveText('Введите название объявления');
  await expect(form.error('description')).toHaveText('Добавьте описание');
  await expect(form.error('photo')).toHaveText('Загрузите хотя бы одну фотографию');
  expect(publication.submissions, 'Запросы на создание объявления').toHaveLength(0);
});

for (const { field, value, message } of [
  { field: 'price', value: 1_000_001, message: 'Цена не должна превышать 1 000 000 ₽' },
  { field: 'quantity', value: 101, message: 'Количество не должно превышать 100' },
]) {
  test(message, async ({ authedPage, publication }) => {
    const ad = { ...adData(), [field]: value };
    const form = new CreateAdPage(authedPage);
    await form.open();
    await form.fill(ad);
    await form.submit();

    await expect(form.error(field)).toHaveText(message);
    await expect(form.form).toBeVisible();
    await expect(form.title).toHaveValue(ad.title);
    await expect(form.description).toHaveValue(ad.description);
    await expect(form.price).toHaveValue(String(ad.price));
    await expect(form.quantity).toHaveValue(String(ad.quantity));
    await expect(form.photoPreview).toBeVisible();
    expect(publication.submissions, 'Запросы на создание объявления').toHaveLength(0);
  });
}

test('Гостя со страницы публикации переводят на вход', async ({ page }) => {
  await new CreateAdPage(page).open();

  await expect(page).toHaveURL(/\/auth\/login(?:\?|$)/);
  await expect(new SitePage(page).loginHeading).toBeVisible();
});

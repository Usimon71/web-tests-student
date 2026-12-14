class AdCard {
  constructor(card) {
    this.title = card.getByTestId('ad-card-title');
    this.link = card.getByRole('link');
    this.heart = card.getByTestId('favorite-button');
  }

  async toggleFavorite() {
    await this.heart.click();
  }

  async open() {
    await this.link.click();
  }
}

export function adPath(id) {
  return '/advertisements/' + id;
}

export class AdsPage {
  constructor(page) {
    this.page = page;
    this.cards = page.getByTestId('advertisement-card').or(page.getByTestId('advertisement-row'));
    this.favoritesTitle = page.getByTestId('favorites-title');
    this.emptyFavorites = page.getByText('В избранном пока пусто', { exact: true });
  }

  async openCatalog() {
    await this.page.goto('/');
  }

  async openFavorites() {
    await this.page.getByTestId('favorites-link-guest').click();
    await this.favoritesTitle.waitFor();
  }

  async searchCatalog(title) {
    await this.page.getByTestId('search-input').fill(title);
  }

  async addFromCatalog(title) {
    await this.searchCatalog(title);
    await this.card(title).toggleFavorite();
  }

  async searchFavorites(title) {
    await this.page.getByTestId('favorites-search').fill(title);
  }

  card(title) {
    return new AdCard(this.cards.filter({
      has: this.page.getByText(title, { exact: true }),
    }));
  }

  details(title) {
    const details = this.page.getByTestId('ad-detail-page');
    return {
      title: details.getByTestId('ad-title'),
      description: details.getByTestId('ad-description'),
      price: details.getByTestId('ad-price'),
      quantity: details.getByTestId('ad-quantity'),
      photo: details.getByRole('img', { name: title + ' - фото 1', exact: true }),
    };
  }
}

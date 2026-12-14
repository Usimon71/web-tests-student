export class CreateAdPage {
  constructor(page) {
    this.page = page;
    this.form = page.getByTestId('create-ad-form');
    this.title = this.form.getByTestId('title-input');
    this.description = this.form.getByTestId('description-input');
    this.price = this.form.getByTestId('price-input');
    this.quantity = this.form.getByTestId('quantity-input');
    this.photoPreview = this.form.getByTestId('new-photo-preview-0');
  }

  async open() {
    await this.page.goto('/advertisements/create');
  }

  async fill({ title, description, price, quantity, photo }) {
    await this.title.fill(title);
    await this.description.fill(description);
    await this.price.fill(String(price));
    await this.form.getByTestId('quantity-toggle').click();
    await this.quantity.fill(String(quantity));
    await this.form.getByTestId('photo-input').setInputFiles(photo);
  }

  error(field) {
    return this.form.getByTestId(field + '-error');
  }

  async submit() {
    await this.form.getByTestId('submit-button').click();
  }
}

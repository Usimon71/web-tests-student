export class SitePage {
  constructor(page) {
    this.page = page;
    this.loginHeading = page.getByRole('heading', { name: 'Вход в аккаунт', exact: true });
    this.userMenu = page.getByTestId('user-menu-button');
    this.myAdsTitle = page.getByTestId('my-ads-title');
    this.myAdsTitles = page.getByTestId('my-ad-card-title');
  }

  async signIn({ email, password }) {
    await this.page.goto('/');
    await this.page.getByTestId('login-button-desktop').click();
    await this.page.getByTestId('email-input').fill(email);
    await this.page.getByTestId('password-input').fill(password);
    await this.page.getByTestId('login-submit-button').click();
    await this.userMenu.waitFor();
  }

  async openMyAds() {
    await this.userMenu.click();
    await this.page.getByTestId('my-ads-dropdown-link').click();
  }
}

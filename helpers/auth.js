import { expect } from "@playwright/test";
import { waitForLoadingToDisappear } from './ui';

export const authLocators = {
    userProfileButton: 'span[data-item-marker="userProfileButton"]',
    yourAccountButton: 'li[data-item-marker="Ваш профиль"]',
    vkladkaSysSettings: 'ul[id="UserProfilePageTabsTabPanel-tabpanel-items"] li[data-item-index="3"]',
    defaultSettingsbutton: 'span[data-item-marker="DefaultSettings"]',
    yesButtton: 'span[data-item-marker="Да"]',
    closeButton: 'span[data-item-marker="Закрыть"]',
    workSpaceSme: 'div[aria-label="SME"]',
    brandsInSme: 'div[aria-label="SME"] ~ div li[aria-label="Бренды"]',
    restaurantInSme: 'div[aria-label="SME"] ~ div li[aria-label="Точки"]',
    workSpaceB2b: 'div[aria-label="B2B"]',
    contactInB2b: 'div[aria-label="B2B"] ~ div li[aria-label="Контакты"]',
    contragentInB2B: 'div[aria-label="B2B"] ~ div li[aria-label="Контрагенты"]',
    accountName : '[data-item-marker="AccountName"]',
    exitBtn: '[data-item-marker="Выход"]',
    dealInB2b: 'div[aria-label="B2B"] ~ div li[aria-label="Сделки"]',
    adminWorkspace: '.nav-menu__workplace-item.nav-menu__item :text-is("Администратор")',
    constructorActions: '.nav-menu__item-title:text-is("Конструктор действий")',
};

/**
 * Выполняет вход в систему под указанным пользователем.
 * @param {import('playwright').Page} page - объект страницы Playwright.
 * @param {Object} userCredentials - данные пользователя.
 * @param {string} userCredentials.login - логин пользователя.
 * @param {string} userCredentials.password - пароль пользователя.
 */
export async function loginAsUser(page, userCredentials){
    await page.goto('/Login/Login.html');
    await page.locator('#loginEdit-el').click();
    await page.locator('#loginEdit-el').fill(userCredentials.login);
    await page.locator('#passwordEdit-el').click();
    await page.locator('#passwordEdit-el').fill(userCredentials.password);
    await page.locator('#t-comp14-textEl').click();
    await expect(page.locator(authLocators.userProfileButton)).toBeVisible();
}

/**
 * Выполняет выход текущего пользователя из системы.
 * @param {import('playwright').Page} page - объект страницы Playwright.
 */
export async function logoutAsUser(page){
    await page.locator(authLocators.userProfileButton).click();
    await page.locator(authLocators.exitBtn).click();
    await expect(page.locator('#loginEdit-el')).toBeVisible();
}

/**
 * Сбрасывает настройки пользователя до стандартных.
 * @param {import('playwright').Page} page - объект страницы Playwright.
 * @param {boolean} needFio - если true, возвращает ФИО пользователя из заголовка профиля.
 * @returns {Promise<string>} ФИО пользователя (если needFio === true, иначе пустая строка).
 */
export async function resetUserDefaultSettings(page, needFio) {
    await page.locator(authLocators.userProfileButton).dblclick();
    await page.locator(authLocators.yourAccountButton).click();
    const profileName = page.locator(authLocators.accountName);
    if (needFio) await expect(profileName).toHaveText(/\S/);
    const fio = needFio ? (await profileName.innerText()).trim() : '';
    await expect(page.locator(authLocators.vkladkaSysSettings)).toBeVisible();
    await page.locator(authLocators.vkladkaSysSettings).click();
    await expect(page.locator(authLocators.defaultSettingsbutton)).toBeVisible();
    await page.locator(authLocators.defaultSettingsbutton).click();
    await page.locator(authLocators.yesButtton).click();
    await page.locator(authLocators.closeButton).click();
    await expect(page.locator(authLocators.closeButton)).toBeHidden();
    return fio;
}

/**
 * Переключает рабочий стол и открывает указанный реестр.
 * @param {import('playwright').Page} page - объект страницы Playwright.
 * @param {string} workspaseNamelocator - локатор для выбора рабочего стола.
 * @param {string} reestrInWorkSpaceLocator - локатор для выбора раздела в реестре.
 */
export async function goToWorkspace(page, workspaseNamelocator, reestrInWorkSpaceLocator) {
    const isReestrVisible = await page.locator(reestrInWorkSpaceLocator).isVisible();
    if (isReestrVisible) {
        await page.locator(reestrInWorkSpaceLocator).click({timeout: 10000} );
    }
    else if (workspaseNamelocator) {
        await page.locator(workspaseNamelocator).click();
        await page.locator(reestrInWorkSpaceLocator).click();
    }
    else {
        throw new Error(`Не удалось открыть реестр: воркспейс не задан, а реестр не виден. Локатор реестра: ${reestrInWorkSpaceLocator}`);
    }
    await waitForLoadingToDisappear(page);
}

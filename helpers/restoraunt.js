import { fillAnyField } from './common';
import { dealsLocators } from "./deals";

export const restLocators = {
    closeBtn: '[data-item-marker="CloseButton"]',
    statusActivate: '[data-item-marker="Активирован"]',
};

/**
 * Заполняет карточку ресторана (точки) данными из переданного объекта.
 * Использует fillField для текстовых полей, selectDropdownValue для выпадающих списков
 * и searchInModal для lookup-полей.
 *
 * @param {import('playwright').Page} page - объект страницы Playwright.
 * @param {Object} restaurantData - объект с данными ресторана.
 * @returns {Promise<void>}
 */
export async function createRestaurantFromDeal(page, restaurantData) {
    await page.locator(dealsLocators.addRestorantBtn).click();
    for (const [fieldName, value] of Object.entries(restaurantData)) {
        if (fieldName ==='Внешний идентификатор контента') {continue}
        await fillAnyField(page,fieldName, value);
    }
    await page.getByText('Сохранить').click();
}

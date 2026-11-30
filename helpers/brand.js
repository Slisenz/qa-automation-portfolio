import { fillAnyField } from './common';

export const brandsLocators = {
    addBrand: '[data-item-marker="SeparateModeAddRecordButton"]',
    saveBtn: '[data-item-marker="SaveButton"]',
};

/**
 * Открывает карточку нового бренда, заполняет переданные поля и сохраняет запись.
 * @param {import('@playwright/test').Page} page - Страница Playwright.
 * @param {Record<string, string>} brandData - Значения полей по их подписям в карточке бренда.
 * @returns {Promise<void>}
 */
export async function createBrand (page, brandData) {
    await page.locator(brandsLocators.addBrand).click();
    for (const [fieldName, value] of Object.entries(brandData)) {
        await fillAnyField(page,fieldName, value);
    }
    await page.locator(brandsLocators.saveBtn).click();
    await page.waitForLoadState('load');
}

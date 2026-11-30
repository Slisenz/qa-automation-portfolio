import { clickTabByText, fillAnyField, selectDropdownValue, verifyStageChanged, waitForLoadingToDisappear } from './common';
import { dealsLocators } from "./deals";

/**
 * Заполняет открытую карточку договора, переводит договор в стадию «Активен» и считывает заголовок карточки.
 * @param {import('@playwright/test').Page} page - Страница Playwright.
 * @param {Record<string, string>} contractData - Значения полей по их подписям в карточке договора.
 * @returns {Promise<?string>} Номер договора.
 */
export async function createContract(page, contractData) {
    for (const [fieldName, value] of Object.entries(contractData)) {
        await fillContractData(page, fieldName, value);
    }
    await page.locator(dealsLocators.saveBtn).click();
    await waitForLoadingToDisappear(page);
    await activateContract(page);
    return page.locator('.page-header-container label[data-item-marker="Договор"]').textContent();
}

export async function createContractFromOpportunity(page, contractData) {
    await page.getByText('Действия').click();
    await page.getByText('Создать договор').click();
    await fillAnyField(page, 'Коммерческий договор', 'Договор');
    await page.locator('[data-item-marker="CreateButton"]').click();
    let numContract;
    numContract = await createContract(page, contractData);
    await waitForLoadingToDisappear(page);
    await page.getByText('Закрыть').first().click();
    return numContract;
}

export async function checkAndFillOwner(page, contactName) {
    const ownerLocator = page.locator('[id="ContactPageV2SmLeadershipLookupEdit-wrap"]');
    const ownerName = await ownerLocator.innerText();
    if (ownerName !== contactName){
        await ownerLocator.click();
        await selectDropdownValue(page, '[data-item-marker*="Руководитель"] input', contactName);
        await page.getByText('Сохранить').click();
    }
}

/**
 * Заполняет поле договора. Перед вводом ссылки на подписание сохраняет карточку, а условия договора и вид расчёта выбирает из списков.
 * @param {import('@playwright/test').Page} page - Страница Playwright.
 * @param {string} fieldName - Точная подпись поля договора.
 * @param {string} value - Значение для ввода или выбора.
 * @returns {Promise<void>}
 */
export async function fillContractData(page, fieldName, value) {
    if (fieldName === 'Ссылка на подписание'){
        await page.getByText('Сохранить').click();
        await waitForLoadingToDisappear(page);
    }
    if (fieldName === 'Коммерческий договор действует по условиям' || fieldName === 'Вид расчета'){
        await selectDropdownValue(page, page.locator(`[data-item-marker*="${fieldName}"] input`), value );
        return;
    }
    await fillAnyField(page,fieldName, value);
}

/**
 * Переводит договор через стадии «Обсуждение условий» и «Заключение» в стадию «Активен» и выбирает одноимённый пункт меню.
 * @param {import('@playwright/test').Page} page - Страница Playwright.
 * @returns {Promise<void>}
 */
export async function activateContract(page) {
    await clickTabByText(page, 'Обсуждение условий');
    await waitForLoadingToDisappear(page);
    await verifyStageChanged(page, false,'Обсуждение условий');
    await clickTabByText(page, 'Заключение');
    await waitForLoadingToDisappear(page);
    await verifyStageChanged(page, false,'Заключение');
    await clickTabByText(page, 'Активен');
    try {
        await page.locator('li.menu-item[data-item-marker="Активен"]').click({timeout: 3000});
    } catch (e){
        const stage = await page.locator('[class*="stage-item stage-not-passed stage-enabled"]')
        const text = await stage.textContent();
        switch (text) {
            case 'Заключение':
                await clickTabByText(page, 'Заключение');
            case 'Активен':
                await clickTabByText(page, 'Активен');
                page.locator('li.menu-item[data-item-marker="Активен"]').click({timeout: 3000});
        }

    }

}

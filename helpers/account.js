import { changeAnyFieldInRegister, clearAllFilters, clickTabByText, fillAnyField, fillField, fillFieldByType, getRandomIndex, openRecord, selectDropdownValue, waitForLoadingToDisappear } from './common';
import { fastFilter } from "./auth";
import env from "./env";

export const pageAccountLocator = {
    addBtn: '//*[@data-item-marker="SeparateModeAddRecordButton"]',
};

export const newMiniPageAccount = {
    innField: '//*[@data-item-marker="SmINN ИНН"]//input',
    kppField: '//*[@data-item-marker="SmKPP КПП"]//input',
    saveBtn: '//*[@data-item-marker="SaveEditButton"]',
};

export const accountEditPage = {
    taxType: '//*[contains(@data-item-marker, "Тип налогообложения")]//input',
    promoAccounting: '//*[contains(@data-item-marker, "Учет извинительных промо")]//input',
    idCompany: '//*[contains(@data-item-marker, "ID компании")]//input',
    segmentManual: '//*[contains(@data-item-marker, "Сегмент (ручной)")]//input',
};

export const taxType = ["ЕНВД", "ЕСХН", "НПД", "ОСНО", "ОСНО (без НДС)", "ПСН", "СРП", "УСН"];

export const promoAccounting = ["Да + 1000", "Да без 1000", "Не используется", "Нет", "Нет + 1000"];

export const segmentManual = ["HoReCa", "Оптовая и розничная торговля", "Остальное"];

/**
 * Создает контрагента из реестра по заранее заданным параметрам
 *
 * @returns {Promise<void>}
 */
export async function createAccountFromRegister(page) {
    await page.locator(pageAccountLocator.addBtn).click();
    await page.locator(newMiniPageAccount.innField).click();
    await page.locator(newMiniPageAccount.innField).fill(env.variables.contragentInn);
    await page.locator(newMiniPageAccount.kppField).click();
    await page.locator(newMiniPageAccount.kppField).fill(env.variables.contragentKpp);
    await page.locator(newMiniPageAccount.saveBtn).click();
}

/**
 * Переименовывает исходного контрагента в реестре и освобождает его ИНН, затем создаёт запись с исходным ИНН и открывает переименованную карточку для заполнения.
 * @param {import('@playwright/test').Page} page - Страница Playwright.
 * @param {Object} accountData - Данные контрагента.
 * @param {string} accountData.inn - Новый ИНН исходной записи.
 * @param {string} accountData.name - Новое название исходной записи.
 * @returns {Promise<void>}
 */
export async function createNewAccount(page, accountData) {
    await fastFilter(page, 'ИНН', env.variables.contragentInn);
    await changeAnyFieldInRegister(page, [env.variables.contragentName], 'ИНН', accountData.inn);
    await changeAnyFieldInRegister(page, [env.variables.contragentName], 'Название', accountData.name);
    await createAccountFromRegister(page);
    await page.waitForLoadState("networkidle");
    await page.locator('[data-item-marker="ReloadButton"]').click();
    await clearAllFilters(page);
    await fastFilter(page, 'Название', accountData.name)
    await openRecord(page, accountData.name);
    await fillAccountData(page, accountData);
}

function getDetailTab(title) {
    switch (title) {
        case 'Реквизиты':
        case 'Средства связи':
        case 'Адреса':
            return 'main';
        case 'Бренды':
        case 'Договор':
            return 'other';
        default:
            return 'main';
    }
}

/**
 * Заполняет все основные и дополнительные данные контрагента:
 * – тип налогообложения, учёт извинительных промо, ID компании, сегмент,
 * – реквизиты, средства связи, адреса,
 * – бренды и договоры.
 *
 * @param {import('playwright').Page} page - объект страницы Playwright.
 * @param {Object} accountData - данные контрагента (банк, БИК, счёт, телефон, адрес и т.д.).
 * @returns {Promise<void>}
 */
export async function fillAccountData(page, accountData) {
    const taxTypeName = taxType[getRandomIndex(taxType)];
    await selectDropdownValue(page, accountEditPage.taxType, taxTypeName);
    const promoAccountingName = promoAccounting[getRandomIndex(promoAccounting)];
    await selectDropdownValue(page, accountEditPage.promoAccounting, promoAccountingName);
    await fillField(page, page.locator(accountEditPage.idCompany),String(Date.now()).slice(-5));
    const segmentManualName = segmentManual[getRandomIndex(segmentManual)];
    await selectDropdownValue(page, accountEditPage.segmentManual, segmentManualName);
    await fillAnyField(page, 'Проверка ЕГРЮЛ/ЕГРИП пройдена', 'Да');
    await page.getByText('Сохранить').click();
    // 1. Детали основной вкладки
    for (const { title, fields } of accountData.details) {
        if (getDetailTab(title) !== 'main') continue;
        await createDetailRecord(page, title, fields);
    }
    await clickTabByText(page, 'Связи');

    for (const { title, fields } of accountData.details) {
        if (getDetailTab(title) !== 'other') continue;
        await createDetailRecord(page, title, fields);
    }
}

/**
 * Формирует тестовый номер расчётного счёта из фиксированного префикса и текущего времени в миллисекундах.
 * @returns {string} Тестовый номер расчётного счёта.
 */
export function generatePaymentData() {
    const date = Date.now();
    return '4080200' + date;
}

/**
 * Создаёт запись в детали карточки: жмёт «+», заполняет поля, сохраняет.
 *
 * @param {import('playwright').Page} page - Объект страницы Playwright.
 * @param {string} detailTitle - Заголовок детали (например, «Средства связи»).
 * @param {Object.<string, string|number|boolean|undefined>} fields - Поля для заполнения: { маркер: значение }.
 * @returns {Promise<void>}
 */
export async function createDetailRecord(page, detailTitle, fields) {
    const detail = page.locator(`[data-item-marker='${detailTitle}']`);
    const addButton = detail.locator('[data-item-marker="AddRecordButton"]');
    await addButton.click();

    for (const [marker, value] of Object.entries(fields)) {
        const input = detail
            .locator(`[data-item-marker$=" ${marker}"]`)
            .locator('input')
            .first();
        await fillFieldByType(page, input, value);
    }
    await page.waitForLoadState("networkidle");
    await page.locator('[data-item-marker="save"]').click();
    await waitForLoadingToDisappear(page);
}

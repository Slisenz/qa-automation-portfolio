import { expect } from '@playwright/test';
import { changeAnyFieldInRegister, clearAllFilters, openRecord, fastFilter } from './registry';
import { clickTabByText, waitForLoadingToDisappear } from './ui';
import { fillAnyField, fillFieldByType, selectDropdownValue } from './fields';
import { getRandomIndex } from './testData';

import env from "./env";

/** @typedef {{ name: string, inn: string, details: { title: string, fields: Record<string, string | number | boolean | undefined> }[] }} AccountData */

export const pageAccountLocator = {
    addBtn: '[data-item-marker="SeparateModeAddRecordButton"]',
};

export const newMiniPageAccount = {
    innField: '[data-item-marker="SmINN ИНН"] input',
    kppField: '[data-item-marker="SmKPP КПП"] input',
    saveBtn: '[data-item-marker="SaveEditButton"]',
};

export const accountEditPage = {
    taxType: '[data-item-marker*="Тип налогообложения"] input',
    promoAccounting: '[data-item-marker*="Учет извинительных промо"] input',
    idCompany: '[data-item-marker*="ID компании"] input',
    segmentManual: '[data-item-marker*="Сегмент (ручной)"] input',
};

export const taxType = ["ЕНВД", "ЕСХН", "НПД", "ОСНО", "ОСНО (без НДС)", "ПСН", "СРП", "УСН"];

export const promoAccounting = ["Да + 1000", "Да без 1000", "Не используется", "Нет", "Нет + 1000"];

export const segmentManual = ["HoReCa", "Оптовая и розничная торговля", "Остальное"];

/**
 * Создает контрагента из реестра по заранее заданным параметрам
 * @param {import('@playwright/test').Page} page
 * @returns {Promise<void>}
 */
export async function createAccountFromRegister(page) {
    await page.locator(pageAccountLocator.addBtn).click();
    await page.locator(newMiniPageAccount.innField).click();
    await page.locator(newMiniPageAccount.innField).fill(env.variables.contragentInn);
    await page.locator(newMiniPageAccount.kppField).click();
    await page.locator(newMiniPageAccount.kppField).fill(env.variables.contragentKpp);
    const save = page.locator(newMiniPageAccount.saveBtn);
    await save.click();
    await expect(save).toBeHidden();
}

/**
 * Переименовывает исходного контрагента в реестре и освобождает его ИНН, затем создаёт запись с исходным ИНН и открывает переименованную карточку для заполнения.
 * @param {import('@playwright/test').Page} page - Страница Playwright.
 * @param {AccountData} accountData - Данные контрагента.
 * @returns {Promise<void>}
 */
export async function createNewAccount(page, accountData) {
    await fastFilter(page, 'ИНН', env.variables.contragentInn);
    await changeAnyFieldInRegister(page, [env.variables.contragentName], 'ИНН', accountData.inn);
    await changeAnyFieldInRegister(page, [env.variables.contragentName], 'Название', accountData.name);
    await createAccountFromRegister(page);
    await page.locator('[data-item-marker="ReloadButton"]').click();
    await clearAllFilters(page);
    await fastFilter(page, 'Название', accountData.name)
    await openRecord(page, accountData.name);
    await fillAccountData(page, accountData);
}

/** @param {string} title */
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
 * @param {AccountData} accountData - данные контрагента.
 * @returns {Promise<void>}
 */
export async function fillAccountData(page, accountData) {
    const taxTypeName = taxType[getRandomIndex(taxType)];
    await selectDropdownValue(page, accountEditPage.taxType, taxTypeName);
    const promoAccountingName = promoAccounting[getRandomIndex(promoAccounting)];
    await selectDropdownValue(page, accountEditPage.promoAccounting, promoAccountingName);
    await page.locator(accountEditPage.idCompany).fill(String(Date.now()).slice(-5));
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
            .locator('input').filter({ visible: true });
        await fillFieldByType(page, input, value);
    }
    const save = page.locator('[data-item-marker="save"]').filter({ visible: true });
    await save.click();
    await expect(save).toBeHidden();
    await waitForLoadingToDisappear(page);
}

import { expect } from "@playwright/test";
import { restLocators } from "./restoraunt";
import { saveNewDeal } from './dealRequests';
import { fillAnyField, searchInModal } from './fields';
import { visibleTextClassCheck, waitForLoadingToDisappear } from './ui';

export const dealsLocators = {
    saveBtn: '[data-item-marker="SaveButton"]',
    addRestorantBtn: '[id="SmRestaurantDetailAddRecordButtonButton-wrapperEl"]',
    statusColdClient: '[data-item-marker="Холодный клиент"]',
    statusPresentation: '[data-item-marker="Провести презентацию"]',
    statusNegotiation: '[data-item-marker="Переговоры"]',
    statusDesision: '[data-item-marker="Принято решение"]',
    statusRedyToStart: '[data-item-marker="Готов к старту"]',
    statusAdmincaCreate: 'div[data-item-marker="Создание админки"][class*="stage-item"]',
    statusMenuCreate: '[data-item-marker="Создание меню"]',
    statusContentUpload: 'div[data-item-marker="Загрузка контента"][class*="stage-item"]',
    statusRedyToLaunch: '[data-item-marker="Готов к запуску"]',
    statusUpToShowcase: '[data-item-marker="Выведен на витрину"]',
    tasktextCheckMM: '[data-item-marker="Проверка данных для ММ"]',
    tasktextAdminca: 'label[data-item-marker*="Создание админки"]',
    taskcreateMenu: 'label[data-item-marker*="Создание меню"]',
    taskContentDowload: 'label[data-item-marker*="Загрузка контента"]',
    taskPartnerLaunch: 'label[data-item-marker*="Запуск партнера"]',
    chooseResult: 'div[data-item-marker="Result"]',
    chooseResultArrow: 'div[data-item-marker="Result"] > .base-edit-right-icon-wrapper',
    completedValue: '[data-item-marker="Выполнена"]',
    insertResult: 'div[data-item-marker="DetailedResult"]',
    insertResultInput: '[data-item-marker="DetailedResult"] textarea:visible',
    saveTaskBtn: '[data-item-marker="SaveEditButton"]',
    uniExeBtn: '[data-item-marker="CompleteButton"]',
    addDealBtn: '[data-item-marker="SeparateModeAddRecordButton"]',
    typeFieldArrow: '[id*="OpportunityPage"] > div[data-item-marker*="Type"]:not([data-item-marker*="Тип потребности"]) > .base-edit-right-icon-wrapper',
    verticalFieldArrow: 'div[id*="OpportunityPageV2SmVertical"][id*="ComboBoxEdit-right-icon-wrapper"]',
    nameFieldInput: 'div[data-item-marker*="Название"] > input',
    nameFieldInputB2b: 'div[data-item-marker*="TitleB2b Название"] > input',
    responsibleFieldLookinUp: '[data-item-marker="Owner6d447bd2-b143-4e24-9adb-0454806810b8 Ответственный"] > .base-edit-right-icon-wrapper',
    reloadDealCardButton: '.dataReload-button-page',
};

const smeStages = [
    dealsLocators.statusColdClient,
    dealsLocators.statusPresentation,
    dealsLocators.statusNegotiation,
    dealsLocators.statusDesision,
    dealsLocators.statusRedyToStart,
    dealsLocators.statusAdmincaCreate,
    dealsLocators.statusMenuCreate,
    dealsLocators.statusContentUpload,
    dealsLocators.statusRedyToLaunch,
    dealsLocators.statusUpToShowcase,
];

/** @param {import('@playwright/test').Page} page @param {string} currentStage */
async function expectSmeStages(page, currentStage) {
    const currentIndex = smeStages.indexOf(currentStage);
    for (const [index, stage] of smeStages.entries()) {
        if (index === currentIndex) {
            await visibleTextClassCheck(page, stage, undefined, /stage-current stage-passed/);
        } else {
            const expectedClass = index < currentIndex ? /stage-passed/ : /stage-not-passed/;
            await visibleTextClassCheck(page, stage, undefined, expectedClass, /stage-current/);
        }
    }
}

/** @param {import('@playwright/test').Page} page @param {string} taskLocator @param {string} result */
async function completeSmeTask(page, taskLocator, result) {
    const task = page.locator(taskLocator);
    await task.click();
    await page.locator(dealsLocators.uniExeBtn).click();
    await visibleTextClassCheck(page, dealsLocators.chooseResult, undefined, /base-edit ts-box-sizing base-edit-with-right-icon/);
    await visibleTextClassCheck(page, dealsLocators.insertResult, undefined, /ts-box-sizing base-edit-with-voice-to-text-icon/);
    await page.locator(dealsLocators.chooseResultArrow).click();
    await page.locator(dealsLocators.completedValue).click();
    const resultField = page.locator(dealsLocators.insertResultInput);
    await resultField.click();
    await resultField.fill(result);
    await page.locator(dealsLocators.saveTaskBtn).click();
    await expect(task).not.toBeVisible({ timeout: 30000 });
}

/**
 * Проходит воронку сделки для типа SME.
 * @param {import('playwright').Page} page
 */
export async function goToVoronkaSME(page) {
    await expectSmeStages(page, dealsLocators.statusColdClient);
    const manualStages = [
        dealsLocators.statusPresentation,
        dealsLocators.statusNegotiation,
        dealsLocators.statusDesision,
        dealsLocators.statusRedyToStart,
    ];
    for (const stage of manualStages) {
        await page.locator(stage).click();
        await waitForLoadingToDisappear(page);
        await expectSmeStages(page, stage);
    }

    await page.locator('[data-column="SmName"]').click();
    const externalContentId = page.locator('[data-item-marker="SmExternalContentId8f0adac5-a499-422d-a4a6-65e98836b3a5 Внешний идентификатор контента"] > input');
    await externalContentId.click();
    await externalContentId.fill('1');
    await page.locator(restLocators.statusActivate).click();
    await waitForLoadingToDisappear(page);
    const closeRestaurant = page.locator(restLocators.closeBtn);
    await closeRestaurant.click();
    await expect(closeRestaurant).toBeHidden();
    await page.locator(dealsLocators.statusAdmincaCreate).click();
    await waitForLoadingToDisappear(page);
    await expectSmeStages(page, dealsLocators.statusAdmincaCreate);
    await expect(page.locator(dealsLocators.tasktextCheckMM)).toBeVisible({ timeout: 30000 });
    await expect(page.locator(dealsLocators.tasktextAdminca)).toBeVisible();
    await completeSmeTask(page, dealsLocators.tasktextCheckMM, 'Тест');
    await completeSmeTask(page, dealsLocators.tasktextAdminca, 'Тест2');
    await expectSmeStages(page, dealsLocators.statusMenuCreate);
    await expect(page.locator(dealsLocators.taskcreateMenu)).toBeVisible({ timeout: 30000 });
    await completeSmeTask(page, dealsLocators.taskcreateMenu, 'Тест3');
    await expectSmeStages(page, dealsLocators.statusContentUpload);
    await expect(page.locator(dealsLocators.taskContentDowload)).toBeVisible({ timeout: 30000 });
    await completeSmeTask(page, dealsLocators.taskContentDowload, 'Тест4');
    await expectSmeStages(page, dealsLocators.statusRedyToLaunch);
    await expect(page.locator(dealsLocators.taskPartnerLaunch)).toBeVisible({ timeout: 30000 });
    await completeSmeTask(page, dealsLocators.taskPartnerLaunch, 'Тест4');
    await expectSmeStages(page, dealsLocators.statusUpToShowcase);
}

/**
 * Открывает форму через «Добавить сделку», заполняет переданные поля и сохраняет карточку.
 * @param {import('@playwright/test').Page} page - Страница Playwright.
 * @param {Record<string, string>} dealData - Значения полей по подписям в карточке сделки.
 * @returns {Promise<void>}
 */
export async function createDeal(page, dealData) {
    await page.getByText('Добавить сделку').click();
    await waitForLoadingToDisappear(page);
    for (const [fieldName, value] of Object.entries(dealData)) {
        await fillDealField(page, fieldName, value);
    }
    await saveNewDeal(page, dealsLocators.saveBtn, dealData['Название']);
    await waitForLoadingToDisappear(page);
}

/**
 * Fills a deal field based on its label and value.
 *
 * @param {import('playwright').Page} page - Playwright page object.
 * @param {string} fieldName - Exact field label displayed in the UI.
 * @param {string} value - Value to enter into the field.
 * @returns {Promise<void>}
 */
export async function fillDealField(page, fieldName, value) {
    if (fieldName === "Контакт"){
        await searchInModal(page, page.getByText('Выбрать'), value);
        return;
    }
    if (fieldName === "Контрагент"){
        let field = page.locator('[data-item-marker$=" Контрагент"] input');
        await field.click();
        await field.fill(value);
        const dropdown = page.getByText(value, { exact: true }).filter({ visible: true });
        await expect(dropdown).toBeVisible();
        // 3. Выбираем нужный пункт по точному совпадению data-item-marker (или тексту)
        await dropdown.click();
        return;
    }
    await fillAnyField(page,fieldName, value);
}

/**
 * Добавляет новую сделку из реестра Сделки.
 * @param {import('playwright').Page} page
 * @param {{ verticalValue: string, dealType: string, dynamicName: string, contactFio: string }} dealData
 */
export async function addNewDealFromReestr(page, dealData) {
    await page.locator(dealsLocators.addDealBtn).click();
    await page.locator(dealsLocators.verticalFieldArrow).click();
    await page.locator(`div[data-item-marker*="SmVertical"] li[data-item-marker="${dealData.verticalValue}"]`).click();
    await page.locator(dealsLocators.typeFieldArrow).click();
    await page.locator(`div[data-item-marker*="Type"] li[data-item-marker="${dealData.dealType}"]`).click();
    const nameField = page.locator(dealData.verticalValue === 'B2B' ? dealsLocators.nameFieldInputB2b : dealsLocators.nameFieldInput);
    await nameField.click();
    await nameField.fill(dealData.dynamicName);
    await searchInModal(page, page.locator(dealsLocators.responsibleFieldLookinUp), dealData.contactFio);
    await page.locator(dealsLocators.saveBtn).click();
    await waitForLoadingToDisappear(page);
}

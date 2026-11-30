import { expect } from "@playwright/test";
import { restLocators } from "./restoraunt";
import { clickAndWaitForRequest, fillAnyField, searchInModal, visibleTextClassCheck, waitForLoadingToDisappear } from "./common";

export const dealsLocators = {
    saveBtn: '[data-item-marker="SaveButton"]',
    addRestorantBtn: '[id="SmRestaurantDetailAddRecordButtonButton-wrapperEl"]',
    statusColdClient: '[data-item-marker="Холодный клиент"]',
    statusPresentation: '[data-item-marker="Провести презентацию"]',
    statusNegotiation: '[data-item-marker="Переговоры"]',
    statusDesision: '[data-item-marker="Принято решение"]',
    statusRedyToStart: '[data-item-marker="Готов к старту"]',
    statusAdmincaCreate: '//div [@data-item-marker="Создание админки"] [contains(@class, "stage-item")]',
    statusMenuCreate: '[data-item-marker="Создание меню"]',
    statusContentUpload: '//div [@data-item-marker="Загрузка контента"] [contains(@class, "stage-item")]',
    statusRedyToLaunch: '[data-item-marker="Готов к запуску"]',
    statusUpToShowcase: '[data-item-marker="Выведен на витрину"]',
    tasktextCheckMM: '[data-item-marker="Проверка данных для ММ"]',
    tasktextAdminca: 'label[data-item-marker*="Создание админки"]',
    taskcreateMenu: '//label [contains(@data-item-marker, "Создание меню")]',
    taskContentDowload: '//label [contains(@data-item-marker, "Загрузка контента")]',
    taskPartnerLaunch: '//label [contains(@data-item-marker,"Запуск партнера")]',
    chooseResult: '//div [@data-item-marker="Result"]',
    chooseResultArrow: '//div [@data-item-marker="Result"]/div [@class="base-edit-right-icon-wrapper"]',
    completedValue: '[data-item-marker="Выполнена"]',
    insertResult: '//div [@data-item-marker="DetailedResult"]',
    insertResultInput: '//div [@data-item-marker="DetailedResult"]//textarea[2]',
    saveTaskBtn: '[data-item-marker="SaveEditButton"]',
    uniExeBtn: '[data-item-marker="CompleteButton"]',
    addDealBtn: '[data-item-marker="SeparateModeAddRecordButton"]',
    typeFieldArrow: "//div[contains(@id, 'OpportunityPage')]/div[contains(@data-item-marker, 'Type') and not(contains(@data-item-marker, 'Тип потребности'))]/div[2]",
    verticalFieldArrow: '//div [contains(@id, "OpportunityPageV2SmVertical") and contains(@id, "ComboBoxEdit-right-icon-wrapper")]',
    nameFieldInput: '//div [contains(@data-item-marker, "Название")]/input',
    nameFieldInputB2b: '//div [contains(@data-item-marker, "TitleB2b Название")]/input',
    searchContact: '//div [@data-item-marker="searchEdit"]/input',
    searchBtn: '//span [@data-item-marker="applyButton"]/span',
    firstResult: '//div [@data-item-marker="LookupGrid"]/div[2]',
    chooseBtn: '[data-tag="SelectButton"]',
    responsibleFieldLookinUp: '//* [@data-item-marker="Owner6d447bd2-b143-4e24-9adb-0454806810b8 Ответственный"]/div [@class="base-edit-right-icon-wrapper"]',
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
    await resultField.pressSequentially(result);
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
    const externalContentId = page.locator('//* [@data-item-marker="SmExternalContentId8f0adac5-a499-422d-a4a6-65e98836b3a5 Внешний идентификатор контента"]/input');
    await externalContentId.click();
    await externalContentId.pressSequentially('1');
    await page.locator(restLocators.statusActivate).click();
    await waitForLoadingToDisappear(page);
    await page.locator(restLocators.closeBtn).click();
    await page.waitForLoadState("networkidle");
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
    await clickAndWaitForRequest(page, dealsLocators.saveBtn, 'InsertQuery');
    await waitForLoadingToDisappear(page);
    await page.waitForLoadState("networkidle");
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
        await field.pressSequentially(value, {delay: 50});
        await field.press('Backspace');
        const dropdown = page.getByText(value);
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
 * @param {object} dealData - объект с данными сделки (тип, вертикаль, название, контакт и т.д.)
 */
export async function addNewDealFromReestr(page, dealData) {
    await page.locator(dealsLocators.addDealBtn).click();
    await page.locator(dealsLocators.verticalFieldArrow).click();
    await page.locator(`div[data-item-marker*="SmVertical"] li[data-item-marker="${dealData.verticalValue}"]`).click();
    await page.locator(dealsLocators.typeFieldArrow).click();
    await page.locator(`div[data-item-marker*="Type"] li[data-item-marker="${dealData.dealType}"]`).click();
    const nameField = page.locator(dealData.verticalValue === 'B2B' ? dealsLocators.nameFieldInputB2b : dealsLocators.nameFieldInput);
    await nameField.click();
    await nameField.pressSequentially(dealData.dynamicName);
    await page.locator(dealsLocators.responsibleFieldLookinUp).click();
    await page.locator(dealsLocators.searchContact).click();
    await page.locator(dealsLocators.searchContact).pressSequentially(dealData.contactFio);
    await page.locator(dealsLocators.searchBtn).click();
    await page.locator(dealsLocators.firstResult).click();
    await page.locator(dealsLocators.chooseBtn).click();
    await page.locator(dealsLocators.saveBtn).click();
    await waitForLoadingToDisappear(page);
}

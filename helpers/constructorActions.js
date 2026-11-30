import { createAndFillDeepFilter, fillAnyField, selectDropdownValue } from "./common";

export const constructorLocators = {
    addButton: '//*[@id="SmActionBuilderSectionSeparateModeAddRecordButtonButton-textEl" and text()="Добавить"]',
    nameFieldInput: '//*[@id="SmActionBuilderPageSmNameTextEdit-el"]',
    typeFieldInput: '//*[@id="SmActionBuilderPageSmTypeComboBoxEdit-el"]',
    actionTypeFieldInput: '//*[@id="SmActionBuilderPageSmEventTypeComboBoxEdit-el"]',
    objectFieldInput: '//*[@id="SmActionBuilderPageSmObjectComboBoxEdit-el"]',
    actionFieldInput: '//*[@id="SmActionBuilderPageSmEventComboBoxEdit-el"]',
    activeCheckbox: '//*[@id="SmActionBuilderPageSmIsActiveCheckBoxEdit-el"]',
    textFieldFilter: '//*[@class="filteredit-rule-right-wrapper"]//*[@class="base-edit-input ts-box-sizing"]',
    searchFieldCompleteField: '//*[@id="SmColumnForFillActionBuilderPageSmColumnTextEdit-right-icon-wrapper" and @class="base-edit-right-icon-wrapper"]',
    relatedRecordFieldLookup: '[id="SmActionBuilderPageSmColumnCaptionLinkEntryTextEdit-right-icon-wrapper"]',
    structureExplorerSearchInput: '//input[@placeholder="Поиск"]',
    structureExplorerSelectButton: '//button[contains(@class, "selectBtn") and normalize-space(.)="Выбрать"]',
};

/**
 * Добавляет запись в деталь "Изменённые поля" в конструкторе действий.
 *
 * @param {import('playwright').Page} page - объект страницы Playwright.
 * @param {string} fieldName - данные конструктора, содержащие поле fieldName.
 */
export async function fillChangeFieldDetail(page, fieldName, value){
    await page.locator('.ts-controlgroup').filter({ hasText: 'Поля для заполнения' })
        .locator('[data-item-marker="AddRecordButton"]').click();
    await page.locator(constructorLocators.searchFieldCompleteField).click();
    const fieldType = await chooseFieldInStructureExplorer(page, fieldName);
    if (fieldType.includes('string')) {
        await fillAnyField(page, 'Значение (Строка)', value);
    } else if (fieldType.includes('lookup')) {
        if (Array.isArray(value)) {
            await fillAnyField(page, 'Тип выбора значения справочника', 'Выбрать из объекта');
            await fillRelatedObject(page, value);
        } else {
            await fillAnyField(page, 'Тип выбора значения справочника', 'Указать значение');
            await fillAnyField(page, 'Значение (справочное)', value);
        }
    } else if (fieldType.includes('date')) {
        await fillAnyField(page, 'Отложить на (мин.)', value);
    } else if (fieldType.includes('integer')) {
        await fillAnyField(page, 'Значение (Число)', value);
    } else if (fieldType.includes('boolean')) {
        await page.locator('[id*="Boolean"] input').click();
    }
    await page.getByText('Сохранить').click();
    await page.getByText('Закрыть').click();
}

/**
 * Открывает выбор поля на детали «Измененные поля» и подтверждает его в обозревателе структуры.
 * @param {import('@playwright/test').Page} page - Страница Playwright.
 * @param {string} fieldName - Название поля для добавления.
 * @returns {Promise<void>}
 */
export async function addRecordInStructureExplorer(page, fieldName) {
    const group = page.locator('.ts-controlgroup-caption-wrap', {
        hasText: 'Измененные поля'
    });
    await group.locator('[data-item-marker="AddRecordButton"]').click();
    await chooseFieldInStructureExplorer(page, fieldName);
}

/**
 * Выбирает поле в модальном окне структуры объекта.
 * @param {import('@playwright/test').Page} page - объект страницы Playwright.
 * @param {string} fieldName - название поля для выбора.
 * @param {boolean} [skipSave] - оставить окно выбора открытым.
 * @returns {Promise<string | null>} Тип выбранного поля, если он указан в интерфейсе.
 */
export async function chooseFieldInStructureExplorer(page, fieldName, skipSave) {
    await page.locator(constructorLocators.structureExplorerSearchInput).click();
    await page.locator(constructorLocators.structureExplorerSearchInput).fill(fieldName);
    await page.locator(constructorLocators.structureExplorerSearchInput).press('Backspace');

    const modal = page.locator('mat-dialog-container');
    const item = modal.getByText(fieldName, { exact: true });
    const caption = item.locator('..');   // .structure-explorer-item-ct
    let captionName;
    try {
         captionName = await caption
            .locator('mat-icon[data-mat-icon-name]')
            .first()
            .getAttribute('data-mat-icon-name', {timeout: 500});
    } catch {
        captionName = null;
    }

    await item.click();

    if (!skipSave) {
        await page.locator(constructorLocators.structureExplorerSelectButton).click();
    }
    return captionName;
}

/**
 * Открывает новую запись конструктора действий, заполняет общие поля и фильтры, затем настраивает выбранное действие.
 * @param {import('@playwright/test').Page} page - Страница Playwright с открытым интерфейсом BPMSoft.
 * @param {Object} actionBuilderData - Настройки конструктора.
 * @param {string} actionBuilderData.name - Название настройки.
 * @param {string} actionBuilderData.type - Тип настройки.
 * @param {string} actionBuilderData.action - Выполняемое действие.
 * @param {string} actionBuilderData.object - Объект, к которому относится правило.
 * @param {string} actionBuilderData.actionType - Значение поля типа действия.
 * @param {Record<string, string>} actionBuilderData.filters - Значения фильтров по названиям полей.
 * @param {string} actionBuilderData.relatedRecordField - Поле связанной записи.
 * @param {string[]} actionBuilderData.changedFields - Поля, изменение которых запускает правило.
 * @param {Record<string, string | string[]>} actionBuilderData.fieldForFill - Новые значения полей связанной записи.
 * @returns {Promise<void>}
 */
export async function createActionBuilder(page, actionBuilderData) {
    if (actionBuilderData.action !== 'Изменить связанную запись') {
        throw new Error('Этот пример поддерживает действие «Изменить связанную запись»');
    }

    await page.locator(constructorLocators.addButton).click();
    await page.locator(constructorLocators.nameFieldInput).click();
    await page.locator(constructorLocators.nameFieldInput).pressSequentially(actionBuilderData.name);
    await selectDropdownValue(page, constructorLocators.typeFieldInput, actionBuilderData.type);
    await selectDropdownValue(page, constructorLocators.actionFieldInput, actionBuilderData.action);
    await selectDropdownValue(page, constructorLocators.objectFieldInput, actionBuilderData.object);
    await selectDropdownValue(page, constructorLocators.actionTypeFieldInput, actionBuilderData.actionType);
    await page.locator(constructorLocators.activeCheckbox).click();
    for (const [field, value]  of Object.entries(actionBuilderData.filters)) {
        await createAndFillDeepFilter(page, field, value);
    }
    await page.locator(constructorLocators.relatedRecordFieldLookup).click();
    await chooseFieldInStructureExplorer(page, actionBuilderData.relatedRecordField);
    await addRecordInChangedField(page, actionBuilderData);
    await addRecordInFieldForChange(page, actionBuilderData);
}

/**
 * Добавляет поля в деталь «Измененные поля» через обозреватель структуры.
 * @param {import('@playwright/test').Page} page - Страница Playwright с открытым интерфейсом BPMSoft.
 * @param {Object} actionBuilderData - Настройки действия.
 * @param {string[]} actionBuilderData.changedFields - Названия добавляемых полей.
 * @returns {Promise<void>}
 */
export async function addRecordInChangedField(page, actionBuilderData) {
    for (const changedField of actionBuilderData.changedFields) {
        await addRecordInStructureExplorer(page, changedField);
    }
}

/**
 * Добавляет на деталь поля, которые действие должно изменить, вместе с их новыми значениями.
 * @param {import('@playwright/test').Page} page - Страница Playwright с открытым интерфейсом BPMSoft.
 * @param {Object} actionBuilderData - Настройки действия.
 * @param {Record<string, string | string[]>} actionBuilderData.fieldForFill - Новые значения по названиям полей.
 * @returns {Promise<void>}
 */
export async function addRecordInFieldForChange(page, actionBuilderData) {
    for (const [field, value] of Object.entries(actionBuilderData.fieldForFill)) {
            await fillChangeFieldDetail(page, field, value);
    }
}

/**
 * Проходит по связанным объектам в обозревателе структуры и подтверждает последнее поле пути.
 * @param {import('@playwright/test').Page} page - Страница Playwright с открытым интерфейсом BPMSoft.
 * @param {string[]} relatedData - Названия связанных объектов по порядку, затем название конечного поля.
 * @returns {Promise<void>}
 */
export async function fillRelatedObject(page, relatedData) {
    for (let i = 0; i < relatedData.length; i++) {
        if (i !== relatedData.length - 1) {
            await page.getByText('Связанные Объекты').click();
            await chooseFieldInStructureExplorer(page, relatedData[i], true);
        }
        else {
            await chooseFieldInStructureExplorer(page, relatedData[i]);
        }
    }
}

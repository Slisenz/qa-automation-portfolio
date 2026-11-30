import { expect } from '@playwright/test';
import { selectDropdownValue } from './fields';

const locators = {
    taskMessageTab: '[data-item-marker="task-message-tab"]',
    activityMiniPage: '[data-item-marker="MiniPage"]',
    activityTitleInput: '[id="ActivityMiniPageTitleInAddModeMemoEdit-el"]',
    activityCategoryInput: '[id="ActivityMiniPageActivityCategoryComboBoxEdit-el"]',
    activityMiniPageSaveButton: '[data-item-marker="SaveEditButton"]',
    activityCompleteButton: '[data-item-marker="Execute"]',
    activityResultInput: '[id="ResultComboBoxEdit-el"]',
    activityDetailedResultInput: '[id="DetailedResultMemoEdit-el"]',
};

/**
 * Создает активность через общий блок "Следующие шаги".
 * Подходит для карточек разных объектов, где есть иконка задачи и мини-карточка активности.
 * @param {import('@playwright/test').Page} page - объект страницы Playwright.
 * @param {{ title: string, category: string, result: string, resultDetails: string }} activityData - данные активности.
 * @returns {Promise<void>}
 */
export async function createActivityInNextSteps(page, activityData) {
    await page.locator(locators.taskMessageTab).click();

    await expect(page.locator(locators.activityMiniPage)).toBeVisible();

    await page.locator(locators.activityTitleInput).click();
    await page.locator(locators.activityTitleInput).fill(activityData.title);
    await selectDropdownValue(page, locators.activityCategoryInput, activityData.category);

    await page.locator(locators.activityMiniPageSaveButton).click();

    await expect(page.getByText(activityData.title, { exact: true })).toBeVisible();
}

/**
 * Завершает активность через общий блок "Следующие шаги".
 * Наводит курсор на нужную активность, нажимает "Завершить" и заполняет результат.
 * @param {import('@playwright/test').Page} page - объект страницы Playwright.
 * @param {{ title: string, category: string, result: string, resultDetails: string }} activityData - данные активности.
 * @returns {Promise<void>}
 */
export async function completeActivityInNextSteps(page, activityData) {
    const activity = page.getByText(activityData.title, { exact: true });

    await activity.hover();
    await page.locator(locators.activityCompleteButton).click();

    await expect(page.locator(locators.activityResultInput)).toBeVisible();

    await page.locator(locators.activityResultInput).click();
    await page.locator(`[data-item-marker="${activityData.result}"]`).filter({ visible: true }).click();

    await page.locator(locators.activityDetailedResultInput).click();
    await page.locator(locators.activityDetailedResultInput).fill(activityData.resultDetails);

    await page.locator(locators.activityMiniPageSaveButton).click();

    await expect(page.locator(locators.activityMiniPageSaveButton)).not.toBeVisible();
}

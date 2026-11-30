import { expect, type Page } from '@playwright/test';
import { selectDropdownValue, selectModalResult } from './fields';
import { waitForLoadingToDisappear } from './ui';

const registryRow = '.grid-listed-row';
const removeFilterButton = '.filter-remove-button';
const searchColumnInput = '[data-item-marker="columnEdit"] input';
const textFilterValue = '[class="filteredit-rule-right-wrapper"] .base-edit-input';

export async function openRecord(page: Page, name: string) {
    await page.locator(registryRow).getByText(name, { exact: true }).click();
    await waitForLoadingToDisappear(page);
}

export async function openElement(page: Page, name: string) {
    const row = page.locator(registryRow).filter({ has: page.getByText(name, { exact: true }) });
    await row.hover();
    await row.locator('.action-button-icon').click();
    await page.locator('[data-item-marker="Открыть"]').filter({ visible: true }).click();
    await waitForLoadingToDisappear(page);
}

export async function fastFilterSearch(page: Page, column: string, value: string) {
    await clearOwnerFilterIfFilled(page);
    await page.locator('[data-item-marker="filterButton"]').click();
    await page.getByText('Добавить условие', { exact: true }).click();
    await selectDropdownValue(page, searchColumnInput, column);
    await page.locator(
        '[data-item-marker="searchComboBox"] input, [data-item-marker="searchEdit"] input'
    ).filter({ visible: true }).fill(value);
    await page.locator('[data-item-marker="applyButton"]').filter({ visible: true }).click();
    await waitForLoadingToDisappear(page);
}

export async function clearOwnerFilterIfFilled(page: Page) {
    const removeButton = page.locator('#fixedFilterOwnerContainer ' + removeFilterButton);
    if (await removeButton.isVisible()) await removeButton.click();
}

export async function clearAllFilters(page: Page) {
    const buttons = page.locator(removeFilterButton).filter({ visible: true });
    for (let remaining = await buttons.count(); remaining > 0; remaining--) {
        await buttons.nth(remaining - 1).click();
        await expect(buttons).toHaveCount(remaining - 1);
    }
}

export async function changeAnyFieldInRegister(page: Page, recordNames: string[], columnName: string, inputValue: string) {
    const actions = page.getByText('Действия', { exact: true }).filter({ visible: true });
    await actions.click();
    await page.locator('[data-item-marker="Выбрать несколько записей (Shift + ЛКМ)"]').click();
    for (const name of recordNames) {
        await page.locator(`[data-item-marker=${JSON.stringify(name)}] input`).setChecked(true);
    }
    await actions.click();
    await page.locator('[data-item-marker="Изменить значение поля"]').click();

    const columnDialog = page.locator('.ts-messagebox-box').filter({ hasText: 'Выберите поле для изменения' });
    await selectDropdownValue(page, columnDialog.locator('input'), columnName);
    await page.getByText('Задать значение', { exact: true }).click();
    const valueDialog = page.locator('.ts-messagebox-box').filter({ hasText: 'Укажите значение для поля' });
    const valueField = valueDialog.locator('input');
    await valueField.click();
    const dropdown = page.locator('.listview').filter({ visible: true });
    if (await dropdown.isVisible()) {
        await selectDropdownValue(page, valueField, inputValue);
    } else {
        await valueField.fill(inputValue);
    }

    const save = page.locator('[data-item-marker="Сохранить"]').filter({ visible: true });
    await save.click();
    await expect(valueDialog).toBeHidden();
    await save.click();
    await page.locator('[data-item-marker="Закрыть"]').filter({ visible: true }).click();
    await actions.click();
    await page.getByText('Отменить множественный выбор (Shift + Z)', { exact: true }).click();
}

export async function createAndFillDeepFilter(page: Page, field: string, value: string) {
    await page.getByText('Добавить условие', { exact: true }).click();
    await selectDropdownValue(page, '[placeholder="Выберите колонку"]', field === 'Id' ? 'Id Id' : field, field);
    await page.locator('[data-item-marker="select-button"]').filter({ visible: true }).click();

    const filter = page.locator(`.filteredit-rule-left[data-item-marker=${JSON.stringify(field)}]`).locator('..');
    await filter.getByText('<?>', { exact: true }).click();
    const modal = page.locator('.ts-modalbox-lookup-utilities').filter({ visible: true });
    const input = filter.locator(textFilterValue).filter({ visible: true });
    await expect(modal.or(input)).not.toHaveCount(0);
    if (await modal.isVisible()) {
        await selectModalResult(page, value);
    } else {
        await input.fill(value);
        await input.press('Enter');
    }
}

export async function fastFilter(page: Page, column: string, value: string) {
    await page.locator('.filter-inner-container.custom-filter-button-container .t-btn-menuWrap').click();
    await page.getByText('Добавить условие', { exact: true }).click();
    const columnOption = page.locator(`[data-item-marker="columnEdit"] li[data-item-marker=${JSON.stringify(column)}]`);
    await page.locator(searchColumnInput).click();
    await columnOption.click();
    await page.locator('[data-item-marker="searchEdit"] input').filter({ visible: true }).fill(value);
    await page.locator('span[data-item-marker="applyButton"]').filter({ visible: true }).click();
    await waitForLoadingToDisappear(page);
}

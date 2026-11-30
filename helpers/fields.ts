import { expect, type Page, type Locator } from '@playwright/test';

export async function searchInModal(page: Page, searchButton: string | Locator, searchText: string) {
    const trigger = typeof searchButton === 'string' ? page.locator(searchButton) : searchButton;
    if (typeof searchButton === 'string') await trigger.locator('..').hover();
    await trigger.click();
    await selectModalResult(page, searchText);
}

export async function selectModalResult(page: Page, searchText: string) {
    const searchField = page.locator('#searchEdit-el').filter({ visible: true });
    await searchField.fill(searchText);
    await page.locator('[data-item-marker="applyButton"]').filter({ visible: true }).click();
    const result = page.locator('.grid-listed-row').filter({ visible: true }).filter({
        has: page.getByText(searchText, { exact: true }),
    });
    await result.click();
    const select = page.locator('[data-tag="SelectButton"]').filter({ visible: true });
    await select.click();
    await expect(searchField).toBeHidden();
}

export async function selectDropdownValue(page: Page, fieldLocator: string | Locator, value: string, searchTerm = value) {
    const field = typeof fieldLocator === 'string' ? page.locator(fieldLocator) : fieldLocator;
    await field.click();
    await field.fill(searchTerm);
    const option = page.locator(`li[data-item-marker=${JSON.stringify(value)}]`)
        .or(page.locator('li').filter({ has: page.getByText(value, { exact: true }) }))
        .filter({ visible: true });
    await option.click();
    await expect(option).toBeHidden();
}

export async function setCheckboxValue(field: Locator, value: unknown) {
    if (value !== true && value !== false && value !== 'Да' && value !== 'Нет') {
        throw new Error(`Ожидалось значение флажка «Да» или «Нет», получено: ${value}`);
    }
    await field.setChecked(value === true || value === 'Да');
}

export async function fillAnyField(page: Page, fieldName: string, value: string | number | boolean | undefined) {
    const input = page.getByText(fieldName, { exact: true }).locator('..').locator('..')
        .locator('input').filter({ visible: true });
    await fillFieldByType(page, input, value);
}

export async function fillFieldByType(page: Page, field: Locator, value: string | number | boolean | undefined) {
    const id = await field.getAttribute('id');
    if (!id) throw new Error(`У поля отсутствует ID: ${field}`);

    if (id.includes('CheckBoxEdit')) {
        await setCheckboxValue(field, value);
    } else if (/LookupEdit|ComboBoxEdit|TimeEdit/.test(id)) {
        await selectDropdownValue(page, field, String(value ?? ''));
    } else if (/TextEdit|IntegerEdit|DateEdit|FloatEdit/.test(id)) {
        await field.fill(String(value ?? ''));
    } else {
        throw new Error(`Неизвестный тип поля: ${id}`);
    }
}

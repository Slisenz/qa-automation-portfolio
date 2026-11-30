import { expect, type Page } from '@playwright/test';

export async function visibleTextClassCheck(page: Page, selector: string, text?: string | RegExp, expectedClass?: string | RegExp, excludedClass?: string | RegExp) {
    const element = page.locator(selector);
    await expect(element).toBeVisible();
    if (text !== undefined) await expect(element).toHaveText(text);
    if (expectedClass !== undefined) await expect(element).toHaveClass(expectedClass);
    if (excludedClass !== undefined) await expect(element).not.toHaveClass(excludedClass);
}

export async function clickTabByText(page: Page, tabText: string) {
    await page.getByText(tabText, { exact: true }).filter({ visible: true }).click();
    await waitForLoadingToDisappear(page);
}

export async function verifyStageChanged(page: Page, oldStageName: string | undefined, newStageName: string) {
    const activeStageClass = /(?:^|\s)stage-current(?:\s|$)/;
    await expect(page.locator(`[data-item-marker="${newStageName}"]:not(.menu-item)`)).toHaveClass(activeStageClass);
    if (oldStageName) {
        await expect(page.locator(`[data-item-marker="${oldStageName}"]`)).not.toHaveClass(activeStageClass);
    }
}

export async function waitForLoadingToDisappear(page: Page) {
    await expect(page.locator('.ts-mask-frame').filter({ visible: true })).toHaveCount(0);
}

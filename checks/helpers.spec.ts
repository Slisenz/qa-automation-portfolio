import { expect, test } from '@playwright/test';
import { fillChangeFieldDetail } from '../helpers/constructorActions';
import { activateContract } from '../helpers/contract';
import { saveNewDeal } from '../helpers/dealRequests';
import { fillFieldByType, selectDropdownValue } from '../helpers/fields';
import { clearAllFilters, openElement } from '../helpers/registry';
import { verifyStageChanged } from '../helpers/ui';

test('проверка стадий падает, если переход не произошёл', async ({ page }) => {
    await page.setContent(`
        <span data-item-marker="Заключение" class="stage-current">Заключение</span>
        <span data-item-marker="Активен" class="stage-not-passed">Активен</span>
    `);
    await expect(verifyStageChanged(page, 'Заключение', 'Активен')).rejects.toThrow('stage-current');
    await verifyStageChanged(page, 'Активен', 'Заключение');
});

test('активация договора ждёт подтверждения и смены стадии', async ({ page }) => {
    await page.setContent(`
        <button data-item-marker="Обсуждение условий">Обсуждение условий</button>
        <button data-item-marker="Заключение">Заключение</button>
        <button data-item-marker="Активен">Активен</button>
        <ul><li data-item-marker="Активен" class="menu-item" hidden>Активен</li></ul>
        <script>
            const stages = Array.from(document.querySelectorAll('button'));
            const menuItem = document.querySelector('.menu-item');
            function choose(stage) {
                for (const button of stages) button.classList.toggle('stage-current', button === stage);
            }
            for (const stage of stages.slice(0, 2)) stage.onclick = () => choose(stage);
            stages[2].onclick = () => { menuItem.hidden = false; };
            menuItem.onclick = () => {
                menuItem.hidden = true;
                setTimeout(() => choose(stages[2]), 50);
            };
        </script>
    `);
    await activateContract(page);
    await expect(page.getByRole('button', { name: 'Активен' })).toHaveClass('stage-current');
});

test('Да и Нет задают состояние флажка независимо от исходного', async ({ page }) => {
    await page.setContent('<input id="SampleCheckBoxEdit" type="checkbox">');
    const field = page.locator('#SampleCheckBoxEdit');
    await fillFieldByType(page, field, 'Нет');
    await expect(field).not.toBeChecked();
    for (let attempt = 0; attempt < 2; attempt++) {
        await fillFieldByType(page, field, 'Да');
        await expect(field).toBeChecked();
    }
    await fillFieldByType(page, field, 'Нет');
    await expect(field).not.toBeChecked();
});

test('удаляются все фильтры при изменении списка после каждого клика', async ({ page }) => {
    await page.setContent(Array.from({ length: 3 }, (_, index) => `
        <button class="filter-remove-button" onclick="this.remove()">Фильтр ${index}</button>
    `).join(''));
    await clearAllFilters(page);
    await expect(page.locator('.filter-remove-button')).toHaveCount(0);
});

test('открывается запись с точным названием', async ({ page }) => {
    await page.setContent(`
        <div class="grid-listed-row"><span>Сделка 10</span><button class="action-button-icon">⋯</button></div>
        <div class="grid-listed-row"><span>Сделка 1</span><button class="action-button-icon">⋯</button></div>
        <button data-item-marker="Открыть" hidden>Открыть</button>
        <output></output>
        <script>
            const open = document.querySelector('[data-item-marker="Открыть"]');
            for (const button of document.querySelectorAll('.action-button-icon')) {
                button.onclick = () => {
                    open.hidden = false;
                    open.onclick = () => {
                        document.querySelector('output').textContent = button.previousElementSibling.textContent;
                        open.hidden = true;
                    };
                };
            }
        </script>
    `);
    await openElement(page, 'Сделка 1');
    await expect(page.locator('output')).toHaveText('Сделка 1');
});

test('в списке выбирается точное значение', async ({ page }) => {
    await page.setContent(`
        <input id="field">
        <ul hidden>
            <li data-item-marker="Договор 2">Договор 2</li>
            <li data-item-marker="Договор">Договор</li>
        </ul>
        <script>
            const field = document.querySelector('#field');
            const list = document.querySelector('ul');
            field.oninput = () => { list.hidden = false; };
            list.onclick = event => {
                field.value = event.target.textContent;
                list.hidden = true;
            };
        </script>
    `);
    await selectDropdownValue(page, '#field', 'Договор');
    await expect(page.locator('#field')).toHaveValue('Договор');
});

for (const [status, success] of [[200, true], [200, false], [500, true]] as const) {
    test(`сохранение учитывает ответ своей сделки (HTTP ${status}, success=${success})`, async ({ page }) => {
        const path = '/0/DataService/json/reply/InsertQuery';
        await page.route('https://crm.invalid/**', async route => {
            if (route.request().method() === 'POST') {
                const body = route.request().postDataJSON();
                const matching = body.columnValues.items.Title.parameter.value === 'Сделка 1';
                await route.fulfill({ status: matching ? status : 200, json: { success: matching ? success : !success } });
            } else {
                await route.fulfill({ contentType: 'text/html; charset=utf-8', body: `
                    <button id="save">Сохранить</button>
                    <script>
                        const save = title => fetch('${path}', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                rootSchemaName: 'Opportunity',
                                columnValues: { items: { Title: { parameter: { value: title } } } }
                            })
                        });
                        document.querySelector('#save').onclick = async () => {
                            await save('Сделка 10');
                            await save('Сделка 1');
                        };
                    </script>
                ` });
            }
        });
        await page.goto('https://crm.invalid/');
        const save = saveNewDeal(page, '#save', 'Сделка 1');
        if (status !== 200) await expect(save).rejects.toThrow('HTTP 500');
        else if (!success) await expect(save).rejects.toThrow('CRM должна подтвердить создание');
        else await save;
    });
}

for (const fieldType of [null, 'unsupported']) {
    test(`конструктор останавливается до сохранения (тип: ${fieldType})`, async ({ page }) => {
        await page.setContent(`
            <div class="ts-controlgroup">Поля для заполнения<button data-item-marker="AddRecordButton">+</button></div>
            <div id="SmColumnForFillActionBuilderPageSmColumnTextEdit-right-icon-wrapper" class="base-edit-right-icon-wrapper">Поиск</div>
            <mat-dialog-container>
                <input placeholder="Поиск">
                <div>${fieldType ? `<mat-icon data-mat-icon-name="${fieldType}"></mat-icon>` : ''}<span>Название</span></div>
                <button>Выбрать</button>
            </mat-dialog-container>
        `);
        const message = fieldType ? 'Неподдерживаемый тип' : 'Не удалось определить тип';
        await expect(fillChangeFieldDetail(page, 'Название', 'Новая сделка')).rejects.toThrow(message);
    });
}

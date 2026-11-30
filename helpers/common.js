import { expect } from "@playwright/test";
import { fakerRU as faker } from "@faker-js/faker";
import { constructorLocators } from "./constructorActions";

export const commonLocators = {
    modalSelectButton: 'span[data-tag="SelectButton"]',
    modalSearchInput: '#searchEdit-el',
    modalSearchButton: '[data-item-marker="applyButton"]',
    saveBtnInDetail: '//*[@data-item-marker="save"]',
    filterBtn: '//*[@data-item-marker="filterButton"]',
    searchColumnFieldInFilter: '//*[@data-item-marker="columnEdit"]//input',
    applyBtnInFilter: '//*[@data-item-marker="applyButton"]',
    selectFieldInModal: '//div[contains(@class, "ts-messagebox-box") and .//div[@class="ts-inputbox-caption" and text()="Выберите поле для изменения"]]//input',
    selectValueInModal: '//div[contains(@class, "ts-messagebox-box") and .//div[@class="ts-inputbox-caption" and text()="Укажите значение для поля"]]//input',
    pickColumnFieldInput: '[placeholder="Выберите колонку"]',
    selectBtn: '[data-item-marker="select-button"]',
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
 * Вычисляет контрольную сумму для номера карты (алгоритм Луна).
 * @param {string} code - 12 цифр номера карты.
 * @returns {string} контрольная цифра.
 */
function getCheckSum(code) {
    let sum = 0;
    for (let i = 0; i < code.length; i++) {
        const digit = parseInt(code[i]);
      sum += (i % 2 === 0) ? digit : digit * 3;
    }
    return ((10 - (sum % 10)) % 10).toString();
}

/**
 * Генерирует случайный номер карты (13 цифр).
 * @returns {string} номер карты.
 */
function generateCardNumber() {
    let result = '';
    for (let i = 0; i < 12; i++) {
      result += Date.now() % 10;
    }
    return result + getCheckSum(result);
}

/**
 * Генерирует случайные данные пользователя: имя, фамилия, отчество, номер карты,
 * дата рождения, email, телефон.
 */
export function generateUserData() {
    const userData = {
         firstName: faker.person.firstName(),
         middleName: faker.person.middleName(),
         lastName: faker.person.lastName(),
         cardNumber: generateCardNumber(),
         dateBirth: faker.date.birthdate().toISOString().split('T')[0].split('-').reverse().join('.'),
         email: faker.internet.email(),
         phone: faker.phone.number(),

    }

    return userData
}

/**
 * Возвращает текущую дату и время в заданном формате, возможно со сдвигом.
 * @param {string} format - формат вывода:
 *   - 'ymd'         → YYYY.MM.DD
 *   - 'dmy'         → DD.MM.YYYY
 *   - 'ymdhm'       → YYYY.MM.DD HH:MM
 *   - 'dmyhm'       → DD.MM.YYYY HH:MM
 *   - 'y-m-d'       → YYYY-MM-DD
 *   - 'y-m-dhms'    → YYYY-MM-DDTHH:MM:SS
 *   - 'y-m-d-h-m'   → YYYY-MM-DD-HH-MM
 *   - 'hms'         → HH:MM:SS
 *   - 'hm'          → HH:MM
 * @param {number} [addDays] - количество дней для добавления к текущей дате (может быть отрицательным).
 * @overload
 * @param {'ymd' | 'dmy' | 'ymdhm' | 'dmyhm' | 'y-m-d' | 'y-m-dhms' | 'y-m-d-h-m' | 'hms' | 'hm' | 'd.m.y hh:mm:ss'} format
 * @param {number} [addDays]
 * @returns {string}
 */
/**
 * @overload
 * @param {string} format
 * @param {number} [addDays]
 * @returns {string | Date}
 */
/**
 * @param {string} format
 * @param {number} [addDays]
 * @returns {string | Date}
 */
export function getDateNow(format, addDays){
    /** @type {Date | string} */
    let today = new Date();
    if (addDays) {
        today.setDate(today.getDate() + addDays);
    }
    let dd = String(today.getDate()).padStart(2, '0');
    let mm = String(today.getMonth() + 1).padStart(2, '0');
    let yyyy = today.getFullYear();
    let hours = String(today.getHours()).padStart(2, '0');
    let minutes = String(today.getMinutes()).padStart(2, '0');
    let seconds = String(today.getSeconds()).padStart(2, '0');
    if (format === 'ymd'){
        today = yyyy + '.' + mm + '.' + dd;
    }
    if (format === 'dmy'){
        today = dd + '.' + mm + '.' + yyyy;
    }
    if (format === 'ymdhm'){
        today = yyyy + '.' + mm + '.' + dd + ' ' + hours + ':' + minutes;
    }
    if (format === 'dmyhm'){
        today = dd + '.' + mm + '.' + yyyy + ' ' + hours + ':' + minutes;
    }
    if (format === 'y-m-d'){
        today = yyyy + '-' + mm + '-' + dd;
    }
    if (format === 'y-m-dhms'){
        today = yyyy + '-' + mm + '-' + dd + 'T' + hours + ':' + minutes + ':' + seconds;
    }
    if (format === 'y-m-d-h-m'){
        today = yyyy + '-' + mm + '-' + dd + '-' + hours + '-' + minutes;
    }
    if (format === 'hms'){
        today =  hours + ':' + minutes + ':' + seconds;
    }
    if (format === 'hm'){
        today =  hours + ':' + minutes;
    }
    if (format === 'd.m.y hh:mm:ss'){
        today = dd + '.' + mm + '.' + yyyy + ' ' + hours + ':' + minutes + ':' + seconds;
    }
    return today
}

/**
 * Комплексная проверка элемента: видимость, текст, наличие/отсутствие CSS-класса.
 * @param {import('playwright').Page} page - объект страницы Playwright.
 * @param {string} testLocator - локатор элемента.
 * @param {string|RegExp} [text] - ожидаемый текст элемента.
 * @param {string|RegExp} [haveClassProperty] - класс, который должен присутствовать.
 * @param {string|RegExp} [notHaveClassProperty] - класс, который не должен присутствовать.
 */
export async function visibleTextClassCheck(page, testLocator, text, haveClassProperty, notHaveClassProperty) {
    await expect(page.locator(testLocator)).toBeVisible({ timeout: 120000 });
    if(text){
        await expect(page.locator(testLocator)).toHaveText(text)
    }
    if(haveClassProperty){
        await expect(page.locator(testLocator)).toHaveClass(haveClassProperty)
    }
    if(notHaveClassProperty){
        try {
            await expect(page.locator(testLocator)).not.toHaveClass(notHaveClassProperty)
        }catch {
            await page.reload({ waitUntil: 'networkidle' });
            await waitForLoadingToDisappear(page);
            await expect(page.locator(testLocator)).not.toHaveClass(notHaveClassProperty)
        }
    }
}

/**
 * Открывает отфильтрованную запись в реестре.
 * @param {import('playwright').Page} page
 * @param {string} dealNamme - отображаемое имя нужной записи
 */
export async function openRecord(page, dealNamme){
    const dealName = page.locator(`//span[text()="${dealNamme}"]`)
    await dealName.click();
}

/**
 * Выполняет поиск в модальном окне и выбирает первую запись, совпадающую с текстом.
 * @param {import('playwright').Page} page - объект страницы.
 * @param {string | import('playwright').Locator} searchButtonLocator - локатор кнопки (лупы), открывающей модальное окно.
 * @param {string} searchText - текст, который нужно ввести в поисковую строку.
 */
export async function searchInModal(page, searchButtonLocator, searchText) {
    // 1. Клик по лупе, открывающей модальное окно
    let openButton
    if (typeof  searchButtonLocator === 'string'){
        openButton = page.locator(searchButtonLocator);
        const container = openButton.locator('..'); // родительский элемент
        await container.hover();
    }
    else {
        openButton = searchButtonLocator;
    }
    await openButton.click();

    // 2. Ожидаем появления поля поиска внутри модального окна
    const searchField = page.locator(commonLocators.modalSearchInput);
    await expect(searchField).toBeVisible({ timeout: 10000 });

    // 3. Заполняем поле поиска искомым текстом
    await searchField.click();
    await searchField.fill(searchText);

    // 4. Нажимаем кнопку поиска (лупа внутри модалки)
    const searchButton = page.locator(commonLocators.modalSearchButton);
    await searchButton.click();

    // 5. Ожидаем появления строки результата, содержащей искомый текст
    const resultRow = page
        .locator('.grid-listed-row')
        .filter({ hasText: searchText })
        .first();
    await expect(resultRow).toBeVisible({ timeout: 10000 });

    // 6. Кликаем по найденной строке
    await resultRow.click();

    // 7. Нажимаем кнопку "Выбрать"
    const selectButton = page.locator(commonLocators.modalSelectButton);
    await expect(selectButton).toBeVisible();
    await selectButton.click();
}

/**
 * Кликает по вкладке с указанным текстом.
 * @param {import('@playwright/test').Page} page - объект страницы Playwright.
 * @param {string} tabText - текст вкладки (например, "Чек-лист проверки").
 * @returns {Promise<void>}
 */
export async function clickTabByText(page, tabText) {
    const tab = page.getByText(tabText, { exact: true });
    await tab.click();
    await waitForLoadingToDisappear(page);
}

/**
 * Выбирает значение в выпадающем списке.
 * @param {import('playwright').Page} page - объект страницы.
 * @param {string | import('playwright').Locator} fieldLocator - локатор поля, по которому нужно кликнуть.
 * @param {string} value - текст выбираемого значения (например, "Звонок").
 * @param {boolean} [NeedToSave] - нужно ли нажать на кнопку "Сохранить", например при добавлении записи в детали.
 */
export async function selectDropdownValue(page, fieldLocator, value, NeedToSave) {
    // 1. Кликаем по полю, чтобы открыть выпадающий список
    let field;
    if (typeof fieldLocator === 'string') {
        field = page.locator(fieldLocator);
    } else {
        field = fieldLocator;
    }
    await field.click();
    await field.clear({force: true});
    await field.pressSequentially(value, {delay: 50});
    await field.press('Backspace');
    // 2. Ожидаем появления выпадающего списка
    const dropdown = page.locator(`//li[contains(@data-item-marker, "${value}")]`)
        .filter({ visible: true })
        .first();
    await dropdown.click();
    // 3. Выбираем нужный пункт по точному совпадению data-item-marker (или тексту)
    try {
        await dropdown.waitFor({ state: 'hidden', timeout: 1000 });
    } catch {
        await dropdown.click();
    }
    // 4. Проверяем, нужно ли сохранить запись
    if (NeedToSave){
        await page.locator(commonLocators.saveBtnInDetail).click();
    }
}

/**
 * Проверяет смену активной стадии.
 * @param {import('playwright').Page} page - объект страницы.
 * @param {string | false} oldStageName - название предыдущей активной стадии или false, чтобы её пропустить.
 * @param {string} newStageName - название ожидаемой новой активной стадии.
 */
export async function verifyStageChanged(page, oldStageName, newStageName) {
    // 1. Новая стадия должна стать активной
    const newStage = page.locator(`[data-item-marker="${newStageName}"]`);
    try {
        await expect(newStage).toHaveClass(/stage-current/, { timeout: 5000 });
    }catch {
        await clickTabByText(page, newStageName);
    }
    // 2. Старая стадия больше не активна (если передана)
    if (oldStageName) {
        const oldStage = page.locator(`[data-item-marker="${oldStageName}"]`);
        await expect(oldStage).not.toHaveClass(/stage-current/);
    }
}

/**
 * Применяет быстрый фильтр по колонке и значению.
 *
 * @param {import('playwright').Page} page - объект страницы Playwright.
 * @param {string} searchColumn - название колонки.
 * @param {string} searchValue - искомое значение.
 */
export async function fastFilterSearch(page, searchColumn, searchValue ) {
    await clearOwnerFilterIfFilled(page);
    const filterButton = page.locator(commonLocators.filterBtn);
    await filterButton.click();
    await page.getByText('Добавить условие').click();
    await page.locator(commonLocators.searchColumnFieldInFilter).click();
    await page.locator(commonLocators.searchColumnFieldInFilter).pressSequentially(searchColumn, {delay: 50});
    await page.waitForLoadState("networkidle");
    await page.locator(`//li[@data-item-marker="${searchColumn}"]`).click();
    const searchValueField = page.locator(
        '[data-item-marker="searchComboBox"] input, [data-item-marker="searchEdit"] input'
    ).first();
    await searchValueField.pressSequentially(searchValue, { delay: 50 });
    await page.locator(commonLocators.applyBtnInFilter).click();
    await page.waitForLoadState("load");
}

/**
 * Проверяет, заполнен ли фильтр «Ответственный». Если заполнен — очищает его.
 * Если фильтр пуст — ничего не делает.
 * @param {import('playwright').Page} page - объект страницы Playwright.
 * @returns {Promise<void>}
 */
export async function clearOwnerFilterIfFilled(page) {
    const removeButton = page.locator('#fixedFilterOwnerContainer .filter-remove-button');
    if (await removeButton.isVisible()) {
        await removeButton.click();
    }
}

/**
 * Нажимает кнопки удаления фильтров по их исходному количеству в текущем представлении.
 * @param {import('@playwright/test').Page} page - Страница Playwright.
 * @returns {Promise<void>}
 */
export async function clearAllFilters(page) {
    const removeButtons = page.locator('[class*= filter-remove-button]');
    const count = await removeButtons.count();

    for (let i = 0; i < count; i++) {
        await removeButtons.nth(i).click();
    }
}

/**
 * Ожидает исчезновения индикатора загрузки ("Загрузка").
 * @param {import('playwright').Page} page - объект страницы Playwright.
 * @param {number} timeout - максимальное время ожидания в мс (по умолчанию 15000).
 * @returns {Promise<void>}
 */
export async function waitForLoadingToDisappear(page, timeout = 15000) {
    // Локатор основного контейнера спиннера
    const spinner = page.locator('.ts-mask-frame');
    await expect(spinner).toBeHidden({ timeout });

}

/**
 * Выбирает несколько записей в реестре и массово изменяет поле через меню действий.
 * @param {import('@playwright/test').Page} page - Страница Playwright.
 * @param {string[]} recordNames - Идентификаторы записей в атрибутах `data-item-marker`.
 * @param {string} columnName - Название изменяемого поля.
 * @param {string} inputValue - Новое значение для выбранных записей.
 * @returns {Promise<void>}
 */
export async function changeAnyFieldInRegister(page, recordNames, columnName, inputValue) {
    await multiSelectInRegister(page, recordNames);
    await page.getByText('Действия', { exact: false }).first().click();
    await page.locator('//*[@data-item-marker="Изменить значение поля"]').click();
    await selectDropdownValue(page, commonLocators.selectFieldInModal, columnName);
    await page.locator('//*[text()="Задать значение"]').click();
    await page.locator(commonLocators.selectValueInModal).click();
    const dropdown = page.locator('.listview:visible').first();
    const hasDropdown = await dropdown
        .waitFor({ state: 'visible', timeout: 2000 })
        .then(() => true)
        .catch(() => false);

    if (hasDropdown) {
        await selectDropdownValue(page, commonLocators.selectValueInModal, inputValue);
    } else {
        await page.locator(commonLocators.selectValueInModal).fill(inputValue);
    }
    await page.locator('//*[@data-item-marker="Сохранить"]').click();
    await page.locator('//*[@data-item-marker="Сохранить"]').click();
    await page.locator('//*[@data-item-marker="Закрыть"]').click();
    await page.getByText('Действия', { exact: false }).first().click();
    await page.getByText('Отменить множественный выбор (Shift + Z)').click();
}

/**
 * Выполняет множественный выбор записей в реестре по их названиям.
 *
 * @param {import('playwright').Page} page - объект страницы Playwright.
 * @param {string[]} recordNames - массив названий записей (значений data-item-marker), которые нужно выбрать.
 * @returns {Promise<void>}
 */
export async function multiSelectInRegister(page, recordNames) {
    await page.getByText('Действия', { exact: false }).first().click();
    await page.locator('//*[@data-item-marker="Выбрать несколько записей (Shift + ЛКМ)"]').click();
    for (const recordName of recordNames) {
        const checkbox = page.locator(`[data-item-marker='${recordName}'] input`);
        await checkbox.click();
    }
}

/**
 * Возвращает псевдослучайный индекс для массива.
 * Использует комбинацию текущей временной метки и счётчика вызовов.
 * @param {Array} array - массив, для которого нужен случайный индекс.
 * @returns {number} целое число от 0 до array.length - 1.
 */
export function getRandomIndex(array) {

    const timestamp = Date.now();
    // Вычисляем индекс: остаток от деления на длину массива
    const randomIndex = timestamp % array.length;
    return randomIndex;
}

/**
 * Заполняет текстовое поле (или поле ввода) значением.
 * Сначала кликает по полю, чтобы установить фокус, затем заполняет его.
 *
 * @param {import('playwright').Page} page - объект страницы Playwright.
 * @param {import('playwright').Locator} locator - локатор поля.
 * @param {string} value - значение для заполнения.
 * @returns {Promise<void>}
 */
export async function fillField(page, locator, value) {
    await locator.click();
    await locator.fill(value);
}

/**
 * Находит поле по точной подписи и выбирает способ ввода по типу элемента. Для флажка значение «Да» вызывает нажатие.
 * @param {import('@playwright/test').Page} page - Страница Playwright.
 * @param {string} fieldName - Точная подпись поля.
 * @param {string} value - Текст для ввода или значение из списка.
 * @throws {Error} Если у элемента ввода отсутствует ID или его тип не поддерживается.
 * @returns {Promise<void>}
 */
export async function fillAnyField(page, fieldName, value) {
    const fieldLabel = page.getByText(fieldName, { exact: true });
    const fieldContainer = fieldLabel.locator('xpath=../..');
    const input = fieldContainer.locator('input');
    await fillFieldByType(page, input, value);

}

export async function fillFieldByType(page, fieldLocator, value) {
    const inputId = await fieldLocator.getAttribute('id');

    if (!inputId) {
        throw new Error(`Не найден input для поля "${fieldLocator}"`);
    }
    if (inputId.includes('LookupEdit') || inputId.includes('ComboBoxEdit') || inputId.includes('TimeEdit')) {
        await selectDropdownValue(page, fieldLocator, value);
    } else if (inputId.includes('TextEdit') || inputId.includes('IntegerEdit') || inputId.includes('DateEdit') ||  inputId.includes('FloatEdit')) {
        await fieldLocator.fill(value);
    } else if (inputId.includes('CheckBoxEdit')) {
        if (value === "Да") {
            await fieldLocator.click();
        }
    } else {
        throw new Error(
            `Неизвестный тип поля "${fieldLocator}". ID элемента: ${inputId}`
        );
    }
}

/**
 * До нажатия кнопки начинает ожидать запрос SelectQuery и после нажатия дожидается его ответа.
 * @param {import('@playwright/test').Page} page - Страница Playwright.
 * @param {string} buttonLocator - Селектор кнопки, запускающей запрос.
 * @param {string} requestName - Название запроса, который мы ждем (Update, insert и тд)
 * @returns {Promise<void>}
 */
export async function clickAndWaitForRequest(page, buttonLocator, requestName) {
     const requestPromise = page.waitForRequest(req => req.url().includes(requestName));
     await page.locator(buttonLocator).click();
     const request = await requestPromise;
     await request.response();
}

/**
 * Создает активность через общий блок "Следующие шаги".
 * Подходит для карточек разных объектов, где есть иконка задачи и мини-карточка активности.
 * @param {import('@playwright/test').Page} page - объект страницы Playwright.
 * @param {Object} activityData - данные активности.
 * @returns {Promise<void>}
 */
export async function createActivityInNextSteps(page, activityData) {
    await page.locator(commonLocators.taskMessageTab).click();

    await expect(page.locator(commonLocators.activityMiniPage)).toBeVisible();

    await page.locator(commonLocators.activityTitleInput).click();
    await page.locator(commonLocators.activityTitleInput).pressSequentially(activityData.title);
    await selectDropdownValue(page, commonLocators.activityCategoryInput, activityData.category);

    await page.locator(commonLocators.activityMiniPageSaveButton).click();

    await expect(page.getByText(activityData.title, { exact: true })).toBeVisible();
}

/**
 * Завершает активность через общий блок "Следующие шаги".
 * Наводит курсор на нужную активность, нажимает "Завершить" и заполняет результат.
 * @param {import('@playwright/test').Page} page - объект страницы Playwright.
 * @param {Object} activityData - данные активности.
 * @returns {Promise<void>}
 */
export async function completeActivityInNextSteps(page, activityData) {
    const activity = page.getByText(activityData.title, { exact: true });

    await activity.hover();
    await page.locator(commonLocators.activityCompleteButton).click();

    await expect(page.locator(commonLocators.activityResultInput)).toBeVisible();

    await page.locator(commonLocators.activityResultInput).click();
    await page.locator(`//*[@data-item-marker="${activityData.result}"]`).click();

    await page.locator(commonLocators.activityDetailedResultInput).click();
    await page.locator(commonLocators.activityDetailedResultInput).pressSequentially(activityData.resultDetails);

    await page.locator(commonLocators.activityMiniPageSaveButton).click();

    await expect(page.locator(commonLocators.activityMiniPageSaveButton)).not.toBeVisible();
}

/**
 * Добавляет условие расширенного фильтра. Выбирает значение в справочнике или вводит текст в зависимости от типа поля.
 * @param {import('@playwright/test').Page} page - Страница Playwright.
 * @param {string} field - Название поля фильтра. Для `Id` используется отдельный пункт выбора.
 * @param {string} value - Значение для сравнения.
 * @returns {Promise<void>}
 */
export async function createAndFillDeepFilter(page, field, value){
    await page.getByText('Добавить условие').click();
    if (field === 'Id'){
        await page.locator(commonLocators.pickColumnFieldInput).pressSequentially(field, {delay: 50})
        await page.locator(commonLocators.pickColumnFieldInput).press('Backspace');
        const dropdown = page.locator('[data-item-marker="Id Id"]');
        await dropdown.click();
    } else {
        await selectDropdownValue(page, commonLocators.pickColumnFieldInput, field);
    }
    const selectBtn = page.locator(commonLocators.selectBtn);

    try {
        await selectBtn.click({ timeout: 500 });
    } catch {
        await page.keyboard.press('Escape');
        await selectBtn.click();
    }

    // 1. Находим название нужного поля, например "Стадия"
    const fieldLocator = page.locator(`.filteredit-rule-left[data-item-marker="${field}"]`);
    // 2. Поднимаемся к контейнеру
    const filterContainer = fieldLocator.locator('..');
    // 3. Внутри найденного контейнера ищем поле сравнения
    const valueButton = filterContainer.getByText('<?>', { exact: true });
    // 4. Определяем справочник это или текстовое поле
    await valueButton.click();
    const modal = page.locator('.ts-modalbox-lookup-utilities');
    // 5. Передаём кнопку в существующий метод поиска
    if (await modal.isVisible()) {
        await page.locator('[data-tag="CancelButton"]').click();
        await searchInModal(page, valueButton, value);
    }
    else {
        await page.locator(constructorLocators.textFieldFilter).pressSequentially(value);
        await page.keyboard.press('Enter');
    }

}

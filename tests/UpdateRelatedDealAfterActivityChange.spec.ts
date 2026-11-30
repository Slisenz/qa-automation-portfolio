import { test, expect } from '@playwright/test';
import env from '../helpers/env';
import { authLocators, goToWorkspace, loginAsUser, resetUserDefaultSettings } from '../helpers/auth';
import { fastFilter, openElement } from '../helpers/registry';
import { addNewDealFromReestr, dealsLocators } from '../helpers/deals';
import { constructorLocators, createActionBuilder } from '../helpers/constructorActions';
import { createActivityInNextSteps, completeActivityInNextSteps } from '../helpers/activities';

const date = Date.now();

const dealData = {
    dynamicName: `Автотест Сделка для конструктора ${date}`,
    contactFio: '',
    verticalValue: 'B2B',
    dealType: 'Accounting',
};

const activityData = {
    title: `Проверка конструктора ${date}`,
    category: 'Контроль - Задача',
    result: 'Выполнена',
    resultDetails: 'Завершена',
};

let actionBuilderConfigured = false;

const actionBuilderData = {
    name: `Автотест Конструктор действий ${date}`,
    type: 'По событию',
    action: 'Изменить связанную запись',
    object: 'Активность',
    actionType: 'Изменение',
    relatedRecordField: 'Сделка',
    filters: {
        'Статус задачи': 'Завершена',
    },
    changedFields: [
        'Статус задачи',
    ],
    fieldForFill: {
        'Название': `Проверка успешна ${date}`,
    },
};

test.afterEach(async ({ page }) => {
    if (!actionBuilderConfigured) return;
    await test.step('Деактивация созданного правила', async () => {
        await goToWorkspace(page, authLocators.adminWorkspace, authLocators.constructorActions);
        await fastFilter(page, 'Название', actionBuilderData.name);
        await openElement(page, actionBuilderData.name);
        await page.locator(constructorLocators.activeCheckbox).uncheck();
        await page.getByText('Сохранить').click();
    });
});

test('Test Case 338310: Пользователь изменяет запись активности, система изменяет поля связанной сделки', async ({ page }) => {
    await test.step('Авторизация пользователя под сис.админом', async () => {
        await loginAsUser(page, env.users.sys_admin);
    });

    await test.step('Сброс пользователя до настроек по умолчанию', async () => {
        dealData.contactFio = await resetUserDefaultSettings(page, true);
    });

    await test.step('Переход в рабочий стол B2B - Сделки', async () => {
        await goToWorkspace(page, authLocators.workSpaceB2b, authLocators.dealInB2b);
    });

    await test.step('Создание сделки', async () => {
        await addNewDealFromReestr(page, dealData);
    });

    await test.step('Создание активности в следующих шагах сделки', async () => {
        await createActivityInNextSteps(page, activityData);
    });

    await test.step('Переход в рабочий стол Администратор - Конструктор действий', async () => {
        await goToWorkspace(page, authLocators.adminWorkspace, authLocators.constructorActions);
    });

    await test.step('Создание настройки конструктора действий', async () => {
        await createActionBuilder(page, actionBuilderData);
        actionBuilderConfigured = true;
    });

    await test.step('Переход к созданной сделке', async () => {
        await goToWorkspace(page, authLocators.workSpaceB2b, authLocators.dealInB2b);
        await fastFilter(page, 'Название', dealData.dynamicName);
        await openElement(page, dealData.dynamicName);
    });

    await test.step('Завершение активности в следующих шагах сделки', async () => {
        await completeActivityInNextSteps(page, activityData);
    });

    await test.step('Проверка изменения названия связанной сделки', async () => {
        await page.locator(dealsLocators.reloadDealCardButton).click();
        await expect(page.locator(dealsLocators.nameFieldInputB2b)).toHaveValue(actionBuilderData.fieldForFill.Название);
    });
});

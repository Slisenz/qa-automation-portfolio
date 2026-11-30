import { test } from '@playwright/test';
import env from '../helpers/env';
import { authLocators, goToWorkspace, loginAsUser, logoutAsUser, resetUserDefaultSettings } from '../helpers/auth';
import { createDeal, goToVoronkaSME } from '../helpers/deals';
import { changeAnyFieldInRegister, fastFilterSearch, openElement } from '../helpers/registry';
import { generateUserData, getDateNow } from '../helpers/testData';
import { createNewAccount, generatePaymentData } from "../helpers/account";
import { createBrand } from "../helpers/brand";
import { checkAndFillOwner, createContractFromOpportunity } from "../helpers/contract";
import { createRestaurantFromDeal } from "../helpers/restoraunt";

test('Test Case 284438: Пользователь проходит воронку сделки с типом стадийной модели SME', async ({ page }) => {
  test.setTimeout(180_000);
  env.assertConfigured();

  const date = Date.now();
  const branID = String(Date.now()).slice(-8);
  const RestID = String(Date.now()).slice(-8);
  const brandData = {
    'Название': `Автотест бренд ${date}`,
    'Сегмент': 'SME',
    'Вертикаль': 'Restaurant',
    'ID бренда': branID,
    'Тип интеграции контента': 'API',
    'Категория': 'Мебель'
  };

  const contractData = {
    'Вид расчета': 'ДКП',
    'Коммерческий договор действует по условиям': 'Договор',
    'Ссылка на Legal': 'https://legal.example.com/contract/10',
    'Внешний номер': 'EXT-2025-11-20-001',
    'Ссылка на подписание': 'https://esign.example.com/sign/abc123',
    'Ссылка на подписанный документ': 'https://storage.example.com/docs/signed_10.pdf',
    'Ссылка на маркетинговый договор': 'https://storage.example.com/docs/marketing_10.pdf',
    'Дата подписания': getDateNow('dmy'),
  };

  const paymentData = generatePaymentData();
  const accountData = {
    name: `Автотест контрагент ${date}`,
    inn: String(date).slice(-12),
    kpp: String(date).slice(-9),
    details: [
      {
        title: 'Средства связи', fields: {
          'Тип': 'Email',
          'Номер': generateUserData().email,
          'Для бухгалтерии': 'Да'
        }
      },
      {
        title: 'Реквизиты', fields: {
          'Наименование банка': 'Банк1',
          'БИК': '042157115',
          'Расчетный счет': paymentData,
          'Корреспондентский счет': paymentData,
          'Основной': 'Да'
        }
      },
      {
        title: 'Адреса контрагента', fields: {
          'Тип': 'Доставки',
          'Индекс': '123456',
          'Адрес': 'Чикен магнагетц'
        }
      },
      {
        title: 'Адреса контрагента', fields: {
          'Тип': 'Юридический',
          'Индекс': '123477',
          'Адрес': 'Чикен магнагетц'
        }
      },
      {
        title: 'Бренды', fields: {
          'Бренд': brandData['Название'],
          'Платежный реквизит': paymentData
        }
      },
    ]
  };

  const opportunityData = {
    'Название': `Автотест сделка ${date}`,
    'Контрагент': accountData.name,
    'Тип': 'SME',
    'Вертикаль': 'Restaurant',
    'Города': 'Москва',
    'Кол-во брендов': "1",
    'Планируемая дата запуска': getDateNow('dmy'),
    'Категория': "Мебель",
    'Контакт': '',
    'Бренд': brandData['Название'],
    'Статус подключения': "Готов к запуску",
    'Ссылка на натюрморт/логотип': "https://example.com/logo.jpg",
    'Ссылка на таблицу с блюдами/каталог с товарами': "https://example.com/catalog.xlsx",
    'Ссылка на фото блюд/товаров': "https://example.com/photos.zip",
    'Ссылка на админку': "https://admin.example.com",
    'Зона доставки загружена': "Да",
    'Установлен натюрморт': "Да",
    'Контентная интеграция завершена': "Да",
    'Витрина готова': "Да"
  };

  const restaurantData = {
    'Название': `Автотест ресторан ${date}`,
    'ID ресторана': RestID,
    'Тип доставки': 'Самовывоз',
    'Дата активации': getDateNow('dmy'),
    'Город': 'Москва',
    'Адрес': 'ул. Тестовая, д. 1, стр. 2',
    'Телефон': '+79990000000',
    'Email': 'restoran1@example.com',
    'Email (ЛК)': 'restoran1-lk@example.com',
    'Время открытия': '09:00',
    'Время закрытия': '23:00',
    'Ответственный (активация)': opportunityData['Контакт'],
    'Внешний идентификатор контента': '1',
  };

  await test.step('Авторизация пользователя', async () => {
    await loginAsUser(page, env.users.sys_admin);
  });

  await test.step('Сброс пользователя до настроек по умолчанию', async () => {
    opportunityData['Контакт'] = restaurantData['Ответственный (активация)'] = await resetUserDefaultSettings(page, true);
  });

  await test.step('Проверка руководителя', async () => {
    await goToWorkspace(page, authLocators.workSpaceB2b, authLocators.contactInB2b);
    await fastFilterSearch(page, 'ФИО', opportunityData['Контакт']);
    await openElement(page, opportunityData['Контакт']);
    await checkAndFillOwner(page, env.variables.leaderContactName);
  });

  await test.step('Переход в рабочий стол SME - Бренд', async () => {
    await goToWorkspace(page, authLocators.workSpaceSme, authLocators.brandsInSme);
  });

  await test.step('Создание бренда', async () => {
    await createBrand(page, brandData);
  });

  await test.step('Переход в рабочий стол SME - Контрагент', async () => {
    await goToWorkspace(page, authLocators.workSpaceB2b, authLocators.contragentInB2B);
  });

  await test.step('Создание контрагента', async () => {
    await createNewAccount(page, accountData);
  });

  await test.step('Переход в рабочий стол SME - Сделки', async () => {
    await goToWorkspace(page, authLocators.workSpaceB2b, authLocators.dealInB2b);
  });

  await test.step('Создание Сделки', async () => {
    await createDeal(page, opportunityData);
    await createContractFromOpportunity(page, contractData);
  });

  await test.step('Создание ресторана', async () => {
    await createRestaurantFromDeal(page, restaurantData);
    await goToWorkspace(page, authLocators.workSpaceSme, authLocators.restaurantInSme);
    await fastFilterSearch(page, 'Название', brandData['Название']);
    await changeAnyFieldInRegister(page, [brandData['Название']], 'Внешний идентификатор контента', restaurantData['Внешний идентификатор контента']);
  });

  await test.step('Авторизация пользователя', async () => {
    await logoutAsUser(page);
    await loginAsUser(page, env.users.leaderB2B);
  });

  await test.step('Открываем карточку сделки', async () => {
    await goToWorkspace(page, authLocators.workSpaceB2b, authLocators.dealInB2b);
    await fastFilterSearch(page, 'Название', opportunityData['Название']);
    await openElement(page, opportunityData['Название']);
  });

  await test.step('Основной ТК - проверяем воронку сделки', async () => {
    await goToVoronkaSME(page);
  });
});

import { fakerRU as faker } from '@faker-js/faker';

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
 * Возвращает псевдослучайный индекс для массива.
 * Использует комбинацию текущей временной метки и счётчика вызовов.
 * @param {unknown[]} array - массив, для которого нужен случайный индекс.
 * @returns {number} целое число от 0 до array.length - 1.
 */
export function getRandomIndex(array) {

    const timestamp = Date.now();
    // Вычисляем индекс: остаток от деления на длину массива
    const randomIndex = timestamp % array.length;
    return randomIndex;
}

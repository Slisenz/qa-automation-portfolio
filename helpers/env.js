const requiredKeys = [
    'CRM_BASE_URL',
    'CRM_SYS_ADMIN_LOGIN',
    'CRM_SYS_ADMIN_PASSWORD',
    'CRM_LEADER_B2B_LOGIN',
    'CRM_LEADER_B2B_PASSWORD',
    'CRM_LEADER_CONTACT_NAME',
    'CRM_TEST_CONTRAGENT_NAME',
    'CRM_TEST_CONTRAGENT_INN',
    'CRM_TEST_CONTRAGENT_KPP',
];

/** @param {string} key */
function readSetting(key) {
    const value = process.env[key];
    if (!value?.trim()) throw new Error(`Заполните параметр тестового стенда: ${key}`);
    return value;
}

export default {
    assertConfigured() {
        const missing = requiredKeys.filter(key => !process.env[key]?.trim());
        if (missing.length) {
            throw new Error(`Заполните параметры тестового стенда: ${missing.join(', ')}`);
        }
    },
    users: {
        get sys_admin() {
            return { login: readSetting('CRM_SYS_ADMIN_LOGIN'), password: readSetting('CRM_SYS_ADMIN_PASSWORD') };
        },
        get leaderB2B() {
            return { login: readSetting('CRM_LEADER_B2B_LOGIN'), password: readSetting('CRM_LEADER_B2B_PASSWORD') };
        },
    },
    get variables() {
        return {
            leaderContactName: readSetting('CRM_LEADER_CONTACT_NAME'),
            contragentName: readSetting('CRM_TEST_CONTRAGENT_NAME'),
            contragentInn: readSetting('CRM_TEST_CONTRAGENT_INN'),
            contragentKpp: readSetting('CRM_TEST_CONTRAGENT_KPP'),
        };
    },
};

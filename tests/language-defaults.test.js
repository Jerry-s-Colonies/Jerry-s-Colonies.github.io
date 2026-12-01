const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const root = path.join(__dirname, '..');

function adminLanguage(saved, config) {
    const values = new Map(saved ? [['frontier_web_lang', saved]] : []);
    const elements = new Map();
    const document = {
        documentElement: { setAttribute() {} },
        getElementById(id) {
            if (!elements.has(id)) elements.set(id, { options: [], textContent: '' });
            return elements.get(id);
        },
        querySelectorAll: () => [],
        querySelector: () => null,
        addEventListener(event, callback) { if (event === 'DOMContentLoaded') this.start = callback; }
    };
    const context = vm.createContext({
        document,
        window: { FRONTIER_WEB_CONFIG: config },
        navigator: { language: 'fr-FR' },
        localStorage: {
            getItem: key => values.get(key) || null,
            setItem: (key, value) => values.set(key, value)
        },
        fetch: () => new Promise(() => {})
    });
    vm.runInContext(fs.readFileSync(path.join(root, 'admin', 'admin.js'), 'utf8'), context);
    document.start();
    return { lang: document.documentElement.lang, label: elements.get('loginLangBtn').textContent };
}

function accountLabel({ lang = null, saved = {}, blocked = false } = {}) {
    const nodes = [];
    const body = { appendChild() {}, contains: () => false };
    const document = {
        readyState: 'complete',
        body,
        documentElement: { getAttribute: () => lang },
        querySelectorAll: () => [],
        querySelector: () => null,
        createElement(tag) {
            const node = {
                tag, classList: { add() {}, remove() {} },
                appendChild() {}, addEventListener() {}
            };
            nodes.push(node);
            return node;
        }
    };
    const context = vm.createContext({
        window: {}, document,
        localStorage: {
            getItem(key) {
                if (blocked) throw new Error('Storage unavailable');
                return saved[key] || null;
            }
        }
    });
    vm.runInContext(fs.readFileSync(path.join(root, 'assets', 'js', 'frontier-account.js'), 'utf8'), context);
    return nodes.find(node => node.className === 'fe-acct-trigger-label').textContent;
}

test('admin defaults to English with or without configuration for a French browser', () => {
    const configContext = vm.createContext({ window: {} });
    vm.runInContext(fs.readFileSync(path.join(root, 'admin', 'config.js'), 'utf8'), configContext);
    assert.equal(adminLanguage(null, configContext.window.FRONTIER_WEB_CONFIG).lang, 'en');
    assert.deepEqual(adminLanguage(null, undefined), { lang: 'en', label: 'Lang: EN' });
});

test('admin respects a saved French choice and an explicit French configuration', () => {
    assert.equal(adminLanguage('fr', { defaultLang: 'en' }).lang, 'fr');
    assert.equal(adminLanguage(null, { defaultLang: 'fr' }).lang, 'fr');
});

test('account defaults to English and respects explicit French choices', () => {
    assert.equal(accountLabel(), 'Sign In');
    assert.equal(accountLabel({ blocked: true }), 'Sign In');
    assert.equal(accountLabel({ lang: 'fr' }), 'Connexion');
    assert.equal(accountLabel({ lang: 'en', saved: { frontier_lang: 'fr' } }), 'Connexion');
});

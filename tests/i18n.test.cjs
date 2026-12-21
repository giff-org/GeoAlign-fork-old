const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const en = JSON.parse(fs.readFileSync('_locales/en/messages.json'));
const zh = JSON.parse(fs.readFileSync('_locales/zh_CN/messages.json'));
assert.deepEqual(Object.keys(zh).sort(), Object.keys(en).sort());
for (const key of Object.keys(en)) {
  assert.notEqual(en[key].message, '');
  assert.notEqual(zh[key].message, '');
  const placeholders = (s) => [...String(s).matchAll(/\$\d+/g)].map((m) => m[0]).sort();
  assert.deepEqual(placeholders(en[key].message), placeholders(zh[key].message), key);
}
const context = vm.createContext({ console });
vm.runInContext(fs.readFileSync('js/i18n.js', 'utf8'), context);
const i18n = context.LocationGuardI18n;
assert.equal(i18n.resolveLanguage('auto', 'zh-CN'), 'zh_CN');
assert.equal(i18n.resolveLanguage('auto', 'zh-SG'), 'zh_CN');
assert.equal(i18n.resolveLanguage('auto', 'zh-Hans-CN'), 'zh_CN');
assert.equal(i18n.resolveLanguage('auto', 'en-US'), 'en');
assert.equal(i18n.resolveLanguage('en', 'zh-CN'), 'en');
assert.equal(i18n.resolveLanguage('zh_CN', 'en-US'), 'zh_CN');
console.log('i18n smoke ok');
for (const file of ['popup.html', 'options.html', 'demo.html', 'faq.html']) {
  const source = fs.readFileSync(file, 'utf8');
  for (const match of source.matchAll(/data-i18n(?:-attr)?="([^"]+)"/g)) {
    for (const part of match[1].split(',')) {
      const key = part.includes(':') ? part.split(':')[1] : part;
      assert.ok(en[key] && zh[key] && en[key].message && zh[key].message, `${file} references missing i18n key ${key}`);
    }
  }
}
for (const file of fs.readdirSync('js', { recursive: true }).filter((name) => name.endsWith('.js'))) {
  const source = fs.readFileSync(`js/${file}`, 'utf8');
  for (const match of source.matchAll(/\bt\(\s*['"]([^'"]+)['"]/g)) {
    assert.ok(en[match[1]] && zh[match[1]], `${file} references missing i18n key ${match[1]}`);
  }
}

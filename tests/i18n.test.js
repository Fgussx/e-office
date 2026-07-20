const { t, translations } = require('../services/i18n.service');

describe('i18n Service', () => {
  test('returns Indonesian by default', () => {
    expect(t('common.save')).toBe('Simpan');
  });

  test('returns English when specified', () => {
    expect(t('common.save', 'en')).toBe('Save');
  });

  test('nested key works', () => {
    expect(t('nav.home')).toBe('Home');
    expect(t('auth.loginBtn')).toBe('Masuk');
  });

  test('unknown key returns key itself', () => {
    expect(t('nonexistent.key')).toBe('nonexistent.key');
  });

  test('has all required namespaces', () => {
    const keys = ['app', 'nav', 'common', 'auth', 'surat', 'disposisi', 'dashboard', 'audit', 'errors'];
    keys.forEach(key => {
      expect(translations.id[key]).toBeDefined();
      expect(translations.en[key]).toBeDefined();
    });
  });
});

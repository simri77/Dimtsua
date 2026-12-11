import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import am from './am.json';
import en from './en.json';
import om from './om.json';

export const SUPPORTED_LANGUAGES = [
  { code: 'am', label: 'አማርኛ' },
  { code: 'om', label: 'Afaan Oromoo' },
  { code: 'en', label: 'English' },
] as const;

export type AppLanguage = (typeof SUPPORTED_LANGUAGES)[number]['code'];

const STORAGE_KEY = 'hv_admin_lang';

function getInitialLanguage(): AppLanguage {
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === 'am' || saved === 'om' || saved === 'en') {
    return saved;
  }
  return 'am';
}

const initialLanguage = getInitialLanguage();
document.documentElement.lang = initialLanguage;

void i18n.use(initReactI18next).init({
  resources: {
    am: { translation: am },
    om: { translation: om },
    en: { translation: en },
  },
  lng: initialLanguage,
  fallbackLng: 'am',
  interpolation: {
    escapeValue: false,
  },
});

export function setAppLanguage(lang: AppLanguage): void {
  window.localStorage.setItem(STORAGE_KEY, lang);
  document.documentElement.lang = lang;
  void i18n.changeLanguage(lang);
}

export default i18n;

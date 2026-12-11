import { LanguageCode } from '../types';

export interface TranslationDictionary {
  brandName: string;
  brandEthiopic: string;
  languageName: string;
  nav: {
    home: string;
    findHelp: string;
    askQuestion: string;
    shareStory: string;
    followUp: string;
    login: string;
    logout: string;
    menu: string;
    closeMenu: string;
    otherLanguages: string;
    otherLanguagesNotice: string;
  };
  languagePrompt: {
    heading: string;
    subheading: string;
    selectedNotice: string;
  };
  home: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    primaryCta: string;
    secondaryCta: string;
    audioTitle: string;
    audioDescription: string;
    howItWorksTitle: string;
    howItWorksSubtitle: string;
    step1Title: string;
    step1Body: string;
    step2Title: string;
    step2Body: string;
    step3Title: string;
    step3Body: string;
    categoriesTitle: string;
    categoriesSubtitle: string;
    privacyTitle: string;
    privacyBody: string;
    privacyLink: string;
    emergencyHeading: string;
    emergencyBody: string;
    emergencyLink: string;
  };
  safetyNotice: {
    pendingTranslationBanner: string;
  };
  footer: {
    tagline: string;
    platformLinks: string;
    supportLinks: string;
    privacyTitle: string;
    privacyNote: string;
    contactTitle: string;
    contactDemoNote: string;
    copyright: string;
  };
}

export const TRANSLATIONS: Record<LanguageCode, TranslationDictionary> = {
  en: {
    brandName: 'Her Voice',
    brandEthiopic: 'ድምጽዋ',
    languageName: 'English',
    nav: {
      home: 'Home',
      findHelp: 'Find Help',
      askQuestion: 'Ask a Question',
      shareStory: 'Share a Story',
      followUp: 'Follow Up',
      login: 'Login',
      logout: 'Log Out',
      menu: 'Menu',
      closeMenu: 'Close',
      otherLanguages: 'Other languages',
      otherLanguagesNotice:
        'Additional Ethiopian languages (such as Tigrinya, Af-Somali, Sidama, and Wolaytta) are planned to be produced in the future.',
    },
    languagePrompt: {
      heading: 'Choose your language',
      subheading: 'You can switch languages anytime from the top menu.',
      selectedNotice: 'Language set to English.',
    },
    home: {
      heroEyebrow: 'Private · Multilingual · Consent-Based Support',
      heroTitle: 'Your Voice. Your Strength. Your Safe Space.',
      heroSubtitle:
        'Every woman deserves to be heard, respected, and supported. Find trusted resources, ask questions, and access support at your own pace.',
      primaryCta: 'I Need Help',
      secondaryCta: 'Find Support',
      audioTitle: 'Listen to how Her Voice works',
      audioDescription:
        'Audio guidance placeholder in English. Verified native studio recordings will be linked here.',
      howItWorksTitle: 'How Her Voice supports you',
      howItWorksSubtitle:
        'Simple, private steps designed so you remain in control of what you share and who you connect with.',
      step1Title: '1. Find information',
      step1Body:
        'Browse support directories and plain-language guidance by town or language without sharing your GPS location.',
      step2Title: '2. Choose the support you need',
      step2Body:
        'Request counseling, legal help, healthcare, safety planning, or general information—name and phone are always optional.',
      step3Title: '3. Connect safely, with your consent',
      step3Body:
        'Nothing is shared with any organization unless you explicitly review the details and choose Agree.',
      categoriesTitle: 'Types of support you can explore',
      categoriesSubtitle:
        'Select any area to start a private request or search demonstration support organizations.',
      privacyTitle: 'Built for privacy, dignity, and shared-device realities',
      privacyBody:
        'You do not need an account, email, or phone number to seek help here. We explain clearly what information is collected, who can see it, and the limits of privacy on shared phones or public networks.',
      privacyLink: 'Read Privacy & Safety Guide',
      emergencyHeading: 'Important Emergency Notice',
      emergencyBody:
        'Her Voice (ድምጽዋ) is NOT an emergency response service and cannot dispatch immediate rescue. If you are in immediate physical danger, please reach out to trusted local emergency services, a nearby health center, or local authorities.',
      emergencyLink: 'View Emergency Information',
    },
    safetyNotice: {
      pendingTranslationBanner: '',
    },
    footer: {
      tagline:
        'A privacy-first platform helping girls and women in rural Ethiopia access support with dignity and consent.',
      platformLinks: 'Support & Actions',
      supportLinks: 'Guidance & Trust',
      privacyTitle: 'Privacy Reminder',
      privacyNote:
        'Use Private / Incognito browsing on shared devices and clear your browser history after visiting. Follow Up tracking requires account login for added privacy.',
      contactTitle: 'Platform Information',
      contactDemoNote:
        'Frontend prototype with demonstration data only. Official regional contact points will be published upon verification.',
      copyright: 'Her Voice (ድምጽዋ) · User-Facing Prototype',
    },
  },
  am: {
    brandName: 'Her Voice',
    brandEthiopic: 'ድምጽዋ',
    languageName: 'አማርኛ',
    nav: {
      home: 'መነሻ',
      findHelp: 'እርዳታ ፈልግ',
      askQuestion: 'ጥያቄ ጠይቅ',
      shareStory: 'ታሪክ አጋራ',
      followUp: 'ክትትል',
      login: 'ግባ',
      logout: 'ውጣ',
      menu: 'ምናሌ',
      closeMenu: 'ዝጋ',
      otherLanguages: 'ሌሎች ቋንቋዎች',
      otherLanguagesNotice:
        'ተጨማሪ የኢትዮጵያ ቋንቋዎች (ትግርኛ፣ ሶማሊኛ፣ ሲዳምኛ፣ ወላይትኛ) ወደፊት የሚዘጋጁ ይሆናሉ። (Additional languages are planned to be produced in the future.)',
    },
    languagePrompt: {
      heading: 'ቋንቋዎን ይምረጡ',
      subheading: 'በማንኛውም ጊዜ ከላይ ካለው ምናሌ ቋንቋ መቀየር ይችላሉ።',
      selectedNotice: 'ቋንቋ ወደ አማርኛ ተቀይሯል።',
    },
    home: {
      heroEyebrow: 'ሚስጥራዊ · ብዙ ቋንቋ · በፈቃድ ላይ የተመሰረተ',
      heroTitle: 'ድምጽዎ። ጥንካሬዎ። ደህንነቱ የተጠበቀ ቦታዎ።',
      heroSubtitle:
        '[Verified Amharic translation pending for full safety guidance — English reference]: Every woman deserves to be heard, respected, and supported. Find trusted resources, ask questions, and access support at your own pace.',
      primaryCta: 'እርዳታ እፈልጋለሁ',
      secondaryCta: 'ድጋፍ ፈልግ',
      audioTitle: 'ድምጽዋ እንዴት እንደሚሰራ ያዳምጡ',
      audioDescription:
        '[Verified Amharic audio recording pending] — Placeholder guidance preview shown.',
      howItWorksTitle: 'ድምጽዋ እንዴት ይረዳዎታል?',
      howItWorksSubtitle:
        '[Verified Amharic translation pending — English reference]: Simple, private steps designed so you remain in control of what you share and who you connect with.',
      step1Title: '1. መረጃ ያግኙ',
      step1Body:
        '[Verified Amharic translation pending — English reference]: Browse support directories and plain-language guidance by town or language without sharing your GPS location.',
      step2Title: '2. የሚፈልጉትን እርዳታ ይምረጡ',
      step2Body:
        '[Verified Amharic translation pending — English reference]: Request counseling, legal help, healthcare, safety planning, or general information—name and phone are always optional.',
      step3Title: '3. በፈቃድዎ በደህና ይገናኙ',
      step3Body:
        '[Verified Amharic translation pending — English reference]: Nothing is shared with any organization unless you explicitly review the details and choose Agree.',
      categoriesTitle: 'ሊመረምሯቸው የሚችሉ የድጋፍ ዓይነቶች',
      categoriesSubtitle:
        '[Verified Amharic translation pending — English reference]: Select any area to start a private request or search demonstration support organizations.',
      privacyTitle: 'ለግላዊነት እና ለክብር የተዘጋጀ',
      privacyBody:
        '[Verified Amharic safety translation pending — English reference]: You do not need an account, email, or phone number to seek help here. We explain clearly what information is collected, who can see it, and the limits of privacy on shared phones or public networks.',
      privacyLink: 'የግላዊነት እና ደህንነት መመሪያ',
      emergencyHeading: 'አስፈላጊ የአደጋ ጊዜ ማሳሰቢያ',
      emergencyBody:
        '[Verified Amharic emergency translation pending — English safety notice]: Her Voice (ድምጽዋ) is NOT an emergency response service and cannot dispatch immediate rescue. If you are in immediate physical danger, please reach out to trusted local emergency services, a nearby health center, or local authorities.',
      emergencyLink: 'የአደጋ ጊዜ መረጃ ይመልከቱ',
    },
    safetyNotice: {
      pendingTranslationBanner:
        'የአማርኛ ቋንቋ ተመርጧል። ለደህንነት እና ለህክምና/ህጋዊ ትክክለኛነት የተረጋገጠ የአማርኛ ትርጉም እስኪጠናቀቅ ድረስ ወሳኝ መመሪያዎች በእንግሊዝኛ ማጣቀሻ ይታያሉ።',
    },
    footer: {
      tagline:
        'በገጠር ኢትዮጵያ የሚገኙ ልጃገረዶችና ሴቶች በክብር እና በፈቃድ ድጋፍ እንዲያገኙ የሚያግዝ መድረክ።',
      platformLinks: 'ድጋፍ እና እርምጃዎች',
      supportLinks: 'መመሪያ እና እምነት',
      privacyTitle: 'የግላዊነት ማሳሰቢያ',
      privacyNote:
        '[Verified Amharic translation pending — English reference]: Use Private / Incognito browsing on shared devices and clear your browser history after visiting. Follow Up tracking requires account login for added privacy.',
      contactTitle: 'የመድረክ መረጃ',
      contactDemoNote:
        '[Demo prototype] Official regional contact points will be published upon verification.',
      copyright: 'Her Voice (ድምጽዋ) · User-Facing Prototype',
    },
  },
  om: {
    brandName: 'Her Voice',
    brandEthiopic: 'ድምጽዋ',
    languageName: 'Afaan Oromoo',
    nav: {
      home: 'Fuula Jalqabaa',
      findHelp: 'Gargaarsa Barbaadi',
      askQuestion: 'Gaaffii Gaafadhu',
      shareStory: 'Seenaa Qoodi',
      followUp: 'Hordoffii',
      login: 'Seeni',
      logout: 'Bahi',
      menu: 'Baafata',
      closeMenu: 'Cufi',
      otherLanguages: 'Afaanota biroo',
      otherLanguagesNotice:
        'Afaanota Itoophiyaa dabalataa (kan akka Tigrinya, Afaan Somaalee, Sidaamaa fi Wolayittaa) gara fuulduraatti kan qophaa’an ta’a. (Additional languages are planned to be produced in the future.)',
    },
    languagePrompt: {
      heading: 'Afaan keessan filadhaa',
      subheading: 'Yeroo barbaaddanitti baafata gubbaa irraa afaan jijjiiruu dandeessu.',
      selectedNotice: 'Afaan gara Afaan Oromootti jijjiirameera.',
    },
    home: {
      heroEyebrow: 'Icciitii · Afaan Hedduu · Hayyama Keessaniin',
      heroTitle: 'Sagalee Keessan. Cimina Keessan. Iddoo Nagaa Keessan.',
      heroSubtitle:
        '[Verified Afaan Oromoo safety translation pending — English reference]: Every woman deserves to be heard, respected, and supported. Find trusted resources, ask questions, and access support at your own pace.',
      primaryCta: 'Gargaarsa Nan Barbaada',
      secondaryCta: 'Gargaarsa Barbaadi',
      audioTitle: 'Akkaataa Her Voice itti hojjetu dhaggeeffadhaa',
      audioDescription:
        '[Verified Afaan Oromoo audio recording pending] — Placeholder guidance preview shown.',
      howItWorksTitle: 'Her Voice akkamitti isin gargaara?',
      howItWorksSubtitle:
        '[Verified Afaan Oromoo translation pending — English reference]: Simple, private steps designed so you remain in control of what you share and who you connect with.',
      step1Title: '1. Odeeffannoo argadhaa',
      step1Body:
        '[Verified Afaan Oromoo translation pending — English reference]: Browse support directories and plain-language guidance by town or language without sharing your GPS location.',
      step2Title: '2. Gargaarsa barbaaddan filadhaa',
      step2Body:
        '[Verified Afaan Oromoo translation pending — English reference]: Request counseling, legal help, healthcare, safety planning, or general information—name and phone are always optional.',
      step3Title: '3. Hayyama keessaniin nagaaan wal qunnamaa',
      step3Body:
        '[Verified Afaan Oromoo translation pending — English reference]: Nothing is shared with any organization unless you explicitly review the details and choose Agree.',
      categoriesTitle: 'Gosa gargaarsaa ilaaluu dandeessan',
      categoriesSubtitle:
        '[Verified Afaan Oromoo translation pending — English reference]: Select any area to start a private request or search demonstration support organizations.',
      privacyTitle: 'Icciitii fi kabajaaf kan ijaarame',
      privacyBody:
        '[Verified Afaan Oromoo safety translation pending — English reference]: You do not need an account, email, or phone number to seek help here. We explain clearly what information is collected, who can see it, and the limits of privacy on shared phones or public networks.',
      privacyLink: 'Qajeelfama Icciitii fi Nageenyaa',
      emergencyHeading: 'Beeksisa Yeroo Balaa Barbaachisaa',
      emergencyBody:
        '[Verified Afaan Oromoo emergency translation pending — English safety notice]: Her Voice (ድምጽዋ) is NOT an emergency response service and cannot dispatch immediate rescue. If you are in immediate physical danger, please reach out to trusted local emergency services, a nearby health center, or local authorities.',
      emergencyLink: 'Odeeffannoo Yeroo Balaa Ilaali',
    },
    safetyNotice: {
      pendingTranslationBanner:
        'Afaan Oromoo filatameera. Qajeelfamni nageenyaa, fayyaa fi seeraa hiikkaan mirkanaa’e hanga qophaa’utti, odeeffannoon murteessaan wabii Afaan Ingilizii waliin dhiyaata.',
    },
    footer: {
      tagline:
        'Waltajjii shamarranii fi dubartoota baadiyyaa Itoophiyaa kabajaa fi hayyama isaaniitiin gargaarsa argachuuf gargaaru.',
      platformLinks: 'Gargaarsaa fi Tarkaanfiiwwan',
      supportLinks: 'Qajeelfama fi Amantaa',
      privacyTitle: 'Yaadachiisa Icciitii',
      privacyNote:
        '[Verified Afaan Oromoo translation pending — English reference]: Use Private / Incognito browsing on shared devices and clear your browser history after visiting. Follow Up tracking requires account login for added privacy.',
      contactTitle: 'Odeeffannoo Waltajjii',
      contactDemoNote:
        '[Demo prototype] Official regional contact points will be published upon verification.',
      copyright: 'Her Voice (ድምጽዋ) · User-Facing Prototype',
    },
  },
};

import { Inject, Injectable, LOCALE_ID } from '@angular/core';
import { Subscription } from 'rxjs';
import { TranslateService, LangChangeEvent } from '@ngx-translate/core';
import { environment } from 'src/environments/environment';
import { DOCUMENT } from '@angular/common';
import * as enUS from '../../translations/en-US.json';
import * as heIL from '../../translations/he-IL.json';

const lazyLanguagesDic: {
  [key in keyof typeof languageEnum]+?: Promise<{ default: object }>;
} = {
  fr: import('../../translations/fr.json'),
  es: import('../../translations/es.json'),
  ru: import('../../translations/ru.json'),
};

const languageKey = 'language';

export enum languageEnum {
  'en-US' = 1,
  'he-IL' = 2,
  fr,
  es,
  ru,
}

@Injectable({
  providedIn: 'root',
})
export class I18nService {
  defaultLanguage!: string;
  supportedLanguages!: string[];

  private langChangeSubscription!: Subscription;

  public setTranslation(lang: string = localStorage.getItem(languageKey)) {
    const fixLang: keyof typeof languageEnum = lang as any;
    // switch (fixLang) {
    //   // case 'en-US': {
    //   //   lazyLanguagesDi?.[fixLang].then((data) => {
    //   //     this.translateService.setTranslation(lang, data);
    //   //   });
    //   //   break;
    //   // }
    //   // case 'he-IL':
    //   //   lazyLanguagesDi?.[fixLang].then((data) => {
    //   //     this.translateService.setTranslation(lang, data);
    //   //   });
    //   //   break;
    //   // case 'none':
    //   //   this.translateService.setTranslation('', {});
    //   default: {
    //     debugger
    //     lazyLanguagesDic?.[fixLang].then((data) => {
    //       this.translateService.setTranslation(lang, data?.default || data);
    //     });
    //     break;
    //   }
    // }
    if (
      fixLang &&
      !(['en-US', 'he-IL'] as (keyof typeof languageEnum)[])?.includes(fixLang)
    ) {
      lazyLanguagesDic?.[fixLang].then((data) => {
        this.translateService.setTranslation(fixLang, data?.default || data);
      });
    }
    {
      switch (fixLang) {
        case 'he-IL':
          this.translateService.setTranslation(fixLang, heIL);
          break;
        default: {
          this.translateService.setTranslation('en-US', enUS);
          break;
        }
      }
    }
    this.handleRtl();
  }

  constructor(
    private translateService: TranslateService,
    @Inject(DOCUMENT) private document: Document,
    @Inject(LOCALE_ID) public locale: string
  ) {
    this.setTranslation();
    this.langChangeSubscription = this.translateService.onLangChange.subscribe(
      (event: LangChangeEvent) => {
        localStorage.setItem(languageKey, event.lang);
      }
    );
    // can be short like he-IL
    const userLanguage: string = this.getUsersLocale(locale);
    this.init(
      environment?.supportedLanguages?.find((i) =>
        i?.startsWith(userLanguage)
      ) || environment.defaultLanguage,
      environment.supportedLanguages
    );
    // Warning: this subscription will always be alive for the app's lifetime
  }

  /**
   * Initializes i18n for the application.
   * Loads language from local storage if present, or sets default language.
   * @param defaultLanguage The default language to use.
   * @param supportedLanguages The list of supported languages.
   */
  private init(defaultLanguage: string, supportedLanguages: string[]) {
    this.defaultLanguage = defaultLanguage;
    this.document.documentElement.lang = defaultLanguage; 
    this.supportedLanguages = [...supportedLanguages /** , 'none' */];
    this.translateService.addLangs(this.supportedLanguages);
    this.translateService.setDefaultLang(this.defaultLanguage);
    this.language = defaultLanguage;
    this.setTranslation(this.language);
  }

  private getUsersLocale(defaultValue: string): string {
    if (
      typeof window === 'undefined' ||
      typeof window.navigator === 'undefined'
    ) {
      return defaultValue;
    }
    const wn = window.navigator as any;
    let lang = wn.languages ? wn.languages[0] : defaultValue;
    lang = lang || wn.language || wn.browserLanguage || wn.userLanguage;
    return lang;
  }

  /**
   * Cleans up language change subscription.
   */
  destroy() {
    if (this.langChangeSubscription) {
      this.langChangeSubscription.unsubscribe();
    }
  }

  /**
   * Sets the current language.
   * Note: The current language is saved to the local storage.
   * If no parameter is specified, the language is loaded from local storage (if present).
   * @param language The IETF language code to set.
   */
  set language(language: string) {
    language =
      language ||
      localStorage.getItem(languageKey) ||
      this.translateService.getBrowserCultureLang();
    let isSupportedLanguage = this.supportedLanguages.includes(language);

    // If no exact match is found, search without the region
    if (language && !isSupportedLanguage) {
      language = language.split('-')[0];
      language =
        this.supportedLanguages.find((supportedLanguage) =>
          supportedLanguage.startsWith(language)
        ) || '';
      isSupportedLanguage = Boolean(language);
    }

    // Fallback if language is not supported
    if (!isSupportedLanguage) {
      language = this.defaultLanguage;
    }
    this.translateService.use(language);
  }

  // public isRtlValue: boolean

  /**
   * Gets the current language.
   * @return The current language code.
   */
  get language(): string {
    return this.translateService.currentLang;
  }

  public handleRtl() {
    const isRtl = this.language === 'he-IL';
    this.document.documentElement.setAttribute('dir', !!isRtl ? 'rtl' : 'ltr');
  }
}

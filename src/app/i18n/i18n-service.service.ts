import { Inject, Injectable } from '@angular/core';
import { Subscription } from 'rxjs';
import { TranslateService, LangChangeEvent } from '@ngx-translate/core';
import * as enUS from '../../translations/en-US.json';
import * as heIL from '../../translations/he-IL.json';
import { environment } from 'src/environments/environment';
import { DOCUMENT } from '@angular/common';

const languageKey = 'language';

export enum languageEnum {
  'en-US' = 1,
  'he-IL' = 2,
}

@Injectable({
  providedIn: 'root',
})
export class I18nService {
  defaultLanguage!: string;
  supportedLanguages!: string[];

  private langChangeSubscription!: Subscription;

  public setTranslation(lang: string = localStorage.getItem(languageKey)) {
    switch (lang) {
      case languageEnum[languageEnum['en-US']]:
        this.translateService.setTranslation(
          lang,
          enUS
        )
        break;
      case languageEnum[languageEnum['he-IL']]:
        this.translateService.setTranslation(
          lang,
          heIL
        );
        break;
      // case 'none':
      //   this.translateService.setTranslation('', {});
      default:
        this.translateService.setTranslation(
          'he-IL',
          heIL
        );
        this.translateService.setTranslation(
          'en-US',
          enUS
        );
        break;
    }
    this.handleRtl()
  }

  constructor(
    private translateService: TranslateService,
    @Inject(DOCUMENT) private document: Document
  ) {
    this.setTranslation(null);
    this.langChangeSubscription = this.translateService.onLangChange.subscribe((event: LangChangeEvent) => {
      localStorage.setItem(languageKey, event.lang);
      this.setTranslation();
    });
    this.init(environment.defaultLanguage, environment.supportedLanguages);
    // Warning: this subscription will always be alive for the app's lifetime
  }

  /**
   * Initializes i18n for the application.
   * Loads language from local storage if present, or sets default language.
   * @param defaultLanguage The default language to use.
   * @param supportedLanguages The list of supported languages.
   */
  init(defaultLanguage: string, supportedLanguages: string[]) {
    this.defaultLanguage = defaultLanguage;
    this.supportedLanguages = [...supportedLanguages, 'none'];
    this.translateService.addLangs(this.supportedLanguages)
    this.translateService.setDefaultLang(this.defaultLanguage);
    this.language = '';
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
    language = language || localStorage.getItem(languageKey) || this.translateService.getBrowserCultureLang();
    let isSupportedLanguage = this.supportedLanguages.includes(language);

    // If no exact match is found, search without the region
    if (language && !isSupportedLanguage) {
      language = language.split('-')[0];
      language = this.supportedLanguages.find((supportedLanguage) => supportedLanguage.startsWith(language)) || '';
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
    const isRtl = this.language === 'he-IL'
    this.document.documentElement.setAttribute('dir', !!isRtl ? 'rtl' : 'ltr');
  }
}

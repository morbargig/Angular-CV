import {
  Component,
  OnDestroy,
  OnInit,
  Inject,
} from '@angular/core';
import { DomSanitizer } from '@angular/platform-browser';
import { ApiService, Pdf } from './services/api.service';
import { I18nService } from './i18n/i18n-service.service';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { takeUntil } from 'rxjs/operators';
import { of } from 'rxjs';
import { WindowsSizeHandleService } from './services/windows-size-handle.service';
import { BaseComponent } from './core/base/base.component';
import { GoogleAuthProvider, User } from 'firebase/auth';
import { DOCUMENT } from '@angular/common';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.less'],
})
export class AppComponent extends BaseComponent implements OnInit, OnDestroy {
  readonly currentYear = new Date().getFullYear();
  pdf: Pdf;
  private pdfRequest = 0;
  selectedLanguage: keyof Omit<Pdf, 'language'> = 'EngPDF';
  loading = true;
  errorMessage = '';
  pdfHref = '';

  get hasPdf(): boolean { return !!this.pdfHref; }
  openMenu = false;
  fileUrl: string;
  uploadedImage: File;
  url: any;
  buttonsText: { name: keyof Omit<Pdf, 'language'> }[] = [
    { name: 'EngPDF' },
    { name: 'HebPDF' },
    { name: 'linkedin' },
  ];

  public get isAdmin(): boolean {
    return this?.user?.email === 'morbargig@gmail.com';
  }

  private user: User;

  constructor(
    private PdfApi: ApiService,
    private sanitizer: DomSanitizer,
    private i18nService: I18nService,
    public auth: AngularFireAuth,
    private windowsSizeHandleService: WindowsSizeHandleService,
    // private cd: ChangeDetectorRef,
    @Inject(DOCUMENT) public document: Document
  ) {
    super();
    this.windowsSizeHandleService?.ngOnInit();

    this.auth.user
      ?.pipe(takeUntil(this.destroyed))
      .subscribe((user) => (this.user = user));
  }

  public get isMobile(): boolean {
    return this.windowsSizeHandleService?.isMobile;
  }

  safeUrl(url: string) {
    this.url = this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  ngOnInit() {
    this.PdfApi.getPdf.valueChanges()
      .pipe(takeUntil(this.destroyed))
      .subscribe({
        next: (data) => {
          this.pdf = data;
          this.loading = false;
          this.getPDF(this.selectedLanguage);
        },
        error: () => {
          this.loading = false;
          this.errorMessage = 'The resume could not be loaded. Please try again later or contact me directly.';
        },
      });
  }

  newPdf() {
    this.PdfApi.newPdf();
  }

  handleImage = (e: Event) => {
    const image: File = ((e?.target as any)?.files as File[])?.[0];
    if (image && image.type !== 'application/pdf') {
      this.errorMessage = 'Please choose a PDF file.';
      return;
    }
    this.uploadedImage = image;
    if (!!image) {
      this.handleUpload();
    }
  };

  handleUpload = () => {
    const { uploadedImage } = this;
    this.PdfApi.uploadPdf(uploadedImage)
      ?.toPromise()
      .then((url) => {
        this.fileUrl = url;
        this.updatePdf();
      }).catch(() => this.errorMessage = 'The upload failed. Please try again.');
  };

  login = () => this.auth.signInWithPopup(new GoogleAuthProvider());
  logout = (): Promise<void> =>
    !!this.user ? this.auth.signOut() : of(null)?.toPromise();

  adminLogin = () => this.logout()?.then(() => this.login());

  updatePdf() {
    const language = this.selectedLanguage;
    const pdf = this.fileUrl;
    const upDate = {
      ...this.pdf,
      [language]: pdf,
      language: language,
    };
    this.PdfApi.updatePdf(upDate).pipe(takeUntil(this.destroyed)).subscribe({
      error: () => this.errorMessage = 'The upload could not be saved. Please try again.',
    });
  }

  async getPDF(name: keyof Omit<Pdf, 'language'>) {
    this.selectedLanguage = name;
    const request = ++this.pdfRequest;
    this.pdfHref = '';
    this.errorMessage = '';
    this.loading = !!this.pdf?.[name];
    const candidate = this.pdf?.[name];
    if (candidate) {
      try {
        const parsed = new URL(candidate);
        if (parsed.protocol === 'https:') {
          const response = await fetch(parsed.href, { method: 'HEAD', signal: AbortSignal.timeout(15000) });
          if (request !== this.pdfRequest) return;
          if (!response.ok) throw new Error('Document unavailable');
          this.pdfHref = parsed.href;
          this.safeUrl(this.pdfHref);
        }
      } catch {
        if (request !== this.pdfRequest) return;
        this.errorMessage = 'The resume host is currently unavailable. Please contact me for a copy.';
      }
    }
    if (request === this.pdfRequest) this.loading = false;
  }

  ngOnDestroy() {
    this.i18nService.destroy();
    super.ngOnDestroy();
    this.windowsSizeHandleService?.ngOnDestroy();
  }
}

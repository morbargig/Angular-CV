import {
  Component,
  OnDestroy,
  OnInit,
  ViewChild,
  ElementRef,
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

enum languageTypeEnum {
  EngPDF = 1,
  linkedin = 1,
  HebPDF = 2,
}
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.less'],
})
export class AppComponent extends BaseComponent implements OnInit, OnDestroy {
  pdf: Pdf;
  openMenu: boolean = false;
  changePdf: boolean = false;
  fileUrl: any = undefined;
  uploadedImage: any = undefined;
  url: any =
    'https://firebasestorage.googleapis.com/v0/b/morbargig-a81d2.appspot.com/o/CV%2Fno-photo-available.png?alt=media&token=27b382af-7a35-4551-ade9-5edb5271df6b';
  buttonsText: { name: string }[] = [
    { name: 'EngPDF' },
    { name: 'HebPDF' },
    { name: 'linkedin' },
  ];

  public get isAdmin(): boolean {
    return this?.user?.email === 'morbargig@gmail.com';
  }

  @ViewChild('headerView', { static: false })
  headerView?: ElementRef<HTMLDivElement>;
  viewHeight: number;

  get pdfViewHeight() {
    return (
      this.document.defaultView.screen.availHeight -
      (this.headerView?.nativeElement?.offsetHeight || 0) -
      this.topToolbarHeight
    );
  }
  get topToolbarHeight() {
    // if (this.isMobile) {
    //   return 0;
    // }
    return 0;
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
    this.safeUrl(this.url);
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
    // if (this.headerView?.nativeElement?.onchange) {
    //   this.headerView.nativeElement.onchange = (ev: Event) => {
    //     this.cd.detectChanges();
    //   };
    // }
    this.PdfApi.getPdf
      .valueChanges()
      ?.pipe(takeUntil(this.destroyed))
      .subscribe((data) => {
        this.pdf = data;
        // this.i18nService.language =
        //   languageEnum?.[languageTypeEnum?.[this.pdf.language]];
        this.safeUrl(this.pdf[this.pdf.language]);
      });
  }

  newPdf() {
    this.PdfApi.newPdf();
  }

  handleImage = (e: Event) => {
    const image: File = ((e?.target as any)?.files as File[])?.[0];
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
      });
  };

  login = () => this.auth.signInWithPopup(new GoogleAuthProvider());
  logout = (): Promise<void> =>
    !!this.user ? this.auth.signOut() : of(null)?.toPromise();

  adminLogin = () => this.logout()?.then(() => this.login());

  updatePdf() {
    const language = this.pdf.language;
    const pdf = this.fileUrl;
    const upDate = {
      ...this.pdf,
      [language]: pdf,
      language: language,
    };
    const fileToDeleteUrl = this.pdf?.[language];
    !!fileToDeleteUrl &&
      this.PdfApi.deletePdf(fileToDeleteUrl)
        ?.toPromise()
        ?.then((res) => !!res && this.PdfApi.updatePdf(upDate));
  }

  getPDF(name: any) {
    const upDate = {
      language: name,
    };
    this.PdfApi.updatePdf(upDate);
    // this.i18nService.language = languageEnum?.[languageTypeEnum?.[name]];
  }

  ngOnDestroy() {
    this.i18nService.destroy();
    super.ngOnDestroy();
    this.windowsSizeHandleService?.ngOnDestroy();
  }
}

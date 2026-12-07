import { Component, OnInit, OnDestroy } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { environment } from '../../environments/environment';
import { DOCUMENT_PATH, PDF_VERSIONS, PdfDocuments, PdfVersion, validatePdf } from './pdf.model';
@Component({ selector: 'app-cv', templateUrl: './cv.component.html', styleUrls: ['./cv.component.less'] })
export class CvComponent implements OnInit, OnDestroy {
  readonly versions = PDF_VERSIONS;
  selected: PdfVersion = 'english';
  loading = true;
  loadError = false;
  pdfHref = '';
  url: SafeResourceUrl;
  private documents: PdfDocuments = {};
  private objectUrl = '';
  private readonly controller = new AbortController();
  private timeout: ReturnType<typeof setTimeout>;
  get selectedLabel() { return this.versions.find(v => v.id === this.selected)?.label; }
  constructor(private sanitizer: DomSanitizer) { this.select('english'); }
  async ngOnInit() {
    this.timeout = setTimeout(() => this.controller.abort(), 12000);
    try {
      const response = await fetch(`${environment.firebase.databaseURL}/${DOCUMENT_PATH}.json`, { signal: this.controller.signal });
      if (!response.ok) throw new Error('CV request failed');
      this.documents = await response.json() || {};
      this.select(this.selected);
    } catch { this.loadError = true; }
    finally { clearTimeout(this.timeout); this.loading = false; }
  }
  select(version: PdfVersion) {
    this.selected = version;
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
    this.objectUrl = '';
    this.pdfHref = '';
    const doc = this.documents[version];
    if (doc) {
      try {
        const bytes = Uint8Array.from(atob(doc.content), ch => ch.charCodeAt(0));
        validatePdf(bytes);
        this.objectUrl = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
        this.pdfHref = this.objectUrl;
      } catch { this.loadError = true; }
    }
    if (!this.pdfHref && version === 'english') this.pdfHref = 'https://morbargig.github.io/images/Mor%20Bargig%20CV.pdf';
    this.url = this.pdfHref ? this.sanitizer.bypassSecurityTrustResourceUrl(this.pdfHref + '#view=FitH') : null;
  }
  ngOnDestroy() { this.controller.abort(); clearTimeout(this.timeout); if (this.objectUrl) URL.revokeObjectURL(this.objectUrl); }
}

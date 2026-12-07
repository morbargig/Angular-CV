import { Component, OnInit, OnDestroy } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { environment } from '../../environments/environment';
import { DOCUMENT_PATH, PDF_VERSIONS, PdfDocuments, PdfVersion, decodePdfDocument } from './pdf.model';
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
  private controller: AbortController;
  private readonly loaded = new Set<PdfVersion>();
  private timeout: ReturnType<typeof setTimeout>;
  get selectedLabel() { return this.versions.find(v => v.id === this.selected)?.label; }
  constructor(private sanitizer: DomSanitizer) { this.render(); }
  ngOnInit() { this.select(this.selected); }
  private async load(version: PdfVersion) {
    this.controller?.abort();
    this.controller = null;
    clearTimeout(this.timeout);
    if (this.loaded.has(version)) { this.loading = false; return; }
    const controller = this.controller = new AbortController();
    this.loading = true;
    this.timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(`${environment.firebase.databaseURL}/${DOCUMENT_PATH}/${version}.json`, { signal: controller.signal, cache: 'no-store' });
      if (!response.ok) throw new Error('CV request failed');
      const doc = await response.json();
      if (doc !== null) decodePdfDocument(doc);
      if (this.controller !== controller) return;
      this.documents[version] = doc;
      this.loaded.add(version);
      this.render();
    } catch {
      if (this.controller === controller) this.loadError = true;
    } finally {
      if (this.controller === controller) { clearTimeout(this.timeout); this.loading = false; }
    }
  }
  select(version: PdfVersion) {
    this.selected = version;
    this.loadError = false;
    this.render();
    void this.load(version);
  }
  private render() {
    const version = this.selected;
    if (this.objectUrl) URL.revokeObjectURL(this.objectUrl);
    this.objectUrl = '';
    this.pdfHref = '';
    const doc = this.documents[version];
    if (doc) {
      try {
        const bytes = decodePdfDocument(doc);
        this.objectUrl = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
        this.pdfHref = this.objectUrl;
      } catch { this.loadError = true; }
    }
    if (!this.pdfHref && version === 'english') this.pdfHref = 'https://morbargig.github.io/images/Mor%20Bargig%20CV.pdf';
    this.url = this.pdfHref ? this.sanitizer.bypassSecurityTrustResourceUrl(this.pdfHref + '#view=FitH') : null;
  }
  ngOnDestroy() { this.controller?.abort(); this.controller = null; clearTimeout(this.timeout); if (this.objectUrl) URL.revokeObjectURL(this.objectUrl); }
}

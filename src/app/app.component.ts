import { Component } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.less'],
})
export class AppComponent {
  readonly currentYear = new Date().getFullYear();
  // Use the existing public portfolio document; no Firebase billing or login required.
  readonly pdfHref = 'https://morbargig.github.io/images/Mor%20Bargig%20CV.pdf';
  readonly url: SafeResourceUrl;
  openMenu = false;

  constructor(sanitizer: DomSanitizer) {
    this.url = sanitizer.bypassSecurityTrustResourceUrl(this.pdfHref + '#view=FitH');
  }
}

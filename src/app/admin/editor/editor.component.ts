import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { get, getDatabase, ref, serverTimestamp, set } from 'firebase/database';
import { Subscription } from 'rxjs';
import { AdminAuthService } from '../auth.service';
import { DOCUMENT_PATH, PdfDocuments, PdfVersion, PDF_VERSIONS, PDF_LIMIT, validatePdf } from '../../cv/pdf.model';
@Component({
  templateUrl: './editor.component.html', styleUrls: ['./editor.component.less'],
})
export class EditorComponent implements OnInit, OnDestroy {
  readonly versions = PDF_VERSIONS;
  documents: PdfDocuments = {};
  files: Partial<Record<PdfVersion, File>> = {};
  busy: PdfVersion | null = null;
  loading = true; error = ''; message = '';
  private subscription: Subscription;
  constructor(public auth: AdminAuthService, private router: Router) {}
  async ngOnInit() {
    this.subscription = this.auth.owner.subscribe(owner => { if (!owner) this.router.navigate(['/admin/login']); });
    try { const snapshot = await get(ref(getDatabase(this.auth.app), DOCUMENT_PATH)); this.documents = snapshot.val() || {}; }
    catch { this.error = 'Could not load saved PDFs. Check your connection and deployed database rules.'; }
    finally { this.loading = false; }
  }
  choose(version: PdfVersion, event: Event) {
    const input = event.target as HTMLInputElement;
    this.files[version] = input.files?.[0]; this.message = ''; this.error = '';
  }
  async upload(version: PdfVersion) {
    const owner = this.auth.owner.value; const file = this.files[version];
    if (!owner || !file || this.busy) return;
    this.busy = version; this.error = ''; this.message = '';
    try {
      if (file.size > PDF_LIMIT) throw new Error('Choose a PDF no larger than 5 MB.');
      const bytes = new Uint8Array(await file.arrayBuffer()); validatePdf(bytes);
      let binary = '';
      for (let offset = 0; offset < bytes.length; offset += 32768) binary += String.fromCharCode(...bytes.subarray(offset, offset + 32768));
      if (this.auth.owner.value?.uid !== owner.uid) throw new Error('Sign in again before publishing.');
      const doc = { name: file.name.slice(0, 200), content: btoa(binary), updatedAt: serverTimestamp() };
      await set(ref(getDatabase(this.auth.app), `${DOCUMENT_PATH}/${version}`), doc);
      this.documents[version] = { ...doc, updatedAt: Date.now() };
      delete this.files[version];
      this.message = `${this.versions.find(v => v.id === version)?.label} PDF published. Visitors will see it when they reload the CV page.`;
    } catch (error: any) {
      this.error = String(error.code || '').toLowerCase().includes('permission') ? 'Firebase denied this upload. Confirm you are signed in as the owner and the owner-only database rules have been deployed.' : (error.message || 'Upload failed. Your existing PDF was kept.');
    } finally { this.busy = null; }
  }
  async logout() { await this.auth.logout(); await this.router.navigate(['/admin/login']); }
  ngOnDestroy() { this.subscription?.unsubscribe(); }
}

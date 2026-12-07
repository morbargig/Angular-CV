import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AdminAuthService } from './auth.service';
@Component({
  template: `<section class="admin-login"><p class="eyebrow">OWNER ACCESS</p><h1>Manage your CVs</h1><p>Sign in with your Google account to manage the English, Hebrew, and LinkedIn PDFs.</p><p class="owner-email">morbargig@gmail.com</p><button type="button" (click)="login()" [disabled]="busy">{{ busy ? 'Signing in…' : 'Sign in with Google' }}</button><p *ngIf="error" role="alert" class="error">{{ error }}</p><a routerLink="/">← Back to CV</a></section>`,
  styles: [`.admin-login { max-width:500px; margin:64px auto; padding:32px; background:#fff; border:1px solid #dfe4ed; border-radius:12px; } h1 { font-size:30px; letter-spacing:-1px; } p { color:#687386; font-size:14px; line-height:1.7; } .eyebrow { font-size:10px; letter-spacing:2px; } .owner-email { color:#263246; font-weight:600; } button { background:#4264df; color:white; border:0; padding:14px 20px; border-radius:7px; margin:12px 0 24px; } button:disabled { opacity:.6; } a { display:block; color:#3558cf; font-size:13px; } .error { color:#a63434; }`],
})
export class LoginComponent implements OnInit {
  busy = false; error = '';
  constructor(private auth: AdminAuthService, private router: Router) {}
  async ngOnInit() { await this.auth.ready; if (this.auth.owner.value) await this.router.navigate(['/admin/edit']); }
  async login() {
    this.busy = true; this.error = '';
    try { await this.auth.login(); await this.router.navigate(['/admin/edit']); }
    catch (error: any) {
      const messages = {
        'auth/popup-closed-by-user': 'Sign-in was cancelled. You can try again.',
        'auth/popup-blocked': 'Allow the Google sign-in popup, then try again.',
        'auth/unauthorized-domain': 'This site domain must be added in Firebase Authentication → Settings → Authorized domains.',
        'auth/operation-not-allowed': 'Enable the Google provider in Firebase Authentication → Sign-in method.',
        'auth/network-request-failed': 'Could not connect to Google sign-in. Check your connection and retry.',
      };
      this.error = messages[error.code] || (error.code ? 'Google sign-in failed. Please try again.' : error.message);
    } finally { this.busy = false; }
  }
}

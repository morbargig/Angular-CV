import { Injectable, NgZone, OnDestroy } from '@angular/core';
import { getApp, getApps, initializeApp } from 'firebase/app';
import { browserSessionPersistence, getAuth, getIdTokenResult, GoogleAuthProvider, onIdTokenChanged, setPersistence, signInWithPopup, signOut, User } from 'firebase/auth';
import { BehaviorSubject } from 'rxjs';
import { environment } from '../../environments/environment';
import { isOwner, OWNER_EMAIL } from '../cv/pdf.model';
@Injectable()
export class AdminAuthService implements OnDestroy {
  readonly app = getApps().length ? getApp() : initializeApp(environment.firebase);
  readonly auth = getAuth(this.app);
  readonly owner = new BehaviorSubject<User | null>(null);
  readonly ready: Promise<void>;
  private unsubscribe: () => void;
  private generation = 0;
  private async allowed(user: User | null): Promise<boolean> {
    if (!isOwner(user)) return false;
    const token = await getIdTokenResult(user);
    return token.claims.email === OWNER_EMAIL && token.claims.email_verified === true && token.claims.firebase?.sign_in_provider === 'google.com';
  }
  constructor(private zone: NgZone) {
    this.ready = new Promise(resolve => {
      this.unsubscribe = onIdTokenChanged(this.auth, async user => {
        const generation = ++this.generation;
        if (!isOwner(user) || this.owner.value?.uid !== user?.uid) this.zone.run(() => this.owner.next(null));
        let allowed = false;
        try { allowed = await this.allowed(user); } catch { /* Fail closed. */ }
        if (generation !== this.generation) return;
        this.zone.run(() => { this.owner.next(allowed && this.auth.currentUser?.uid === user?.uid ? user : null); resolve(); });
      });
    });
  }
  async login() {
    await setPersistence(this.auth, browserSessionPersistence);
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account', login_hint: OWNER_EMAIL });
    const result = await signInWithPopup(this.auth, provider);
    if (!await this.allowed(result.user)) { await this.logout(); throw new Error('Only the verified owner Google account can edit these PDFs.'); }
    this.zone.run(() => this.owner.next(result.user));
  }
  async logout() { await signOut(this.auth); this.zone.run(() => this.owner.next(null)); }
  ngOnDestroy() { this.unsubscribe?.(); this.owner.complete(); }
}

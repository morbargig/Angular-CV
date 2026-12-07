import { Injectable } from '@angular/core';
import { CanActivate, CanMatch, Router } from '@angular/router';
import { AdminAuthService } from './auth.service';
@Injectable()
export class OwnerGuard implements CanMatch, CanActivate {
  constructor(private auth: AdminAuthService, private router: Router) {}
  async canMatch() { await this.auth.ready; return this.auth.owner.value ? true : this.router.createUrlTree(['/admin/login']); }
  canActivate() { return this.canMatch(); }
}

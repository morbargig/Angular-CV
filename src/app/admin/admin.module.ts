import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AdminAuthService } from './auth.service';
import { OwnerGuard } from './owner.guard';
import { LoginComponent } from './login.component';
@NgModule({
  imports: [CommonModule, RouterModule.forChild([
    { path: 'login', component: LoginComponent },
    { path: 'edit', canMatch: [OwnerGuard], canActivate: [OwnerGuard], loadChildren: () => import('./editor/editor.module').then(m => m.EditorModule) },
    { path: '', pathMatch: 'full', redirectTo: 'edit' },
    { path: '**', redirectTo: 'login' },
  ])], declarations: [LoginComponent], providers: [AdminAuthService, OwnerGuard],
})
export class AdminModule {}

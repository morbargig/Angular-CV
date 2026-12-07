import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouterModule } from '@angular/router';
import { AppComponent } from './app.component';
import { CvComponent } from './cv/cv.component';
@NgModule({
  imports: [BrowserModule, RouterModule.forRoot([
    { path: 'admin', loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule) },
    { path: '', component: CvComponent, pathMatch: 'full' },
    { path: '**', redirectTo: '' },
  ], { useHash: true, anchorScrolling: 'enabled' })],
  declarations: [AppComponent, CvComponent], bootstrap: [AppComponent],
})
export class AppModule {}

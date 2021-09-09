import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AngularFireModule } from '@angular/fire';
import { AngularFireDatabaseModule } from '@angular/fire/database';
import { environment } from 'src/environments/environment';
import { AppComponent } from './app.component';
import { AngularFireStorageModule } from '@angular/fire/storage';
import { TranslateModule, TranslateStore, TranslateService } from '@ngx-translate/core';
import {  AngularFireAuthModule } from '@angular/fire/auth';
import { BaseComponent } from './base/base/base.component';
@NgModule({

  imports: [
    BrowserModule,
    TranslateModule.forRoot(
      //   {
      //   loader: {
      //     provide: TranslateLoader,
      //     useFactory: translateServerLoaderFactory,
      //     deps: [TransferState]
      //   }
      // }
    ),
    AngularFireAuthModule,
    AngularFireModule.initializeApp(environment.firebaseConfig),
    AngularFireDatabaseModule,
    AngularFireStorageModule,
  ],
  declarations: [
    AppComponent,
  ],
  providers: [
    TranslateStore,
    TranslateService,
    // AuthenticationService,
    // { provide: AUTH_SETTINGs, useValue: { appVerificationDisabledForTesting: true } },
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }

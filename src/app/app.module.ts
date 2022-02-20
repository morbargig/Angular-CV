import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AngularFireModule } from '@angular/fire';
import { AngularFireDatabaseModule } from '@angular/fire/database';
import { environment } from 'src/environments/environment';
import { AppComponent } from './app.component';
import { AngularFireStorageModule } from '@angular/fire/storage';
import { TranslateModule, TranslateStore, TranslateService } from '@ngx-translate/core';
import { AngularFireAuthModule } from '@angular/fire/auth';
// import { IframeAutoHeightDirective } from './directives/iframeAutoHeight.directive';
@NgModule({
  imports: [
    BrowserModule,
    TranslateModule.forRoot(),
    AngularFireAuthModule,
    AngularFireModule.initializeApp(environment.firebaseConfig),
    AngularFireDatabaseModule,
    AngularFireStorageModule,
  ],
  declarations: [
    AppComponent,
    // IframeAutoHeightDirective,
  ],
  providers: [
    TranslateStore,
    TranslateService,
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }

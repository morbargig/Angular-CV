import { Injectable } from '@angular/core';
import { AngularFireStorage } from '@angular/fire/compat/storage';
import {
  AngularFireDatabase,
  AngularFireObject,
} from '@angular/fire/compat/database';
import { from, Observable } from 'rxjs';
import { switchMap, finalize } from 'rxjs/operators';

export interface Pdf {
  HebPDF?: string;
  EngPDF?: string;
  language?: keyof Omit<Pdf, 'language'>;
  linkedin?: string;
}
@Injectable({
  providedIn: 'root',
})
export class ApiService {
  // private pdf: Pdf
  private pdfRef: AngularFireObject<Pdf>; // Reference to pdf object, its an Observable
  username: string = 'mor bargig';

  // Inject AngularFireDatabase Dependency in Constructor
  constructor(
    private db: AngularFireDatabase,
    private storage: AngularFireStorage
  ) {
    this.pdfRef = this.db.object(`CV/${this.username}`);
    // this.pdfRef?.valueChanges()?.toPromise()?.then(p => { this.pdf = p })
  }

  // create new pdf file if there isn't
  newPdf = () =>
    this.pdfRef.update({
      HebPDF: '',
      EngPDF: '',
      language: 'EngPDF',
      linkedin: '',
    });

  // Fetch pdf
  get getPdf(): AngularFireObject<Pdf> {
    return this.pdfRef;
  }

  // Update pdf Object
  updatePdf = (upDate: Pdf) => from(this.pdfRef.update(upDate));

  // delete files no longer in used
  deletePdf = (url: string) => from(this.storage.refFromURL(url)?.delete());

  // Upload Pdf file return Promise which return url
  uploadPdf = (uploadedImage: any): Observable<any> => {
    const { name: uploadedImageName } = uploadedImage;
    const name = `CV/${this.username}/` + uploadedImageName;
    const fileRef = this.storage.ref(name);
    const task = this.storage.upload(name, uploadedImage);
    return task.snapshotChanges().pipe(
      finalize(null),
      switchMap(() => fileRef.getDownloadURL())
    );
  };
}

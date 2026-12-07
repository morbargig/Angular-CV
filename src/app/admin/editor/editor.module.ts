import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { EditorComponent } from './editor.component';
@NgModule({ imports: [CommonModule, RouterModule.forChild([{ path: '', component: EditorComponent }])], declarations: [EditorComponent] })
export class EditorModule {}

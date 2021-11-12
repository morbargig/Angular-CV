import {  Directive, OnDestroy, EventEmitter } from '@angular/core';

@Directive()
export abstract class BaseComponent implements OnDestroy {
  constructor() { }
  protected isAlive: boolean = true;
  protected destroyed: EventEmitter<boolean> = new EventEmitter<boolean>();

  ngOnDestroy(): void {
    this.destroyed.emit(true);
    this.isAlive = false;
  }

}

// import { Directive, OnInit, Renderer2, ElementRef } from '@angular/core';

// @Directive({
//     selector: "[iframeAutoHeight]"
// })
// export class IframeAutoHeightDirective implements OnInit {
//     private prevHeight: number;
//     private sameCount: number;
//     private get el() {
//         return this.elementRef.nativeElement
//     }

//     constructor(private elementRef: ElementRef, private renderer: Renderer2) {
//     }

//     ngOnInit() {
//         const self = this;
//         if (this.el.tagName === "IFRAME") {
//             this.renderer.listen(this.el, "load", () => {
//                 self.prevHeight = 0;
//                 self.sameCount = 0;
//                 setTimeout(() => {
//                     self.setHeight();
//                 }, 50);
//             });
//         }
//     }

//     setHeight() {
//         const self = this;
//         if (this.el.contentWindow.document.body.scrollHeight !== this.prevHeight) {
//             this.sameCount = 0;
//             this.prevHeight = this.el.contentWindow.document.body.scrollHeight;
//             this.renderer.setStyle(
//                 self.el,
//                 "height",
//                 this.el.contentWindow.document.body.scrollHeight + "px"
//             );
//             setTimeout(() => {
//                 self.setHeight();
//             }, 50);

//         } else {
//             this.sameCount++;
//             if (this.sameCount < 2) {
//                 setTimeout(() => {
//                     self.setHeight();
//                 }, 50);
//             }
//         }
//     }
// }
// import { ComponentFactoryResolver, ComponentRef, Directive, OnInit, ViewContainerRef, ChangeDetectionStrategy, Component } from '@angular/core';


// @Component({
//     template: '<div *ngIf="true"> <h1>kjfhkjsdhfkjsdfkj</h1> {{ value }}</div>'
// }) class C {
//     template: '<div *ngIf="true"> <h1>kjfhkjsdhfkjsdfkj</h1> {{ value }}</div>'
// };

// @Directive({
//     selector: '[dynamicComponent]',
// })
// export class DynamicComponentDirective implements OnInit {
//     public component: ComponentRef<any>;

//     constructor(private resolver: ComponentFactoryResolver, private container: ViewContainerRef) { }

//     ngOnInit(): void {
//         const defaultComponentProps = {
//             selector: undefined,
//             inputs: undefined,
//             outputs: undefined,
//             host: undefined,
//             exportAs: undefined,
//             moduleId: undefined,
//             providers: undefined,
//             viewProviders: undefined,
//             changeDetection: ChangeDetectionStrategy.Default,
//             queries: undefined,
//             templateUrl: undefined,
//             template: undefined,
//             styleUrls: undefined,
//             styles: undefined,
//             animations: undefined,
//             encapsulation: undefined,
//             interpolation: undefined,
//             entryComponents: undefined
//         };





//         const DecoratorFactory = Object.getPrototypeOf(Reflect.getOwnPropertyDescriptor(C, 'template'));

//         // type CamelCase<T extends string> = T extends `${infer F}_${infer R}`
//         //     ? `${Capitalize<F>}${CamelCase<R>}` : Capitalize<T>;
//         // type CamelizeKeys<T> = T extends readonly any[] ? 
//         // { [K in keyof T]: CamelizeKeys<T[K]> } : {
//         //   [K in keyof T as K extends string ? CamelCase<K> : K]: CamelizeKeys<T[K]>
//         // }

//         function CustomComponentDecorator(_props: Component) {
//             let props = Object.create(DecoratorFactory);
//             props = Object.assign(props, defaultComponentProps, _props);

//             return function (cls) {
//                 Reflect.defineProperty(cls, 'template', props);
//             }
//         }
//         @CustomComponentDecorator({
//             template: '<div *ngIf="true"> <h1>kjfhkjsdhfkjsdfkj</h1> {{ value }}</div>',
//             selector: "app-test"
//         })
//         class Test {
//             value: { t: string } = { t: '' }
//         }
//         const factory = this.resolver.resolveComponentFactory<any>(Test);
//         this.component = this.container.createComponent(factory);
//     }
// }

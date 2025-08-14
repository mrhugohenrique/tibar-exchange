import { Directive, HostListener, ElementRef, inject } from '@angular/core';
import { NgControl } from '@angular/forms';

@Directive({
  selector: '[NumericDecimal]',
})
export class NumericDecimalDirective {
  private readonly _el = inject(ElementRef);
  private readonly _control = inject(NgControl);

  @HostListener('input', ['$event'])
  onInput(event: Event) {
    let value = this._el.nativeElement.value;

    value = value.replace(',', '.');

    value = value.replace(/[^0-9.]/g, '');

    const parts = value.split('.');
    if (parts.length > 2) {
      value = parts[0] + '.' + parts.slice(1).join('');
    }

    const numericValue = parseFloat(value);
    this._control.control?.setValue(
      !isNaN(numericValue) ? numericValue : null,
      { emitEvent: false }
    );

    this._el.nativeElement.value = value;
  }
}

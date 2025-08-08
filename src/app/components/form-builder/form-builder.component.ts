import { Component, Input, Output, EventEmitter, signal } from '@angular/core';

export interface FormField {
  id: string;
  type: string;
  label: string;
  required: boolean;
  placeholder: string;
  defaultValue: string;
  options?: Array<{ label: string; value: string }>;
}

export interface FormData {
  key: string;
  name: string;
  fields: FormField[];
  model: any;
}

@Component({
  selector: 'app-form-builder',
  templateUrl: './form-builder.component.html',
  styleUrls: ['./form-builder.component.css'],
  standalone: false,
})
export class FormBuilderComponent {
  @Input() createdForms = signal<FormData[]>([]);
  @Input() currentFormKey = signal<string>('');
  @Input() formBuilderFields = signal<FormField[]>([]);
  @Input() formBuilderModel = signal<any>({});
  @Input() editingFormName = signal<string>('');
  @Input() showFormNameEditor = signal<boolean>(false);

  @Output() createNewForm = new EventEmitter<void>();
  @Output() switchToForm = new EventEmitter<string>();
  @Output() saveCurrentForm = new EventEmitter<void>();
  @Output() saveForm = new EventEmitter<void>();
  @Output() saveFormAsJSON = new EventEmitter<void>();
  @Output() startFormNameEdit = new EventEmitter<string>();
  @Output() saveFormName = new EventEmitter<{
    formKey: string;
    newName: string;
  }>();
  @Output() cancelFormNameEdit = new EventEmitter<void>();
  @Output() addFormField = new EventEmitter<string>();
  @Output() removeFormField = new EventEmitter<number>();
  @Output() updateFieldLabel = new EventEmitter<{
    index: number;
    label: string;
  }>();
  @Output() toggleFieldRequired = new EventEmitter<number>();
  @Output() updateFieldPlaceholder = new EventEmitter<{
    index: number;
    placeholder: string;
  }>();
  @Output() updateFieldDefaultValue = new EventEmitter<{
    index: number;
    defaultValue: string;
  }>();
  @Output() updateFieldType = new EventEmitter<{
    index: number;
    type: string;
  }>();
  @Output() addFieldOption = new EventEmitter<number>();
  @Output() updateFieldOption = new EventEmitter<{
    index: number;
    optionIndex: number;
    property: 'label' | 'value';
    value: string;
  }>();
  @Output() removeFieldOption = new EventEmitter<{
    index: number;
    optionIndex: number;
  }>();
  @Output() saveFormBuilder = new EventEmitter<void>();
  @Output() prevStep = new EventEmitter<void>();

  availableFieldTypes = [
    { type: 'input', label: 'A Text', icon: '📝' },
    { type: 'textarea', label: 'Text Area', icon: '📄' },
    { type: 'email', label: 'Email', icon: '📧' },
    { type: 'number', label: 'Number', icon: '🔢' },
    { type: 'phone', label: 'Phone', icon: '📞' },
    { type: 'date', label: 'Date', icon: '📅' },
    { type: 'datetime', label: 'DateTime', icon: '⏰' },
    { type: 'select', label: 'Dropdown', icon: '📋' },
    { type: 'multiselect', label: 'Multi Choice', icon: '☑️' },
    { type: 'radio', label: 'Yes/No', icon: '✅' },
    { type: 'file', label: 'Attach File', icon: '📎' },
    { type: 'paragraph', label: 'Paragraph', icon: '📖' },
  ];

  trackByFieldId(index: number, field: FormField): string {
    return field.id;
  }

  trackByFormKey(index: number, form: FormData): string {
    return form.key;
  }

  onUpdateFieldLabel(index: number, label: string) {
    this.updateFieldLabel.emit({ index, label });
  }

  onUpdateFieldPlaceholder(index: number, placeholder: string) {
    this.updateFieldPlaceholder.emit({ index, placeholder });
  }

  onUpdateFieldDefaultValue(index: number, defaultValue: string) {
    this.updateFieldDefaultValue.emit({ index, defaultValue });
  }

  onUpdateFieldType(index: number, type: string) {
    this.updateFieldType.emit({ index, type });
  }

  onUpdateFieldOption(
    index: number,
    optionIndex: number,
    property: 'label' | 'value',
    value: string
  ) {
    this.updateFieldOption.emit({ index, optionIndex, property, value });
  }

  onRemoveFieldOption(index: number, optionIndex: number) {
    this.removeFieldOption.emit({ index, optionIndex });
  }
}

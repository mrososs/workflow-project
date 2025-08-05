import { Component, ViewChild, signal } from '@angular/core';
// @ts-ignore
import el from './localization/el.json';
// @ts-ignore
import elElementUILocalization from './localization/el.js';

el.elementUILocalization = elElementUILocalization;

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  standalone: false,
})
export class AppComponent {
  @ViewChild('workflowDesigner') workflowDesigner: any;

  // 🎯 متغيرات نظام الخطوات
  currentStep = signal<number>(1);
  totalSteps = 5;

  // 📝 بيانات الـ Workflow
  workflowTitle = signal<string>('');
  workflowDescription = signal<string>('');
  workflowCategory = signal<string>('');

  schemeCode = 'NewDesign_' + Date.now();
  processId = '';
  designer: any;

  selectedFormKey = signal<string | null>(null);

  // 👥 Demo Users and Admins Objects
  demoUsers = [
    {
      id: 'user1',
      name: 'Ahmed Ali',
      email: 'ahmed.ali@company.com',
      role: 'user',
      department: 'Sales',
    },
    {
      id: 'user2',
      name: 'Fatima Hassan',
      email: 'fatima.hassan@company.com',
      role: 'user',
      department: 'Marketing',
    },
    {
      id: 'user3',
      name: 'Omar Khalil',
      email: 'omar.khalil@company.com',
      role: 'user',
      department: 'IT',
    },
    {
      id: 'user4',
      name: 'Layla Ahmed',
      email: 'layla.ahmed@company.com',
      role: 'user',
      department: 'HR',
    },
    {
      id: 'user5',
      name: 'Youssef Ibrahim',
      email: 'youssef.ibrahim@company.com',
      role: 'user',
      department: 'Finance',
    },
  ];

  demoAdmins = [
    {
      id: 'admin1',
      name: 'Mohammed Al-Rashid',
      email: 'mohammed.alrashid@company.com',
      role: 'admin',
      department: 'Management',
    },
    {
      id: 'admin2',
      name: 'Aisha Al-Zahra',
      email: 'aisha.alzahra@company.com',
      role: 'admin',
      department: 'Operations',
    },
    {
      id: 'admin3',
      name: 'Khalid Al-Mansouri',
      email: 'khalid.mansouri@company.com',
      role: 'admin',
      department: 'Strategy',
    },
  ];

  // 📋 Multiple Forms Support
  createdForms = signal<any[]>([]);
  currentFormKey = signal<string>('');
  showStepTypeSelector = signal<boolean>(false);
  newStepType = signal<string>('task');

  // 🔄 New signals for enhanced functionality
  showAssignmentSections = signal<{ [stepId: string]: boolean }>({});
  editingFormName = signal<string>('');
  showFormNameEditor = signal<boolean>(false);

  // 🔄 New signals for step editing states
  stepEditMode = signal<{ [stepId: string]: boolean }>({});
  stepDisabled = signal<{ [stepId: string]: boolean }>({});

  // 🎨 متغيرات Form Builder
  formBuilderFields = signal<any[]>([]);
  formBuilderModel = signal<any>({});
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

  // 🎨 Custom Workflow Designer Data
  workflowSteps = signal<any[]>([
    {
      id: 'start',
      type: 'start',
      title: 'Workflow Start',
      question: 'Who can start this app?',
      answer: 'users can start',
      icon: '▶️',
      color: '#3B82F6',
      canDelete: false,
      canEdit: true,
      position: { x: 0, y: 0 },
      selectedUsers: [],
      selectedAdmins: [],
      assignedForms: [],
      conditionType: null,
      conditionValue: null,
      nextSteps: [],
      // 🔀 Updated condition structure
      conditionPaths: {
        yes: [],
        no: [],
      },
      isAssignmentCollapsed: false,
    },
  ]);

  // 🎨 Custom Workflow Designer Methods
  addWorkflowStep() {
    this.showStepTypeSelector.set(true);
  }

  createStepWithType(stepType: string) {
    const newStepId = 'step' + Date.now();
    const stepConfig: any = {
      id: newStepId,
      type: stepType,
      title: this.getStepTypeTitle(stepType),
      question: this.getStepTypeQuestion(stepType),
      answer: this.getStepTypeAnswer(stepType),
      icon: this.getStepTypeIcon(stepType),
      color: this.getStepTypeColor(stepType),
      canDelete: stepType !== 'end',
      canEdit: true,
      position: { x: 0, y: 0 },
      selectedUsers: [],
      selectedAdmins: [],
      assignedForms: [],
      conditionType: stepType === 'condition' ? 'yes_no' : null,
      conditionValue: stepType === 'condition' ? '' : null,
      nextSteps: [],
      // 🔀 Updated condition structure
      conditionPaths: stepType === 'condition' ? { yes: [], no: [] } : null,
      isAssignmentCollapsed: false,
    };

    this.workflowSteps.update((steps) => {
      steps.push(stepConfig);
      return steps;
    });

    // Initialize assignment section visibility
    this.initializeAssignmentSection(newStepId, stepType);

    this.showStepTypeSelector.set(false);
  }

  cancelStepCreation() {
    this.showStepTypeSelector.set(false);
  }

  // 🔄 New methods for enhanced functionality
  getStepTypeTitle(stepType: string): string {
    const titles: { [key: string]: string } = {
      task: 'Task Step',
      approval: 'Approval Step',
      condition: 'Condition Step',
      end: 'End Step',
    };
    return titles[stepType] || 'New Step';
  }

  getStepTypeQuestion(stepType: string): string {
    const questions: { [key: string]: string } = {
      task: 'What task should be performed?',
      approval: 'Who should approve this?',
      condition: 'What condition should be checked?',
      end: 'Workflow completed',
    };
    return questions[stepType] || 'What should happen?';
  }

  getStepTypeAnswer(stepType: string): string {
    const answers: { [key: string]: string } = {
      task: 'Perform task',
      approval: 'Wait for approval',
      condition: 'Check condition',
      end: 'End workflow',
    };
    return answers[stepType] || 'Default action';
  }

  getStepTypeIcon(stepType: string): string {
    const icons: { [key: string]: string } = {
      task: '💬',
      approval: '✅',
      condition: '🔀',
      end: '🏁',
    };
    return icons[stepType] || '📋';
  }

  getStepTypeColor(stepType: string): string {
    const colors: { [key: string]: string } = {
      task: '#10B981',
      approval: '#F59E0B',
      condition: '#8B5CF6',
      end: '#EF4444',
    };
    return colors[stepType] || '#6B7280';
  }

  // 🔄 Check if step allows user/task assignments
  canStepHaveAssignments(stepType: string): boolean {
    return !['start', 'end', 'condition'].includes(stepType);
  }

  // 🔄 Toggle assignment section visibility
  toggleAssignmentSection(stepId: string) {
    this.showAssignmentSections.update((sections) => {
      sections[stepId] = !sections[stepId];
      return sections;
    });
  }

  // 🔄 Initialize assignment section visibility for new steps
  initializeAssignmentSection(stepId: string, stepType: string) {
    // Auto-expand assignment sections for task and approval steps
    if (this.canStepHaveAssignments(stepType)) {
      this.showAssignmentSections.update((sections) => {
        sections[stepId] = true; // Expanded by default
        return sections;
      });
    }
  }

  // 🔄 Check if assignment section is expanded
  isAssignmentSectionExpanded(stepId: string): boolean {
    return this.showAssignmentSections()[stepId] || false;
  }

  // 🔄 Toggle step edit mode
  toggleStepEditMode(stepId: string) {
    this.stepEditMode.update((modes) => {
      modes[stepId] = !modes[stepId];
      return modes;
    });
  }

  // 🔄 Add step to condition path (now adds to condition object)
  addStepToConditionPath(stepId: string, path: 'yes' | 'no', stepType: string) {
    const newStepId = 'step' + Date.now();
    const stepConfig: any = {
      id: newStepId,
      type: stepType,
      title: this.getStepTypeTitle(stepType),
      question: this.getStepTypeQuestion(stepType),
      answer: this.getStepTypeAnswer(stepType),
      icon: this.getStepTypeIcon(stepType),
      color: this.getStepTypeColor(stepType),
      canDelete: stepType !== 'end',
      canEdit: true,
      position: { x: 0, y: 0 },
      selectedUsers: [],
      selectedAdmins: [],
      assignedForms: [],
      conditionType: stepType === 'condition' ? 'yes_no' : null,
      conditionValue: stepType === 'condition' ? '' : null,
      nextSteps: [],
      conditionPaths: stepType === 'condition' ? { yes: [], no: [] } : null,
      isAssignmentCollapsed: false,
    };

    // Add to main workflow steps
    this.workflowSteps.update((steps) => {
      steps.push(stepConfig);
      return steps;
    });

    // Also add to the condition's path array
    this.workflowSteps.update((steps) => {
      const conditionStep = steps.find((s) => s.id === stepId);
      if (conditionStep && conditionStep.conditionPaths) {
        conditionStep.conditionPaths[path].push(newStepId);
      }
      return steps;
    });

    // Show success message
    alert(
      `✅ تم إضافة خطوة ${this.getStepTypeTitle(stepType)} إلى مسار "${
        path === 'yes' ? 'نعم' : 'لا'
      }"`
    );
  }

  // 🔄 Get condition path steps for display
  getConditionPathSteps(stepId: string, path: 'yes' | 'no') {
    const conditionStep = this.workflowSteps().find((s) => s.id === stepId);
    if (!conditionStep || !conditionStep.conditionPaths) return [];

    const pathStepIds = conditionStep.conditionPaths[path] || [];
    return this.workflowSteps().filter((step) => pathStepIds.includes(step.id));
  }

  // 🔄 Check if step is disabled
  isStepDisabled(stepId: string): boolean {
    return this.stepDisabled()[stepId] || false;
  }

  // 🔄 Check if step is in edit mode
  isStepInEditMode(stepId: string): boolean {
    return this.stepEditMode()[stepId] || false;
  }

  // 🔄 Form name editing functionality
  startFormNameEdit(formKey: string) {
    this.editingFormName.set(formKey);
    this.showFormNameEditor.set(true);
  }

  saveFormName(newName: string) {
    if (newName.trim()) {
      this.createdForms.update((forms) => {
        const form = forms.find((f) => f.key === this.editingFormName());
        if (form) {
          form.name = newName.trim();
        }
        return forms;
      });
    }
    this.showFormNameEditor.set(false);
    this.editingFormName.set('');
  }

  cancelFormNameEdit() {
    this.showFormNameEditor.set(false);
    this.editingFormName.set('');
  }

  // 🔄 Save individual workflow step
  saveWorkflowStep(stepId: string) {
    // Save current form data if any
    if (this.currentFormKey()) {
      this.saveCurrentForm();
    }

    // Find the step and update its saved status
    this.workflowSteps.update((steps) => {
      const step = steps.find((s) => s.id === stepId);
      if (step) {
        step.isSaved = true;
        step.lastSaved = new Date().toLocaleTimeString();
      }
      return steps;
    });

    // Disable the step for editing
    this.stepDisabled.update((disabled) => {
      disabled[stepId] = true;
      return disabled;
    });

    // Show success message
    alert(
      `✅ تم حفظ الخطوة "${
        this.workflowSteps().find((s) => s.id === stepId)?.title
      }" بنجاح!`
    );
  }

  // 🔄 Enable step for editing
  enableStepEditing(stepId: string) {
    this.stepDisabled.update((disabled) => {
      disabled[stepId] = false;
      return disabled;
    });

    // Clear saved status
    this.workflowSteps.update((steps) => {
      const step = steps.find((s) => s.id === stepId);
      if (step) {
        step.isSaved = false;
        step.lastSaved = null;
      }
      return steps;
    });
  }

  // 👥 User/Admin Selection Methods
  toggleUserSelection(stepId: string, userId: string) {
    this.workflowSteps.update((steps) =>
      steps.map((step) => {
        if (step.id === stepId) {
          const userIndex = step.selectedUsers.indexOf(userId);
          if (userIndex > -1) {
            step.selectedUsers.splice(userIndex, 1);
          } else {
            step.selectedUsers.push(userId);
          }
        }
        return step;
      })
    );
  }

  toggleAdminSelection(stepId: string, adminId: string) {
    this.workflowSteps.update((steps) =>
      steps.map((step) => {
        if (step.id === stepId) {
          const adminIndex = step.selectedAdmins.indexOf(adminId);
          if (adminIndex > -1) {
            step.selectedAdmins.splice(adminIndex, 1);
          } else {
            step.selectedAdmins.push(adminId);
          }
        }
        return step;
      })
    );
  }

  isUserSelected(stepId: string, userId: string): boolean {
    const step = this.workflowSteps().find((s) => s.id === stepId);
    return step?.selectedUsers?.includes(userId) || false;
  }

  isAdminSelected(stepId: string, adminId: string): boolean {
    const step = this.workflowSteps().find((s) => s.id === stepId);
    return step?.selectedAdmins?.includes(adminId) || false;
  }

  // 📋 Form Assignment Methods
  toggleFormAssignment(stepId: string, formKey: string) {
    this.workflowSteps.update((steps) =>
      steps.map((step) => {
        if (step.id === stepId) {
          const formIndex = step.assignedForms.indexOf(formKey);
          if (formIndex > -1) {
            step.assignedForms.splice(formIndex, 1);
          } else {
            step.assignedForms.push(formKey);
          }
        }
        return step;
      })
    );
  }

  isFormAssigned(stepId: string, formKey: string): boolean {
    const step = this.workflowSteps().find((s) => s.id === stepId);
    return step?.assignedForms?.includes(formKey) || false;
  }

  // 🔀 Condition Step Methods
  updateConditionType(stepId: string, conditionType: string) {
    this.workflowSteps.update((steps) =>
      steps.map((step) => {
        if (step.id === stepId) {
          return { ...step, conditionType };
        }
        return step;
      })
    );
  }

  updateConditionValue(stepId: string, conditionValue: string) {
    this.workflowSteps.update((steps) =>
      steps.map((step) => {
        if (step.id === stepId) {
          return { ...step, conditionValue };
        }
        return step;
      })
    );
  }

  // 📝 Multiple Forms Support
  createNewForm() {
    const newFormKey = `form${this.createdForms().length + 1}`;
    const newForm = {
      key: newFormKey,
      name: `Form ${this.createdForms().length + 1}`,
      fields: [],
      model: {},
    };

    this.createdForms.update((forms) => [...forms, newForm]);
    this.currentFormKey.set(newFormKey);
    this.formBuilderFields.set([]);
    this.formBuilderModel.set({});
  }

  switchToForm(formKey: string) {
    // Save current form data before switching
    if (this.currentFormKey()) {
      this.saveCurrentForm();
    }

    const form = this.createdForms().find((f) => f.key === formKey);
    if (form) {
      this.currentFormKey.set(formKey);
      this.formBuilderFields.set([...form.fields]); // Create a copy to avoid reference issues
      this.formBuilderModel.set({ ...form.model }); // Create a copy to avoid reference issues
    }
  }

  saveCurrentForm() {
    if (!this.currentFormKey()) return;

    const currentForm = {
      key: this.currentFormKey(),
      name: `Form ${this.currentFormKey()}`,
      fields: [...this.formBuilderFields()], // Create a copy
      model: { ...this.formBuilderModel() }, // Create a copy
    };

    this.createdForms.update((forms) => {
      const existingIndex = forms.findIndex((f) => f.key === currentForm.key);
      if (existingIndex > -1) {
        forms[existingIndex] = currentForm;
      } else {
        forms.push(currentForm);
      }
      return forms;
    });
  }

  // New method to save form with user feedback
  saveForm() {
    this.saveCurrentForm();
    console.log('✅ تم حفظ النموذج:', this.currentFormKey());
    alert(`تم حفظ النموذج ${this.currentFormKey()} بنجاح! 💾`);
  }

  deleteWorkflowStep(stepId: string) {
    this.workflowSteps.update((steps) =>
      steps.filter((step) => step.id !== stepId)
    );
  }

  editWorkflowStep(stepId: string) {
    const step = this.workflowSteps().find((s) => s.id === stepId);
    if (step) {
      // Open edit modal or form
      console.log('Editing step:', step);
      this.openStepEditor(step);
    }
  }

  openStepEditor(step: any) {
    // This would open a modal or form to edit the step
    console.log('Opening step editor for:', step);
    // You can implement a modal here
  }

  updateStepTitle(stepId: string, newTitle: string) {
    this.workflowSteps.update((steps) =>
      steps.map((step) =>
        step.id === stepId ? { ...step, title: newTitle } : step
      )
    );
  }

  updateStepQuestion(stepId: string, newQuestion: string) {
    this.workflowSteps.update((steps) =>
      steps.map((step) =>
        step.id === stepId ? { ...step, question: newQuestion } : step
      )
    );
  }

  updateStepAnswer(stepId: string, newAnswer: string) {
    this.workflowSteps.update((steps) =>
      steps.map((step) =>
        step.id === stepId ? { ...step, answer: newAnswer } : step
      )
    );
  }

  // 🎯 TrackBy functions for better performance and input focus
  trackByStepId(index: number, step: any): string {
    return step.id;
  }

  trackByFieldId(index: number, field: any): string {
    return field.id;
  }

  trackByFormKey(index: number, form: any): string {
    return form.key;
  }

  trackByUserId(index: number, user: any): string {
    return user.id;
  }

  trackByAdminId(index: number, admin: any): string {
    return admin.id;
  }

  // 🎯 دوال التنقل بين الخطوات
  nextStep() {
    if (this.currentStep() < this.totalSteps) {
      this.currentStep.set(this.currentStep() + 1);
    }
  }

  prevStep() {
    if (this.currentStep() > 1) {
      this.currentStep.set(this.currentStep() - 1);
    }
  }

  goToStep(step: number) {
    if (step >= 1 && step <= this.totalSteps) {
      this.currentStep.set(step);
    }
  }

  // ✅ حفظ بيانات الخطوة الأولى
  saveWorkflowInfo() {
    console.log('✅ تم حفظ معلومات الـ Workflow:', {
      title: this.workflowTitle(),
      description: this.workflowDescription(),
      category: this.workflowCategory(),
    });
    this.nextStep();
  }

  // 🎨 دوال Form Builder
  addFormField(fieldType: string) {
    const newField = {
      id: `field_${Date.now()}`,
      type: fieldType,
      label: `حقل جديد`,
      required: false,
      placeholder: '',
      defaultValue: '',
      options:
        fieldType === 'select' ||
        fieldType === 'multiselect' ||
        fieldType === 'radio'
          ? [
              { label: 'خيار 1', value: 'option1' },
              { label: 'خيار 2', value: 'option2' },
            ]
          : [],
    };

    this.formBuilderFields.update((fields) => [...fields, newField]);
  }

  removeFormField(index: number) {
    this.formBuilderFields.update((fields) =>
      fields.filter((_, i) => i !== index)
    );
  }

  updateFieldLabel(index: number, label: string) {
    this.formBuilderFields.update((fields) =>
      fields.map((field, i) => (i === index ? { ...field, label } : field))
    );
  }

  toggleFieldRequired(index: number) {
    this.formBuilderFields.update((fields) =>
      fields.map((field, i) =>
        i === index ? { ...field, required: !field.required } : field
      )
    );
  }

  updateFieldPlaceholder(index: number, placeholder: string) {
    this.formBuilderFields.update((fields) =>
      fields.map((field, i) =>
        i === index ? { ...field, placeholder } : field
      )
    );
  }

  updateFieldDefaultValue(index: number, defaultValue: string) {
    this.formBuilderFields.update((fields) =>
      fields.map((field, i) =>
        i === index ? { ...field, defaultValue } : field
      )
    );
  }

  updateFieldType(index: number, newType: string) {
    this.formBuilderFields.update((fields) =>
      fields.map((field, i) => {
        if (i === index) {
          // Reset options for non-option fields
          const options =
            newType === 'select' ||
            newType === 'multiselect' ||
            newType === 'radio'
              ? [
                  { label: 'خيار 1', value: 'option1' },
                  { label: 'خيار 2', value: 'option2' },
                ]
              : [];

          return {
            ...field,
            type: newType,
            options,
            // Reset defaultValue for date/datetime fields
            defaultValue:
              newType === 'date' || newType === 'datetime'
                ? ''
                : field.defaultValue,
          };
        }
        return field;
      })
    );
  }

  addFieldOption(index: number) {
    this.formBuilderFields.update((fields) =>
      fields.map((field, i) => {
        if (i === index) {
          const newOption = {
            label: `خيار ${field.options.length + 1}`,
            value: `option${field.options.length + 1}`,
          };
          return { ...field, options: [...field.options, newOption] };
        }
        return field;
      })
    );
  }

  updateFieldOption(
    index: number,
    optionIndex: number,
    property: 'label' | 'value',
    value: string
  ) {
    this.formBuilderFields.update((fields) =>
      fields.map((field, i) => {
        if (i === index) {
          const updatedOptions = field.options.map(
            (option: any, optIndex: number) =>
              optIndex === optionIndex
                ? { ...option, [property]: value }
                : option
          );
          return { ...field, options: updatedOptions };
        }
        return field;
      })
    );
  }

  removeFieldOption(index: number, optionIndex: number) {
    this.formBuilderFields.update((fields) =>
      fields.map((field, i) => {
        if (i === index) {
          const updatedOptions = field.options.filter(
            (_: any, optIndex: number) => optIndex !== optionIndex
          );
          return { ...field, options: updatedOptions };
        }
        return field;
      })
    );
  }

  saveFormBuilder() {
    // Save current form data before moving to next step
    if (this.currentFormKey()) {
      this.saveCurrentForm();
    }

    console.log('✅ تم حفظ Form Builder:', this.formBuilderFields());
    console.log('✅ النماذج المحفوظة:', this.createdForms());
    this.nextStep();
  }

  saveFormAsJSON() {
    const formData = {
      title: this.workflowTitle() || 'نموذج جديد',
      description: this.workflowDescription() || 'وصف النموذج',
      category: this.workflowCategory() || 'عام',
      fields: this.formBuilderFields(),
      createdAt: new Date().toISOString(),
      version: '1.0.0',
    };

    const jsonString = JSON.stringify(formData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = `form_${Date.now()}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    console.log('✅ تم حفظ النموذج كـ JSON:', formData);
    alert('تم حفظ النموذج كملف JSON بنجاح! 📄');
  }

  openFormBuilder(formKey: string) {
    this.selectedFormKey.set(formKey);
    console.log('✅ فتح Form Builder للنموذج:', formKey);
  }

  submitForm() {
    console.log('✅ بيانات النموذج:', this.formBuilderModel());
    alert('تم حفظ النموذج المرتبط بالخطوة!');
  }

  // 🎯 حفظ الـ Workflow النهائي
  saveWorkflow() {
    // Save current form data before final save
    if (this.currentFormKey()) {
      this.saveCurrentForm();
    }

    // Collect all assigned forms from workflow steps
    const allAssignedForms = new Set<string>();
    this.workflowSteps().forEach((step) => {
      step.assignedForms.forEach((formKey: string) => {
        allAssignedForms.add(formKey);
      });
    });

    // Get the actual form data for assigned forms
    const assignedFormsData = this.createdForms().filter((form) =>
      allAssignedForms.has(form.key)
    );

    const workflowData = {
      title: this.workflowTitle(),
      description: this.workflowDescription(),
      category: this.workflowCategory(),
      formFields: this.formBuilderFields(),
      workflowSteps: this.workflowSteps().map((step) => ({
        ...step,
        assignedFormsData: step.assignedForms
          .map((formKey: string) =>
            this.createdForms().find((f) => f.key === formKey)
          )
          .filter(Boolean),
      })),
      createdForms: this.createdForms(),
      assignedForms: assignedFormsData,
      demoUsers: this.demoUsers,
      demoAdmins: this.demoAdmins,
      schemeCode: this.schemeCode,
      totalAssignedForms: allAssignedForms.size,
    };

    console.log('✅ تم حفظ الـ Workflow بنجاح!', workflowData);

    if (allAssignedForms.size === 0) {
      alert('⚠️ تحذير: لم يتم اختيار أي نموذج في الـ Workflow!');
    } else {
      alert(
        `تم حفظ الـ Workflow بنجاح! 🎉\nتم ربط ${allAssignedForms.size} نموذج(ات) بالـ Workflow`
      );
    }
  }
}

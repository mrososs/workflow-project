import { Component, ViewChild, signal } from '@angular/core';
import {
  OptimajetApiService,
  WorkflowIntegrationData,
} from './services/optimajet-api.service';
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

  constructor(private optimajetService: OptimajetApiService) {}

  // 🎯 متغيرات نظام الخطوات
  currentStep = signal<number>(1);
  totalSteps = 5;

  // ✅ Step Completion Status
  stepCompleted = signal<{ [step: number]: boolean }>({
    1: false, // Workflow Info
    2: false, // Form Builder
    3: false, // Workflow Designer
    4: false, // Permissions
    5: false, // Publish
  });

  // 📝 بيانات الـ Workflow
  workflowTitle = signal<string>('');
  workflowDescription = signal<string>('');
  workflowCategory = signal<string>('');

  // Auto-validate step 1 when workflow info is updated
  updateWorkflowTitle(title: string) {
    this.workflowTitle.set(title);
    this.autoCompleteStep(1);
  }

  updateWorkflowDescription(description: string) {
    this.workflowDescription.set(description);
    this.autoCompleteStep(1);
  }

  updateWorkflowCategory(category: string) {
    this.workflowCategory.set(category);
    this.autoCompleteStep(1);
  }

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
      conditionPaths: {
        yes: [],
        no: [],
      },
      isAssignmentCollapsed: false,
    },
  ]);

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
    if (step >= 1 && step <= this.totalSteps && this.canAccessStep(step)) {
      this.currentStep.set(step);
    }
  }

  // ✅ Step Validation Methods
  canAccessStep(step: number): boolean {
    // Step 1 is always accessible
    if (step === 1) return true;

    // Check if all previous steps are completed
    for (let i = 1; i < step; i++) {
      if (!this.stepCompleted()[i]) {
        return false;
      }
    }
    return true;
  }

  markStepAsCompleted(step: number) {
    this.stepCompleted.update((completed) => ({
      ...completed,
      [step]: true,
    }));
  }

  isStepCompleted(step: number): boolean {
    return this.stepCompleted()[step] || false;
  }

  // ✅ Auto-validation methods
  validateStepCompletion(step: number): boolean {
    switch (step) {
      case 1: // Workflow Info
        return !!(
          this.workflowTitle() &&
          this.workflowDescription() &&
          this.workflowCategory()
        );
      case 2: // Form Builder
        return this.createdForms().length > 0;
      case 3: // Workflow Designer
        return this.workflowSteps().length > 0;
      case 4: // Permissions (placeholder for now)
        return true; // Will be implemented later
      case 5: // Publish (placeholder for now)
        return true; // Will be implemented later
      default:
        return false;
    }
  }

  // Auto-mark step as completed if validation passes
  autoCompleteStep(step: number) {
    if (this.validateStepCompletion(step) && !this.stepCompleted()[step]) {
      this.markStepAsCompleted(step);
    }
  }

  // ✅ حفظ بيانات الخطوة الأولى
  saveWorkflowInfo() {
    console.log('✅ تم حفظ معلومات الـ Workflow:', {
      title: this.workflowTitle(),
      description: this.workflowDescription(),
      category: this.workflowCategory(),
    });
    this.markStepAsCompleted(1);
    this.nextStep();
  }

  // 📝 Form Builder Methods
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
    this.autoCompleteStep(2);
  }

  switchToForm(formKey: string) {
    // Save current form data before switching
    if (this.currentFormKey()) {
      this.saveCurrentForm();
    }

    const form = this.createdForms().find((f) => f.key === formKey);
    if (form) {
      this.currentFormKey.set(formKey);
      this.formBuilderFields.set([...form.fields]);
      this.formBuilderModel.set({ ...form.model });
    }
  }

  saveCurrentForm() {
    if (!this.currentFormKey()) return;

    // Find the existing form to preserve its name
    const existingForm = this.createdForms().find(
      (f) => f.key === this.currentFormKey()
    );

    const currentForm = {
      key: this.currentFormKey(),
      name: existingForm?.name || `Form ${this.currentFormKey()}`,
      fields: [...this.formBuilderFields()],
      model: { ...this.formBuilderModel() },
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

  saveForm() {
    this.saveCurrentForm();
    console.log('✅ تم حفظ النموذج:', this.currentFormKey());
    alert(`تم حفظ النموذج ${this.currentFormKey()} بنجاح! 💾`);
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

  startFormNameEdit(formKey: string) {
    this.editingFormName.set(formKey);
    this.showFormNameEditor.set(true);
  }

  saveFormName(data: { formKey: string; newName: string }) {
    console.log('Saving form name:', data);
    if (data.newName.trim()) {
      this.createdForms.update((forms) => {
        const form = forms.find((f) => f.key === data.formKey);
        if (form) {
          form.name = data.newName.trim();
          console.log('Form name updated:', form.name);
        } else {
          console.log('Form not found with key:', data.formKey);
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
    if (this.currentFormKey()) {
      this.saveCurrentForm();
    }

    console.log('✅ تم حفظ Form Builder:', this.formBuilderFields());
    console.log('✅ النماذج المحفوظة:', this.createdForms());
    this.markStepAsCompleted(2);
    this.nextStep();
  }

  // 🔧 Workflow Designer Methods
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
      conditionPaths: stepType === 'condition' ? { yes: [], no: [] } : null,
      isAssignmentCollapsed: false,
    };

    this.workflowSteps.update((steps) => {
      steps.push(stepConfig);
      return steps;
    });

    this.initializeAssignmentSection(newStepId, stepType);
    this.showStepTypeSelector.set(false);
    this.autoCompleteStep(3);
  }

  cancelStepCreation() {
    this.showStepTypeSelector.set(false);
  }

  deleteWorkflowStep(stepId: string) {
    this.workflowSteps.update((steps) =>
      steps.filter((step) => step.id !== stepId)
    );
  }

  editWorkflowStep(stepId: string) {
    const step = this.workflowSteps().find((s) => s.id === stepId);
    if (step) {
      console.log('Editing step:', step);
    }
  }

  updateStepTitle(stepId: string, title: string) {
    this.workflowSteps.update((steps) =>
      steps.map((step) => (step.id === stepId ? { ...step, title } : step))
    );
  }

  updateStepQuestion(stepId: string, question: string) {
    this.workflowSteps.update((steps) =>
      steps.map((step) => (step.id === stepId ? { ...step, question } : step))
    );
  }

  updateStepAnswer(stepId: string, answer: string) {
    this.workflowSteps.update((steps) =>
      steps.map((step) => (step.id === stepId ? { ...step, answer } : step))
    );
  }

  toggleAssignmentSection(stepId: string) {
    this.showAssignmentSections.update((sections) => {
      sections[stepId] = !sections[stepId];
      return sections;
    });
  }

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

    this.workflowSteps.update((steps) => {
      steps.push(stepConfig);
      return steps;
    });

    this.workflowSteps.update((steps) => {
      const conditionStep = steps.find((s) => s.id === stepId);
      if (conditionStep && conditionStep.conditionPaths) {
        conditionStep.conditionPaths[path].push(newStepId);
      }
      return steps;
    });

    alert(
      `✅ تم إضافة خطوة ${this.getStepTypeTitle(stepType)} إلى مسار "${
        path === 'yes' ? 'نعم' : 'لا'
      }"`
    );
  }

  saveWorkflowStep(stepId: string) {
    console.log('Saving workflow step:', stepId);
    if (this.currentFormKey()) {
      this.saveCurrentForm();
    }

    this.workflowSteps.update((steps) => {
      const step = steps.find((s) => s.id === stepId);
      if (step) {
        step.isSaved = true;
        step.lastSaved = new Date().toLocaleTimeString();
        console.log('Step saved:', step);
      }
      return steps;
    });

    this.stepDisabled.update((disabled) => {
      const newDisabled = { ...disabled };
      newDisabled[stepId] = true;
      console.log('Step disabled state:', newDisabled);
      return newDisabled;
    });

    alert(
      `✅ تم حفظ الخطوة "${
        this.workflowSteps().find((s) => s.id === stepId)?.title
      }" بنجاح!`
    );
  }

  enableStepEditing(stepId: string) {
    console.log('Enabling step editing for:', stepId);

    // Force a new object to ensure signal reactivity
    this.stepDisabled.update((disabled) => {
      const newDisabled = { ...disabled };
      newDisabled[stepId] = false;
      console.log('Step disabled state updated:', newDisabled);
      return newDisabled;
    });

    this.workflowSteps.update((steps) => {
      const step = steps.find((s) => s.id === stepId);
      if (step) {
        step.isSaved = false;
        step.lastSaved = null;
        console.log('Step editing enabled:', step);
      }
      return steps;
    });
  }

  // Helper methods for step types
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

  initializeAssignmentSection(stepId: string, stepType: string) {
    if (this.canStepHaveAssignments(stepType)) {
      this.showAssignmentSections.update((sections) => {
        sections[stepId] = true;
        return sections;
      });
    }
  }

  canStepHaveAssignments(stepType: string): boolean {
    return !['start', 'end', 'condition'].includes(stepType);
  }

  // 🎯 حفظ الـ Workflow النهائي
  saveWorkflow() {
    const workflowData = {
      title: this.workflowTitle(),
      description: this.workflowDescription(),
      category: this.workflowCategory(),
      workflowSteps: this.workflowSteps(),
      createdForms: this.createdForms(),
      demoUsers: this.demoUsers,
      demoAdmins: this.demoAdmins,
      schemeCode: this.schemeCode,
    };

    console.log('✅ تم حفظ الـ Workflow بنجاح!', workflowData);
    alert('تم حفظ الـ Workflow بنجاح! 🎉');
    this.markStepAsCompleted(3);
    this.nextStep();
  }

  // 🔄 Get workflow data for Optimajet integration
  getWorkflowDataForOptimajet(): WorkflowIntegrationData {
    return {
      workflowTitle: this.workflowTitle(),
      workflowDescription: this.workflowDescription(),
      workflowCategory: this.workflowCategory(),
      workflowSteps: this.workflowSteps(),
      createdForms: this.createdForms(),
      schemeCode: this.schemeCode,
    };
  }

  // 📤 Save workflow to Optimajet
  saveWorkflowToOptimajet() {
    const workflowData = this.getWorkflowDataForOptimajet();

    this.optimajetService.saveWorkflowScheme(workflowData).subscribe({
      next: (scheme) => {
        console.log('✅ Workflow saved to Optimajet:', scheme);
        alert(
          `✅ Workflow saved to Optimajet successfully!\nScheme Code: ${scheme.code}`
        );
      },
      error: (error) => {
        console.error('❌ Failed to save workflow to Optimajet:', error);
        alert(`❌ Failed to save workflow to Optimajet: ${error.message}`);
      },
    });
  }

  // 📥 Import workflow from Optimajet
  importWorkflowFromOptimajet(schemeCode: string) {
    this.optimajetService.importWorkflowFromOptimajet(schemeCode).subscribe({
      next: (importedWorkflow) => {
        // Update local workflow data with imported data
        this.workflowTitle.set(importedWorkflow.workflowTitle);
        this.workflowDescription.set(importedWorkflow.workflowDescription);
        this.workflowCategory.set(importedWorkflow.workflowCategory);
        this.workflowSteps.set(importedWorkflow.workflowSteps);
        this.createdForms.set(importedWorkflow.createdForms);
        this.schemeCode = importedWorkflow.schemeCode;

        console.log('✅ Workflow imported from Optimajet:', importedWorkflow);
        alert('✅ Workflow imported from Optimajet successfully!');
      },
      error: (error) => {
        console.error('❌ Failed to import workflow from Optimajet:', error);
        alert(`❌ Failed to import workflow from Optimajet: ${error.message}`);
      },
    });
  }

  // 🚀 Start workflow process in Optimajet
  startWorkflowProcess(parameters?: any) {
    this.optimajetService
      .startWorkflowProcess(this.schemeCode, parameters)
      .subscribe({
        next: (process) => {
          console.log('✅ Workflow process started:', process);
          alert(
            `✅ Workflow process started successfully!\nProcess ID: ${process.id}`
          );
        },
        error: (error) => {
          console.error('❌ Failed to start workflow process:', error);
          alert(`❌ Failed to start workflow process: ${error.message}`);
        },
      });
  }
}

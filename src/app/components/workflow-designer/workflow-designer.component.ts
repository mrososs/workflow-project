import { Component, Input, Output, EventEmitter, signal } from '@angular/core';

export interface WorkflowStep {
  id: string;
  type: string;
  title: string;
  question: string;
  answer: string;
  icon: string;
  color: string;
  canDelete: boolean;
  canEdit: boolean;
  position: { x: number; y: number };
  selectedUsers: string[];
  selectedAdmins: string[];
  assignedForms: string[];
  conditionType?: string | null;
  conditionValue?: string | null;
  nextSteps: string[];
  conditionPaths?: { yes: string[]; no: string[] } | null;
  isAssignmentCollapsed?: boolean;
  isSaved?: boolean;
  lastSaved?: string | null;
}

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: string;
  department: string;
}

export interface FormData {
  key: string;
  name: string;
  fields: any[];
  model: any;
}

@Component({
  selector: 'app-workflow-designer',
  templateUrl: './workflow-designer.component.html',
  styleUrls: ['./workflow-designer.component.css'],
  standalone: false,
})
export class WorkflowDesignerComponent {
  @Input() workflowSteps = signal<WorkflowStep[]>([]);
  @Input() demoUsers: DemoUser[] = [];
  @Input() demoAdmins: DemoUser[] = [];
  @Input() createdForms = signal<FormData[]>([]);
  @Input() showStepTypeSelector = signal<boolean>(false);
  @Input() showAssignmentSections = signal<{ [stepId: string]: boolean }>({});
  @Input() stepEditMode = signal<{ [stepId: string]: boolean }>({});
  @Input() stepDisabled = signal<{ [stepId: string]: boolean }>({});

  @Output() addWorkflowStep = new EventEmitter<void>();
  @Output() createStepWithType = new EventEmitter<string>();
  @Output() cancelStepCreation = new EventEmitter<void>();
  @Output() deleteWorkflowStep = new EventEmitter<string>();
  @Output() editWorkflowStep = new EventEmitter<string>();
  @Output() updateStepTitle = new EventEmitter<{
    stepId: string;
    title: string;
  }>();
  @Output() updateStepQuestion = new EventEmitter<{
    stepId: string;
    question: string;
  }>();
  @Output() updateStepAnswer = new EventEmitter<{
    stepId: string;
    answer: string;
  }>();
  @Output() toggleAssignmentSection = new EventEmitter<string>();
  @Output() toggleUserSelection = new EventEmitter<{
    stepId: string;
    userId: string;
  }>();
  @Output() toggleAdminSelection = new EventEmitter<{
    stepId: string;
    adminId: string;
  }>();
  @Output() toggleFormAssignment = new EventEmitter<{
    stepId: string;
    formKey: string;
  }>();
  @Output() updateConditionType = new EventEmitter<{
    stepId: string;
    conditionType: string;
  }>();
  @Output() updateConditionValue = new EventEmitter<{
    stepId: string;
    conditionValue: string;
  }>();
  @Output() addStepToConditionPath = new EventEmitter<{
    stepId: string;
    path: 'yes' | 'no';
    stepType: string;
  }>();
  @Output() saveWorkflowStep = new EventEmitter<string>();
  @Output() enableStepEditing = new EventEmitter<string>();
  @Output() nextStep = new EventEmitter<void>();
  @Output() prevStep = new EventEmitter<void>();

  trackByStepId(index: number, step: WorkflowStep): string {
    return step.id;
  }

  trackByUserId(index: number, user: DemoUser): string {
    return user.id;
  }

  trackByAdminId(index: number, admin: DemoUser): string {
    return admin.id;
  }

  trackByFormKey(index: number, form: FormData): string {
    return form.key;
  }

  canStepHaveAssignments(stepType: string): boolean {
    return !['start', 'end', 'condition'].includes(stepType);
  }

  isAssignmentSectionExpanded(stepId: string): boolean {
    return this.showAssignmentSections()[stepId] || false;
  }

  isStepDisabled(stepId: string): boolean {
    const isDisabled = this.stepDisabled()[stepId] || false;
    console.log(`Step ${stepId} disabled state:`, isDisabled);
    return isDisabled;
  }

  isUserSelected(stepId: string, userId: string): boolean {
    const step = this.workflowSteps().find((s) => s.id === stepId);
    return step?.selectedUsers?.includes(userId) || false;
  }

  isAdminSelected(stepId: string, adminId: string): boolean {
    const step = this.workflowSteps().find((s) => s.id === stepId);
    return step?.selectedAdmins?.includes(adminId) || false;
  }

  isFormAssigned(stepId: string, formKey: string): boolean {
    const step = this.workflowSteps().find((s) => s.id === stepId);
    return step?.assignedForms?.includes(formKey) || false;
  }

  getConditionPathSteps(stepId: string, path: 'yes' | 'no') {
    const conditionStep = this.workflowSteps().find((s) => s.id === stepId);
    if (!conditionStep || !conditionStep.conditionPaths) return [];

    const pathStepIds = conditionStep.conditionPaths[path] || [];
    return this.workflowSteps().filter((step) => pathStepIds.includes(step.id));
  }

  onUpdateStepTitle(stepId: string, title: string) {
    this.updateStepTitle.emit({ stepId, title });
  }

  onUpdateStepQuestion(stepId: string, question: string) {
    this.updateStepQuestion.emit({ stepId, question });
  }

  onUpdateStepAnswer(stepId: string, answer: string) {
    this.updateStepAnswer.emit({ stepId, answer });
  }

  onToggleUserSelection(stepId: string, userId: string) {
    this.toggleUserSelection.emit({ stepId, userId });
  }

  onToggleAdminSelection(stepId: string, adminId: string) {
    this.toggleAdminSelection.emit({ stepId, adminId });
  }

  onToggleFormAssignment(stepId: string, formKey: string) {
    this.toggleFormAssignment.emit({ stepId, formKey });
  }

  onUpdateConditionType(stepId: string, conditionType: string) {
    this.updateConditionType.emit({ stepId, conditionType });
  }

  onUpdateConditionValue(stepId: string, conditionValue: string) {
    this.updateConditionValue.emit({ stepId, conditionValue });
  }

  onAddStepToConditionPath(
    stepId: string,
    path: 'yes' | 'no',
    stepType: string
  ) {
    this.addStepToConditionPath.emit({ stepId, path, stepType });
  }

  onEnableStepEditing(stepId: string) {
    console.log('Edit button clicked for step:', stepId);
    this.enableStepEditing.emit(stepId);
  }
}

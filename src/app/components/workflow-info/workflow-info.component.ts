import { Component, Input, Output, EventEmitter, signal } from '@angular/core';

@Component({
  selector: 'app-workflow-info',
  templateUrl: './workflow-info.component.html',
  styleUrls: ['./workflow-info.component.css'],
  standalone: false,
})
export class WorkflowInfoComponent {
  @Input() workflowTitle = signal<string>('');
  @Input() workflowDescription = signal<string>('');
  @Input() workflowCategory = signal<string>('');
  @Output() saveWorkflowInfo = new EventEmitter<void>();

  onSaveWorkflowInfo() {
    this.saveWorkflowInfo.emit();
  }
}

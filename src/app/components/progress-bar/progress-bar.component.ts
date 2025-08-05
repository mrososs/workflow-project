import { Component, Input, Output, EventEmitter } from '@angular/core';

@Component({
  selector: 'app-progress-bar',
  templateUrl: './progress-bar.component.html',
  styleUrls: ['./progress-bar.component.css'],
  standalone: false,
})
export class ProgressBarComponent {
  @Input() currentStep: number = 1;
  @Input() totalSteps: number = 5;
  @Input() stepCompleted: { [step: number]: boolean } = {};
  @Output() stepChange = new EventEmitter<number>();

  goToStep(step: number) {
    if (step >= 1 && step <= this.totalSteps && this.canAccessStep(step)) {
      this.stepChange.emit(step);
    }
  }

  canAccessStep(step: number): boolean {
    // Step 1 is always accessible
    if (step === 1) return true;

    // Check if all previous steps are completed
    for (let i = 1; i < step; i++) {
      if (!this.stepCompleted[i]) {
        return false;
      }
    }
    return true;
  }

  isStepDisabled(step: number): boolean {
    return !this.canAccessStep(step);
  }
}

import { Component, Input, Output, EventEmitter, signal } from '@angular/core';
import {
  OptimajetApiService,
  WorkflowIntegrationData,
  OptimajetProcess,
} from '../../services/optimajet-api.service';

@Component({
  selector: 'app-optimajet-integration',
  templateUrl: './optimajet-integration.component.html',
  styleUrls: ['./optimajet-integration.component.css'],
  standalone: false,
})
export class OptimajetIntegrationComponent {
  @Input() workflowData!: WorkflowIntegrationData;
  @Output() workflowSaved = new EventEmitter<void>();
  @Output() workflowImported = new EventEmitter<WorkflowIntegrationData>();

  // 🔧 Configuration
  apiUrl = signal<string>('https://your-optimajet-api.com/api');
  apiToken = signal<string>('YOUR_API_TOKEN');
  isConfigured = signal<boolean>(false);

  // 📊 Status and loading
  isLoading = signal<boolean>(false);
  statusMessage = signal<string>('');
  isError = signal<boolean>(false);

  // 📋 Process management
  processes = signal<OptimajetProcess[]>([]);
  selectedProcess = signal<OptimajetProcess | null>(null);

  // 🔍 Import/Export
  importSchemeCode = signal<string>('');
  exportFormat = signal<'bpmn' | 'json'>('bpmn');

  constructor(private optimajetService: OptimajetApiService) {}

  // 🔧 Configuration methods
  configureApi() {
    this.optimajetService.setApiUrl(this.apiUrl());
    this.optimajetService.setApiToken(this.apiToken());
    this.isConfigured.set(true);
    this.statusMessage.set('✅ API configured successfully');
    this.isError.set(false);
  }

  testConnection() {
    this.isLoading.set(true);
    this.statusMessage.set('🔍 Testing connection...');
    this.isError.set(false);

    this.optimajetService.getApiStatus().subscribe({
      next: (response) => {
        this.isLoading.set(false);
        this.statusMessage.set('✅ Connection successful');
        this.isError.set(false);
        console.log('API Status:', response);
      },
      error: (error) => {
        this.isLoading.set(false);
        this.statusMessage.set(`❌ Connection failed: ${error.message}`);
        this.isError.set(true);
        console.error('Connection test failed:', error);
      },
    });
  }

  // 📤 Save workflow to Optimajet
  saveWorkflowToOptimajet() {
    if (!this.isConfigured()) {
      this.statusMessage.set('❌ Please configure API first');
      this.isError.set(true);
      return;
    }

    this.isLoading.set(true);
    this.statusMessage.set('📤 Saving workflow to Optimajet...');
    this.isError.set(false);

    this.optimajetService.saveWorkflowScheme(this.workflowData).subscribe({
      next: (scheme) => {
        this.isLoading.set(false);
        this.statusMessage.set(
          `✅ Workflow saved successfully! Scheme Code: ${scheme.code}`
        );
        this.isError.set(false);
        this.workflowSaved.emit();
        console.log('Workflow saved:', scheme);
      },
      error: (error) => {
        this.isLoading.set(false);
        this.statusMessage.set(`❌ Failed to save workflow: ${error.message}`);
        this.isError.set(true);
        console.error('Save workflow failed:', error);
      },
    });
  }

  // 🔄 Update existing workflow
  updateWorkflowInOptimajet() {
    if (!this.isConfigured()) {
      this.statusMessage.set('❌ Please configure API first');
      this.isError.set(true);
      return;
    }

    this.isLoading.set(true);
    this.statusMessage.set('🔄 Updating workflow in Optimajet...');
    this.isError.set(false);

    this.optimajetService
      .updateWorkflowScheme(this.workflowData.schemeCode, this.workflowData)
      .subscribe({
        next: (scheme) => {
          this.isLoading.set(false);
          this.statusMessage.set(`✅ Workflow updated successfully!`);
          this.isError.set(false);
          this.workflowSaved.emit();
          console.log('Workflow updated:', scheme);
        },
        error: (error) => {
          this.isLoading.set(false);
          this.statusMessage.set(
            `❌ Failed to update workflow: ${error.message}`
          );
          this.isError.set(true);
          console.error('Update workflow failed:', error);
        },
      });
  }

  // 🚀 Start workflow process
  startWorkflowProcess(parameters?: any) {
    if (!this.isConfigured()) {
      this.statusMessage.set('❌ Please configure API first');
      this.isError.set(true);
      return;
    }

    this.isLoading.set(true);
    this.statusMessage.set('🚀 Starting workflow process...');
    this.isError.set(false);

    this.optimajetService
      .startWorkflowProcess(this.workflowData.schemeCode, parameters)
      .subscribe({
        next: (process) => {
          this.isLoading.set(false);
          this.statusMessage.set(
            `✅ Process started successfully! Process ID: ${process.id}`
          );
          this.isError.set(false);
          console.log('Process started:', process);
        },
        error: (error) => {
          this.isLoading.set(false);
          this.statusMessage.set(
            `❌ Failed to start process: ${error.message}`
          );
          this.isError.set(true);
          console.error('Start process failed:', error);
        },
      });
  }

  // 📋 Load workflow processes
  loadWorkflowProcesses() {
    if (!this.isConfigured()) {
      this.statusMessage.set('❌ Please configure API first');
      this.isError.set(true);
      return;
    }

    this.isLoading.set(true);
    this.statusMessage.set('📋 Loading processes...');
    this.isError.set(false);

    this.optimajetService
      .getWorkflowProcesses(this.workflowData.schemeCode)
      .subscribe({
        next: (processes) => {
          this.isLoading.set(false);
          this.processes.set(processes);
          this.statusMessage.set(`✅ Loaded ${processes.length} processes`);
          this.isError.set(false);
          console.log('Processes loaded:', processes);
        },
        error: (error) => {
          this.isLoading.set(false);
          this.statusMessage.set(
            `❌ Failed to load processes: ${error.message}`
          );
          this.isError.set(true);
          console.error('Load processes failed:', error);
        },
      });
  }

  // 📥 Import workflow from Optimajet
  importWorkflowFromOptimajet() {
    if (!this.importSchemeCode()) {
      this.statusMessage.set('❌ Please enter a scheme code');
      this.isError.set(true);
      return;
    }

    if (!this.isConfigured()) {
      this.statusMessage.set('❌ Please configure API first');
      this.isError.set(true);
      return;
    }

    this.isLoading.set(true);
    this.statusMessage.set('📥 Importing workflow from Optimajet...');
    this.isError.set(false);

    this.optimajetService
      .importWorkflowFromOptimajet(this.importSchemeCode())
      .subscribe({
        next: (importedWorkflow) => {
          this.isLoading.set(false);
          this.statusMessage.set(`✅ Workflow imported successfully!`);
          this.isError.set(false);
          this.workflowImported.emit(importedWorkflow);
          console.log('Workflow imported:', importedWorkflow);
        },
        error: (error) => {
          this.isLoading.set(false);
          this.statusMessage.set(
            `❌ Failed to import workflow: ${error.message}`
          );
          this.isError.set(true);
          console.error('Import workflow failed:', error);
        },
      });
  }

  // 🔍 Check if scheme exists
  checkSchemeExists() {
    if (!this.importSchemeCode()) {
      this.statusMessage.set('❌ Please enter a scheme code');
      this.isError.set(true);
      return;
    }

    if (!this.isConfigured()) {
      this.statusMessage.set('❌ Please configure API first');
      this.isError.set(true);
      return;
    }

    this.isLoading.set(true);
    this.statusMessage.set('🔍 Checking scheme existence...');
    this.isError.set(false);

    this.optimajetService.checkSchemeExists(this.importSchemeCode()).subscribe({
      next: (exists) => {
        this.isLoading.set(false);
        if (exists) {
          this.statusMessage.set(
            `✅ Scheme "${this.importSchemeCode()}" exists`
          );
          this.isError.set(false);
        } else {
          this.statusMessage.set(
            `❌ Scheme "${this.importSchemeCode()}" does not exist`
          );
          this.isError.set(true);
        }
      },
      error: (error) => {
        this.isLoading.set(false);
        this.statusMessage.set(`❌ Error checking scheme: ${error.message}`);
        this.isError.set(true);
      },
    });
  }

  // ✅ Execute command on process
  executeCommand(processId: string, command: string, parameters?: any) {
    if (!this.isConfigured()) {
      this.statusMessage.set('❌ Please configure API first');
      this.isError.set(true);
      return;
    }

    this.isLoading.set(true);
    this.statusMessage.set(`✅ Executing command: ${command}...`);
    this.isError.set(false);

    this.optimajetService
      .executeCommand(processId, command, parameters)
      .subscribe({
        next: (response) => {
          this.isLoading.set(false);
          this.statusMessage.set(`✅ Command executed successfully!`);
          this.isError.set(false);
          console.log('Command executed:', response);
        },
        error: (error) => {
          this.isLoading.set(false);
          this.statusMessage.set(
            `❌ Failed to execute command: ${error.message}`
          );
          this.isError.set(true);
          console.error('Execute command failed:', error);
        },
      });
  }

  // 📄 Export workflow data
  exportWorkflowData() {
    const exportData = {
      ...this.workflowData,
      exportedAt: new Date().toISOString(),
      format: this.exportFormat(),
    };

    if (this.exportFormat() === 'bpmn') {
      // Export as BPMN XML
      const bpmnXml = this.optimajetService.convertToOptimajetBPMN(
        this.workflowData
      );
      this.downloadFile(
        bpmnXml,
        `${this.workflowData.schemeCode}.bpmn`,
        'application/xml'
      );
    } else {
      // Export as JSON
      const jsonData = JSON.stringify(exportData, null, 2);
      this.downloadFile(
        jsonData,
        `${this.workflowData.schemeCode}.json`,
        'application/json'
      );
    }

    this.statusMessage.set(
      `✅ Workflow exported as ${this.exportFormat().toUpperCase()}`
    );
    this.isError.set(false);
  }

  // 📥 Download file helper
  private downloadFile(content: string, filename: string, mimeType: string) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  // 🗑️ Delete workflow scheme
  deleteWorkflowScheme() {
    if (!this.isConfigured()) {
      this.statusMessage.set('❌ Please configure API first');
      this.isError.set(true);
      return;
    }

    if (
      !confirm(
        `Are you sure you want to delete scheme "${this.workflowData.schemeCode}"?`
      )
    ) {
      return;
    }

    this.isLoading.set(true);
    this.statusMessage.set('🗑️ Deleting workflow scheme...');
    this.isError.set(false);

    this.optimajetService
      .deleteWorkflowScheme(this.workflowData.schemeCode)
      .subscribe({
        next: () => {
          this.isLoading.set(false);
          this.statusMessage.set(`✅ Workflow scheme deleted successfully!`);
          this.isError.set(false);
        },
        error: (error) => {
          this.isLoading.set(false);
          this.statusMessage.set(
            `❌ Failed to delete scheme: ${error.message}`
          );
          this.isError.set(true);
          console.error('Delete scheme failed:', error);
        },
      });
  }

  // 🎯 Select process
  selectProcess(process: OptimajetProcess) {
    this.selectedProcess.set(process);
  }

  // 🔄 Clear status
  clearStatus() {
    this.statusMessage.set('');
    this.isError.set(false);
  }

  // 🎯 Track by function for *ngFor optimization
  trackByProcessId(index: number, process: OptimajetProcess): string {
    return process.id;
  }
}

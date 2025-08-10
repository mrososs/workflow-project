import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

export interface OptimajetWorkflowScheme {
  code: string;
  name: string;
  description?: string;
  xml: string;
  tags?: string[];
  isObsolete?: boolean;
}

export interface OptimajetProcess {
  id: string;
  schemeCode: string;
  status: string;
  created: string;
  lastActivity: string;
  parameters?: any;
}

export interface OptimajetCommand {
  command: string;
  parameters?: any;
}

export interface WorkflowIntegrationData {
  workflowTitle: string;
  workflowDescription: string;
  workflowCategory: string;
  workflowSteps: any[];
  createdForms: any[];
  schemeCode: string;
}

@Injectable({
  providedIn: 'root',
})
export class OptimajetApiService {
  private apiUrl = 'https://your-optimajet-api.com/api'; // Replace with your actual API URL
  private headers = new HttpHeaders({
    'Content-Type': 'application/json',
    Authorization: 'Bearer YOUR_API_TOKEN', // Replace with your actual API token
  });

  constructor(private http: HttpClient) {}

  // 🔄 Convert custom workflow to Optimajet BPMN XML
  convertToOptimajetBPMN(workflowData: WorkflowIntegrationData): string {
    let bpmnXml = `<?xml version="1.0" encoding="UTF-8"?>
<bpmn:definitions xmlns:bpmn="http://www.omg.org/spec/BPMN/20100524/MODEL"
                  xmlns:bpmndi="http://www.omg.org/spec/BPMN/20100524/DI"
                  xmlns:dc="http://www.omg.org/spec/DD/20100524/DC"
                  xmlns:di="http://www.omg.org/spec/DD/20100524/DI"
                  xmlns:optimajet="http://www.optimajet.com/workflowengine"
                  id="Definitions_1"
                  targetNamespace="http://bpmn.io/schema/bpmn">
  
  <bpmn:process id="Process_${workflowData.schemeCode}" name="${workflowData.workflowTitle}" isExecutable="true">
    <bpmn:documentation>${workflowData.workflowDescription}</bpmn:documentation>`;

    // Add start event
    bpmnXml += `
    <bpmn:startEvent id="StartEvent_1" name="Start">
      <bpmn:outgoing>Flow_1</bpmn:outgoing>
    </bpmn:startEvent>`;

    // Convert workflow steps to BPMN elements
    let flowCounter = 1;
    let taskCounter = 1;
    let gatewayCounter = 1;

    for (let i = 0; i < workflowData.workflowSteps.length; i++) {
      const step = workflowData.workflowSteps[i];

      if (step.type === 'start') {
        continue; // Already added start event
      }

      if (step.type === 'condition') {
        // Add gateway
        bpmnXml += `
    <bpmn:exclusiveGateway id="Gateway_${gatewayCounter}" name="${step.title}">
      <bpmn:incoming>Flow_${flowCounter}</bpmn:incoming>
      <bpmn:outgoing>Flow_${flowCounter + 1}</bpmn:outgoing>
      <bpmn:outgoing>Flow_${flowCounter + 2}</bpmn:outgoing>
    </bpmn:exclusiveGateway>`;

        // Add condition flows
        bpmnXml += `
    <bpmn:sequenceFlow id="Flow_${
      flowCounter + 1
    }" sourceRef="Gateway_${gatewayCounter}" targetRef="Task_${taskCounter}">
      <bpmn:conditionExpression xsi:type="bpmn:tFormalExpression">${
        step.conditionValue || 'true'
      }</bpmn:conditionExpression>
    </bpmn:sequenceFlow>`;

        flowCounter += 3;
        gatewayCounter++;
      } else if (step.type === 'end') {
        // Add end event
        bpmnXml += `
    <bpmn:endEvent id="EndEvent_${taskCounter}" name="${step.title}">
      <bpmn:incoming>Flow_${flowCounter}</bpmn:incoming>
    </bpmn:endEvent>`;
      } else {
        // Add user task or service task
        const taskType = step.type === 'approval' ? 'userTask' : 'serviceTask';
        bpmnXml += `
    <bpmn:${taskType} id="Task_${taskCounter}" name="${step.title}">
      <bpmn:incoming>Flow_${flowCounter}</bpmn:incoming>
      <bpmn:outgoing>Flow_${flowCounter + 1}</bpmn:outgoing>`;

        // Add form assignments if available
        if (step.assignedForms && step.assignedForms.length > 0) {
          const form = workflowData.createdForms.find(
            (f) => f.key === step.assignedForms[0]
          );
          if (form) {
            bpmnXml += `
      <bpmn:extensionElements>
        <optimajet:form>
          <optimajet:formName>${form.name}</optimajet:formName>
          <optimajet:formFields>${JSON.stringify(
            form.fields
          )}</optimajet:formFields>
        </optimajet:form>
      </bpmn:extensionElements>`;
          }
        }

        // Add user assignments
        if (step.selectedUsers && step.selectedUsers.length > 0) {
          bpmnXml += `
      <bpmn:potentialOwner>
        <bpmn:resourceAssignmentExpression>
          <bpmn:formalExpression>${step.selectedUsers.join(
            ','
          )}</bpmn:formalExpression>
        </bpmn:resourceAssignmentExpression>
      </bpmn:potentialOwner>`;
        }

        bpmnXml += `
    </bpmn:${taskType}>`;

        flowCounter += 2;
      }

      taskCounter++;
    }

    // Add sequence flows
    for (let i = 1; i < flowCounter; i++) {
      bpmnXml += `
    <bpmn:sequenceFlow id="Flow_${i}" sourceRef="Task_${i}" targetRef="Task_${
        i + 1
      }" />`;
    }

    bpmnXml += `
  </bpmn:process>
</bpmn:definitions>`;

    return bpmnXml;
  }

  // 📤 Save workflow scheme to Optimajet
  saveWorkflowScheme(
    workflowData: WorkflowIntegrationData
  ): Observable<OptimajetWorkflowScheme> {
    const bpmnXml = this.convertToOptimajetBPMN(workflowData);

    const schemeData: OptimajetWorkflowScheme = {
      code: workflowData.schemeCode,
      name: workflowData.workflowTitle,
      description: workflowData.workflowDescription,
      xml: bpmnXml,
      tags: [workflowData.workflowCategory],
      isObsolete: false,
    };

    return this.http
      .post<OptimajetWorkflowScheme>(`${this.apiUrl}/schemes`, schemeData, {
        headers: this.headers,
      })
      .pipe(catchError(this.handleError));
  }

  // 📥 Get workflow scheme from Optimajet
  getWorkflowScheme(schemeCode: string): Observable<OptimajetWorkflowScheme> {
    return this.http
      .get<OptimajetWorkflowScheme>(`${this.apiUrl}/schemes/${schemeCode}`, {
        headers: this.headers,
      })
      .pipe(catchError(this.handleError));
  }

  // 🔄 Update existing workflow scheme
  updateWorkflowScheme(
    schemeCode: string,
    workflowData: WorkflowIntegrationData
  ): Observable<OptimajetWorkflowScheme> {
    const bpmnXml = this.convertToOptimajetBPMN(workflowData);

    const schemeData: OptimajetWorkflowScheme = {
      code: schemeCode,
      name: workflowData.workflowTitle,
      description: workflowData.workflowDescription,
      xml: bpmnXml,
      tags: [workflowData.workflowCategory],
      isObsolete: false,
    };

    return this.http
      .put<OptimajetWorkflowScheme>(
        `${this.apiUrl}/schemes/${schemeCode}`,
        schemeData,
        { headers: this.headers }
      )
      .pipe(catchError(this.handleError));
  }

  // 🚀 Start workflow process
  startWorkflowProcess(
    schemeCode: string,
    parameters?: any
  ): Observable<OptimajetProcess> {
    const command: OptimajetCommand = {
      command: 'StartProcess',
      parameters: {
        schemeCode: schemeCode,
        ...parameters,
      },
    };

    return this.http
      .post<OptimajetProcess>(`${this.apiUrl}/commands`, command, {
        headers: this.headers,
      })
      .pipe(catchError(this.handleError));
  }

  // 📋 Get workflow processes
  getWorkflowProcesses(schemeCode?: string): Observable<OptimajetProcess[]> {
    const url = schemeCode
      ? `${this.apiUrl}/processes?schemeCode=${schemeCode}`
      : `${this.apiUrl}/processes`;

    return this.http
      .get<OptimajetProcess[]>(url, { headers: this.headers })
      .pipe(catchError(this.handleError));
  }

  // 📊 Get process details
  getProcessDetails(processId: string): Observable<OptimajetProcess> {
    return this.http
      .get<OptimajetProcess>(`${this.apiUrl}/processes/${processId}`, {
        headers: this.headers,
      })
      .pipe(catchError(this.handleError));
  }

  // ✅ Execute workflow command
  executeCommand(
    processId: string,
    command: string,
    parameters?: any
  ): Observable<any> {
    const commandData: OptimajetCommand = {
      command: command,
      parameters: parameters,
    };

    return this.http
      .post(`${this.apiUrl}/processes/${processId}/commands`, commandData, {
        headers: this.headers,
      })
      .pipe(catchError(this.handleError));
  }

  // 🔍 Check if scheme exists
  checkSchemeExists(schemeCode: string): Observable<boolean> {
    return this.http
      .get(`${this.apiUrl}/schemes/${schemeCode}`, { headers: this.headers })
      .pipe(
        map(() => true),
        catchError((error) => {
          if (error.status === 404) {
            return [false];
          }
          return throwError(error);
        })
      );
  }

  // 🗑️ Delete workflow scheme
  deleteWorkflowScheme(schemeCode: string): Observable<void> {
    return this.http
      .delete<void>(`${this.apiUrl}/schemes/${schemeCode}`, {
        headers: this.headers,
      })
      .pipe(catchError(this.handleError));
  }

  // 📥 Import workflow from Optimajet
  importWorkflowFromOptimajet(
    schemeCode: string
  ): Observable<WorkflowIntegrationData> {
    return this.getWorkflowScheme(schemeCode).pipe(
      map((scheme) => {
        // Convert Optimajet BPMN back to custom workflow format
        return this.convertFromOptimajetBPMN(scheme);
      }),
      catchError(this.handleError)
    );
  }

  // 🔄 Convert Optimajet BPMN to custom workflow format
  private convertFromOptimajetBPMN(
    scheme: OptimajetWorkflowScheme
  ): WorkflowIntegrationData {
    // This is a simplified conversion - you'll need to implement full BPMN parsing
    const workflowData: WorkflowIntegrationData = {
      workflowTitle: scheme.name || 'Imported Workflow',
      workflowDescription: scheme.description || '',
      workflowCategory: scheme.tags?.[0] || 'General',
      workflowSteps: [
        {
          id: 'start',
          type: 'start',
          title: 'Start',
          question: 'Who can start this workflow?',
          answer: 'Users can start',
          icon: '▶️',
          color: '#3B82F6',
          canDelete: false,
          canEdit: true,
          position: { x: 0, y: 0 },
          selectedUsers: [],
          selectedAdmins: [],
          assignedForms: [],
          nextSteps: [],
        },
      ],
      createdForms: [],
      schemeCode: scheme.code,
    };

    return workflowData;
  }

  // 🛠️ Error handling
  private handleError(error: any): Observable<never> {
    console.error('Optimajet API Error:', error);
    let errorMessage =
      'An error occurred while communicating with Optimajet API';

    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }

    return throwError(() => new Error(errorMessage));
  }

  // 🔧 Configuration methods
  setApiUrl(url: string): void {
    this.apiUrl = url;
  }

  setApiToken(token: string): void {
    this.headers = this.headers.set('Authorization', `Bearer ${token}`);
  }

  // 📋 Get API status
  getApiStatus(): Observable<any> {
    return this.http
      .get(`${this.apiUrl}/status`, { headers: this.headers })
      .pipe(catchError(this.handleError));
  }
}


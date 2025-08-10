import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { FormlyModule } from '@ngx-formly/core';
import { FormlyBootstrapModule } from '@ngx-formly/bootstrap';
import { AppComponent } from './app.component';
import { WorkflowDesignerModule } from '@optimajet/workflow-designer-angular';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

// Import new components
import { ProgressBarComponent } from './components/progress-bar/progress-bar.component';
import { WorkflowInfoComponent } from './components/workflow-info/workflow-info.component';
import { FormBuilderComponent } from './components/form-builder/form-builder.component';
import { WorkflowDesignerComponent } from './components/workflow-designer/workflow-designer.component';
import { OptimajetIntegrationComponent } from './components/optimajet-integration/optimajet-integration.component';

@NgModule({
  declarations: [
    AppComponent,
    ProgressBarComponent,
    WorkflowInfoComponent,
    FormBuilderComponent,
    WorkflowDesignerComponent,
    OptimajetIntegrationComponent,
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    WorkflowDesignerModule,
    FormsModule,
    ReactiveFormsModule,
    FormlyModule.forRoot(),
    FormlyBootstrapModule,
  ],
  providers: [],
  bootstrap: [AppComponent],
})
export class AppModule {}

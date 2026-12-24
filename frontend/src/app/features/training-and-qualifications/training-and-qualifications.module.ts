import { OverlayModule } from '@angular/cdk/overlay';
import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { GetTrainingByStatusResolver } from '@core/resolvers/get-training-by-status.resolver';
import { MissingMandatoryTrainingResolver } from '@core/resolvers/missing-mandatory-training.resolver';
import { SharedModule } from '@shared/shared.module';

import { ExpiredTrainingComponent } from './expired-training/expired-training.component';
import { ExpiringSoonTrainingComponent } from './expiring-soon-training/expiring-soon-training.component';
import { MissingMandatoryTrainingStatusComponent } from './missing-mandatory-training/missing-mandatory-training-status.component';
import { TrainingAndQualificationsRoutingModule } from './training-and-qualifications-routing.module';
import { PdfTraininAndQualificationActionList } from '@features/pdf/training-and-qualification-action-list/training-and-qualification-action-list.component';
import { PdfTrainingAndQualificationTitleComponent } from '@features/pdf/pdf-training-and-qualification-title/pdf-training-and-qualification-title.component';
import { A11yModule } from '@angular/cdk/a11y';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    OverlayModule,
    TrainingAndQualificationsRoutingModule,
    SharedModule,
    A11yModule,
  ],
  declarations: [
    ExpiredTrainingComponent,
    ExpiringSoonTrainingComponent,
    MissingMandatoryTrainingStatusComponent,
    PdfTraininAndQualificationActionList,
    PdfTrainingAndQualificationTitleComponent,
  ],
  providers: [GetTrainingByStatusResolver, MissingMandatoryTrainingResolver],
})
export class TrainingAndQualificationsModule {}

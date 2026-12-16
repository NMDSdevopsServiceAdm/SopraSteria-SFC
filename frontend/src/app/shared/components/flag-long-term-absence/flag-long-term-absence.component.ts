import { Component, input, output } from '@angular/core';
import { TagLongTermAbsenceComponent } from '../tag-long-term-absence/tag-long-term-absence.component';
import { Worker } from '@core/model/worker.model';

@Component({
  selector: 'app-flag-long-term-absence',
  templateUrl: './flag-long-term-absence.component.html',
  imports: [TagLongTermAbsenceComponent],
})
export class FlagLongTermAbsenceComponent {
  public worker = input.required<Pick<Worker, 'longTermAbsence' | 'turnOffTrainingAlerts'>>();
  public canEditWorker = input<boolean>(false);

  public navigateToLongTermAbsence = output();

  public onLinkClick(event: Event) {
    event.preventDefault();
    this.navigateToLongTermAbsence.emit();
  }
}

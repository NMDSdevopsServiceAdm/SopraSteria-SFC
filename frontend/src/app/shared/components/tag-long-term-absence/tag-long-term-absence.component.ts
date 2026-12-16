import { Component, input } from '@angular/core';
import { Worker } from '@core/model/worker.model';

@Component({
  selector: 'app-tag-long-term-absence',
  templateUrl: './tag-long-term-absence.component.html',
  styleUrl: './tag-long-term-absence.component.scss',
})
export class TagLongTermAbsenceComponent {
  public worker = input.required<Pick<Worker, 'longTermAbsence' | 'turnOffTrainingAlerts'>>();
  public inline = input<boolean>(false);
}

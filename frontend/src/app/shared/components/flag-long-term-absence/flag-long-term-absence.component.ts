import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-flag-long-term-absence',
  templateUrl: './flag-long-term-absence.component.html',
  styleUrl: './flag-long-term-absence.component.scss',
})
export class FlagLongTermAbsenceComponent {
  public longTermAbsence = input.required<string | null>();
  public turnOffTrainingAlerts = input.required<boolean>();
  public canEditWorker = input<boolean>(false);

  public navigateToLongTermAbsence = output();

  public onLinkClick(event: Event) {
    event.preventDefault();
    this.navigateToLongTermAbsence.emit();
  }
}

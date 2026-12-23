import { Component, effect, ElementRef, OnInit, signal, ViewChild, WritableSignal } from '@angular/core';
import {
  UntypedFormBuilder,
  UntypedFormControl,
  UntypedFormGroup,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { ErrorDetails } from '@core/model/errorSummary.model';
import { Establishment } from '@core/model/establishment.model';
import { Worker } from '@core/model/worker.model';
import { BackLinkService } from '@core/services/backLink.service';
import { ErrorSummaryService } from '@core/services/error-summary.service';
import { WorkerService } from '@core/services/worker.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-long-term-absence',
  templateUrl: './long-term-absence.component.html',
  standalone: false,
})
export class LongTermAbsenceComponent implements OnInit {
  @ViewChild('formEl') formEl: ElementRef;
  public worker: Worker;
  public workplace: Establishment;
  public form: UntypedFormGroup;
  public submitted: boolean;
  public longTermAbsenceReasons: Array<string>;
  private formErrorsMap: Array<ErrorDetails>;
  private subscriptions: Subscription = new Subscription();
  public returnUrl;

  public reasonChosen: WritableSignal<string | null> = signal(null);
  public backAtWorkSignal = signal(false);

  constructor(
    private route: ActivatedRoute,
    private workerService: WorkerService,
    private formBuilder: UntypedFormBuilder,
    private errorSummaryService: ErrorSummaryService,
    private router: Router,
    private backLinkService: BackLinkService,
  ) {
    effect(() => {
      const backAtWork = this.backAtWorkSignal();
      const reasonChosen = this.reasonChosen();

      if (reasonChosen) {
        this.backAtWorkSignal.set(false);
        return;
      }

      if (backAtWork) {
        this.form.patchValue({
          longTermAbsence: null,
          turnOffTrainingAlerts: false,
        });
        return;
      }
    });
  }

  ngOnInit(): void {
    this.worker = this.route.snapshot.data.worker;
    this.workplace = this.route.snapshot.data.establishment;
    this.longTermAbsenceReasons = this.route.snapshot.data.longTermAbsenceReasons;
    this.setupForm();
    this.setupFormErrorsMap();
    this.setReturnUrl();
    this.backLinkService.showBackLink();
  }

  ngAfterViewInit(): void {
    this.errorSummaryService.formEl$.next(this.formEl);
  }

  ngOnDestroy() {
    this.subscriptions.unsubscribe();
  }

  public setReturnUrl(): void {
    const returnToTrainingAndQuals = this.route.snapshot.queryParams?.returnToTrainingAndQuals;

    this.returnUrl = returnToTrainingAndQuals
      ? ['/workplace', this.workplace.uid, 'training-and-qualifications-record', this.worker.uid, 'training']
      : ['/workplace', this.workplace.uid, 'staff-record', this.worker.uid, 'staff-record-summary'];
  }

  public setupForm = () => {
    const workerLongTermAbsence = this.worker.longTermAbsence;
    const turnOffTrainingAlerts = this.worker.turnOffTrainingAlerts;

    this.reasonChosen.set(workerLongTermAbsence ?? null);

    this.form = this.formBuilder.group(
      {
        longTermAbsence: new UntypedFormControl(workerLongTermAbsence, [this.longTermAbsentOrBackAtWorkRequired()]),
        turnOffTrainingAlerts: new UntypedFormControl(turnOffTrainingAlerts),
      },
      {
        updateOn: 'submit',
      },
    );
  };

  private longTermAbsentOrBackAtWorkRequired(): ValidatorFn {
    return (control) => {
      const workerLongTermAbsence = control.value;
      if (workerLongTermAbsence === null && !this.backAtWorkSignal()) {
        return { longTermAbsentOrBackAtWorkRequired: true };
      } else {
        return null;
      }
    };
  }

  private setupFormErrorsMap(): void {
    this.formErrorsMap = [
      {
        item: 'longTermAbsence',
        type: [
          {
            name: 'longTermAbsentOrBackAtWorkRequired',
            message: 'Select a reason for their long-term absence',
          },
        ],
      },
    ];
  }

  public updateReason(longTermAbsenceReason: string | null) {
    if (this.reasonChosen() !== longTermAbsenceReason) {
      this.reasonChosen.set(longTermAbsenceReason);
      this.form.patchValue({
        turnOffTrainingAlerts: false,
      });
    }
  }

  public onSubmit(): void {
    this.submitted = true;
    this.form.get('longTermAbsence')!.updateValueAndValidity();
    this.errorSummaryService.syncFormErrorsEvent.next(true);

    if (this.form.valid) {
      this.updateWorker();
    } else {
      this.errorSummaryService.scrollToErrorSummary();
    }
  }

  public generateProps() {
    const longTermAbsence = this.form.value.longTermAbsence;
    const turnOffTrainingAlerts = this.form.value.turnOffTrainingAlerts;

    if (longTermAbsence === null) {
      return { longTermAbsence: 'UNSET' };
    }

    if (turnOffTrainingAlerts) {
      return { longTermAbsence, turnOffTrainingAlerts };
    }

    return { longTermAbsence };
  }

  private updateWorker(): void {
    const props = this.generateProps();

    this.subscriptions.add(
      this.workerService
        .updateWorker(this.workplace.uid, this.worker.uid, props)
        .subscribe({ next: () => this.onSuccess() }),
    );
  }

  private onSuccess(): void {
    this.router.navigate(this.returnUrl);
  }

  public getFirstErrorMessage(item: string): string {
    const errorType = Object.keys(this.form.get(item).errors)[0];
    return this.errorSummaryService.getFormErrorMessage(item, errorType, this.formErrorsMap);
  }
}

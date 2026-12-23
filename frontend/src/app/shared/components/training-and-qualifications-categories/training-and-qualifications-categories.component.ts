import { Component, EventEmitter, Input, OnDestroy, OnInit, Output } from '@angular/core';
import { Establishment, SortTrainingAndQualsOptionsCat, TrainingStatus } from '@core/model/establishment.model';
import { TrainingRecordCategories } from '@core/model/training.model';
import { EstablishmentService } from '@core/services/establishment.service';
import { TrainingStatusService } from '@core/services/trainingStatus.service';
import orderBy from 'lodash/orderBy';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-training-and-qualifications-categories',
  templateUrl: './training-and-qualifications-categories.component.html',
  standalone: false,
})
export class TrainingAndQualificationsCategoriesComponent implements OnInit, OnDestroy {
  @Input() workplace: Establishment;
  @Input() trainingCategories: Array<TrainingRecordCategories>;
  @Input() totalTraining: number;
  @Input() sortByValue: DropdownValue = '0_expired';

  @Output() changeTrainingSortBy = new EventEmitter<{ section: string; sortByValue: string }>();

  public workerDetails = [];
  public workerDetailsLabel = [];
  public sortTrainingAndQualsOptions = SortTrainingAndQualsOptionsCat;
  public showMandatoryTraining = false;
  public mandatoryTrainingCount = 0;
  public trainingCategoriesWithCounts: TrainingCategoryWithStatusCount[] = [];

  private subscriptions: Subscription = new Subscription();

  constructor(
    protected trainingStatusService: TrainingStatusService,
    private establishmentService: EstablishmentService,
  ) {}

  ngOnInit(): void {
    this.getTrainingStatusCounts();
    this.getMandatoryTrainingCount();
    this.orderTrainingCategories(this.sortByValue);
    this.setExpiresSoonAlertDates();
  }

  private getTrainingStatusCounts(): void {
    const countByStatus = (trainingCategory: TrainingRecordCategories, status: string) => {
      return trainingCategory.training?.filter((training) => training.status === status)?.length ?? 0;
    };

    this.trainingCategoriesWithCounts = this.trainingCategories.map((trainingCategory) => {
      const missingCount = countByStatus(trainingCategory, TrainingStatus.missing);
      const expiredCount = countByStatus(trainingCategory, TrainingStatus.expired);
      const expiresSoonCount = countByStatus(trainingCategory, TrainingStatus.expiresSoon);
      return { ...trainingCategory, missingCount, expiredCount, expiresSoonCount };
    });
  }

  private getMandatoryTrainingCount(): void {
    this.mandatoryTrainingCount =
      this.trainingCategories.filter((trainingCategory) => trainingCategory.isMandatory)?.length ?? 0;
  }

  private setExpiresSoonAlertDates(): void {
    this.subscriptions.add(
      this.establishmentService.getExpiresSoonAlertDates(this.workplace.uid).subscribe((date) => {
        this.trainingStatusService.expiresSoonAlertDate$.next(date.expiresSoonAlertDate);
      }),
    );
  }

  public toggleCheckbox(target: HTMLInputElement): void {
    this.showMandatoryTraining = target.checked;
  }

  public orderTrainingCategories(dropdownValue: DropdownValue): void {
    const sortByKey = SortByKeys[dropdownValue];

    const sortOrderFunctions = sortByKey
      ? [(tc) => tc[sortByKey], (tc) => tc.category.toLowerCase()]
      : [(tc) => tc.category.toLowerCase()];
    const sortOrders = sortByKey ? ['desc' as const, 'asc' as const] : ['asc' as const];

    this.trainingCategoriesWithCounts = orderBy(this.trainingCategoriesWithCounts, sortOrderFunctions, sortOrders);
    this.changeTrainingSortBy.emit({ section: 'training-summary', sortByValue: dropdownValue });
  }

  public toggleDetails(id, event): void {
    event.preventDefault();

    this.workerDetails[id] = !this.workerDetails[id];
    this.workerDetailsLabel[id] = this.workerDetailsLabel[id] === 'Close' ? 'Open' : 'Close';
  }

  public totalTrainingRecords(training: TrainingRecordCategories['training']) {
    return training.filter((trainingRecord) => {
      return trainingRecord.status !== 'Missing';
    }).length;
  }

  public trainingIsComplete(trainingCategory: TrainingCategoryWithStatusCount) {
    return trainingCategory.expiredCount + trainingCategory.expiresSoonCount + trainingCategory.missingCount === 0;
  }

  ngOnDestroy(): void {
    this.subscriptions.unsubscribe();
  }
}

interface TrainingCategoryWithStatusCount extends TrainingRecordCategories {
  expiredCount: number;
  expiresSoonCount: number;
  missingCount: number;
}

type DropdownValue = keyof typeof SortTrainingAndQualsOptionsCat;

const SortByKeys: Record<DropdownValue, string | null> = {
  '0_expired': 'expiredCount',
  '1_expires_soon': 'expiresSoonCount',
  '2_missing': 'missingCount',
  '3_category': null,
};

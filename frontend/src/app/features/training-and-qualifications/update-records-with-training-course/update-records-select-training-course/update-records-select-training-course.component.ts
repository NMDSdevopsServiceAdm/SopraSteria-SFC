import { Component } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { JourneyType } from '@core/breadcrumb/breadcrumb.model';
import { TrainingCourseWithLinkableRecords } from '@core/model/training-course.model';
import { BreadcrumbService } from '@core/services/breadcrumb.service';
import { EstablishmentService } from '@core/services/establishment.service';
import { TrainingCourseService } from '@core/services/training-course.service';
import { WorkerService } from '@core/services/worker.service';

@Component({
  selector: 'app-update-records-select-training-course',
  templateUrl: './update-records-select-training-course.component.html',
  standalone: false,
})
export class UpdateRecordsSelectTrainingCourseComponent {
  public revealText = TrainingCourseService.RevealText;
  public trainingCoursesWithLinkableRecords: Array<TrainingCourseWithLinkableRecords>;
  public workplaceUid: string;

  constructor(
    protected route: ActivatedRoute,
    protected router: Router,
    protected breadcrumbService: BreadcrumbService,
    protected workerService: WorkerService,
    protected establishmentService: EstablishmentService,
    protected trainingCourseService: TrainingCourseService,
  ) {}

  ngOnInit() {
    this.trainingCoursesWithLinkableRecords = this.route.snapshot.data.trainingCoursesWithLinkableRecords;
    this.workplaceUid = this.route.snapshot.data?.establishment?.uid;
    console.log('this.hasTrainingCourses', this.hasTrainingCourses);
    this.breadcrumbService.show(
      this.hasTrainingCourses
        ? JourneyType.UPDATE_RECORDS_WITH_TRAINING_COURSE_DETAILS
        : JourneyType.LINK_SAVED_COURSES_NO_COURSES,
    );
  }

  public get hasTrainingCourses(): boolean {
    // console.log(
    //   'this.trainingCoursesWithLinkableRecords',
    //   this.trainingCoursesWithLinkableRecords,
    //   this.trainingCoursesWithLinkableRecords?.length,
    // );
    // console.log(
    //   'this.trainingCoursesWithLinkableRecords?.length > 0',
    //   this.trainingCoursesWithLinkableRecords?.length > 0,
    // );
    return this.trainingCoursesWithLinkableRecords?.length > 0;
  }
}

import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TrainingCoursesWithLinkableRecordsResolver } from '@core/resolvers/training/training-courses-with-linkable-records-resolver';

import { SelectTrainingRecordsToUpdateComponent } from './select-training-records-to-update/select-training-records-to-update.component';
import { UpdateRecordsSelectTrainingCourseComponent } from './update-records-select-training-course/update-records-select-training-course.component';
import { YouHaveSelectedTrainingRecords } from './you-have-selected-training-records/you-have-selected-training-records';

const routes: Routes = [
  {
    path: '',
    resolve: {
      trainingCoursesWithLinkableRecords: TrainingCoursesWithLinkableRecordsResolver,
    },
    children: [
      {
        path: 'select-a-training-course',
        component: UpdateRecordsSelectTrainingCourseComponent,
        data: { title: 'Select a training course' },
      },
      {
        path: 'link-saved-courses-to-existing-records',
        component: UpdateRecordsSelectTrainingCourseComponent,
        data: { title: 'Link saved courses to your existing records' },
      },
      {
        path: ':trainingCourseUid',
        children: [
          {
            path: 'select-training-records',
            component: SelectTrainingRecordsToUpdateComponent,
            data: { title: 'Select the training records that you want to link' },
          },
          {
            path: 'confirm-update-records',
            component: YouHaveSelectedTrainingRecords,
            data: { title: 'You have selected training records to update' },
          },
        ],
      },
    ],
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class UpdateRecordsWithTrainingCourseRoutingModule {}

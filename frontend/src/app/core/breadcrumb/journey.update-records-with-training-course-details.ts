import { JourneyRoute } from './breadcrumb.model';

enum Path {
  UPDATE_RECORDS_WITH_TRAINING_COURSE_DETAILS = '/update-records-with-training-course-details',
  DASHBOARD = '/dashboard',
}

const createTrainingCourseJourney = (title: string): JourneyRoute => ({
  children: [
    {
      title: 'Training and qualifications',
      path: Path.DASHBOARD,
      fragment: 'training-and-qualifications',
      children: [
        {
          title,
          path: Path.UPDATE_RECORDS_WITH_TRAINING_COURSE_DETAILS,
          referrer: {
            path: Path.DASHBOARD,
            fragment: 'training-and-qualifications',
          },
        },
      ],
    },
  ],
});

export const updateRecordsWithTrainingCourseDetailsJourney = createTrainingCourseJourney('Select a training course');

export const linkSavedCoursesNoCoursesJourney = createTrainingCourseJourney(
  'Link saved courses to your existing records',
);

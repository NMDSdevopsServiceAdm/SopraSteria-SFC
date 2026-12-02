import { JourneyRoute } from './breadcrumb.model';

enum Path {
  ADD_AND_MANAGE_TRAINING_COURSES = '/add-and-manage-training-courses',
  DASHBOARD = '/dashboard',
}

export const trainingCourseJourney: JourneyRoute = {
  children: [
    {
      title: 'Training and qualifications',
      path: Path.DASHBOARD,
      fragment: 'training-and-qualifications',
      children: [
        {
          title: 'Build and manage your list of courses',
          path: Path.ADD_AND_MANAGE_TRAINING_COURSES,
        },
      ],
    },
  ],
};

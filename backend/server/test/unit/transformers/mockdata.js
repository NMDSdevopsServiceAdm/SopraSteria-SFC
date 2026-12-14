const mockEstablishment = {
  id: 1105,
  expiresSoonAlertDate: '90',
  workers: [
    {
      id: 10197,
      uid: 'ba05dd3e-4706-43c4-a5ba-cf4726b4f293',
      NameOrIdValue: 'Anna Smith',
      turnOffTrainingAlerts: false,
      mainJob: { id: 10, title: 'Care worker' },
      workerTraining: [
        {
          id: 79959,
          uid: '186f8b43-2b3e-45be-946e-093c43b0bd05',
          title: 'Communication 1',
          expires: null,
          categoryFk: 4,
          trainingCourseFK: null,
        },
        {
          id: 79958,
          uid: '36b0fd3f-3f29-47fe-b18a-118606cce5d1',
          title: 'Activity provision, wellbeing 1',
          expires: '2025-05-01',
          categoryFk: 1,
          trainingCourseFK: null,
        },
        {
          id: 79960,
          uid: 'a60690f2-967d-4dd5-b743-7caf4a69f416',
          title: 'Activity provision, wellbeing 2',
          expires: '2026-05-01',
          categoryFk: 1,
          trainingCourseFK: null,
        },
      ],
    },
    {
      id: 10198,
      uid: '99ac7e51-910d-45ea-84e7-e5339d6d8e38',
      NameOrIdValue: 'Bob Smith BU2',
      turnOffTrainingAlerts: false,
      mainJob: { id: 23, title: 'Registered nurse' },
      workerTraining: [
        {
          id: 79962,
          uid: '8a3f9664-b086-4752-82a2-757d8e1290e0',
          title: 'Communication',
          expires: '2005-12-31',
          categoryFk: 4,
          trainingCourseFK: 53,
        },
        {
          id: 79966,
          uid: '9b174741-c640-4338-a29d-8709593ab884',
          title: 'Basic life support and first aid course',
          expires: null,
          categoryFk: 18,
          trainingCourseFK: 58,
        },
      ],
    },
  ],
};

const mockTrainingCategories = [
  {
    id: 1,
    seq: 0,
    category: 'Activity provision, wellbeing',
    trainingCategoryGroup: 'Care skills and knowledge',
    MandatoryTraining: [
      {
        id: 115318,
        establishmentFK: 1105,
        trainingCategoryFK: 1,
        jobFK: 23,
      },
      {
        id: 115319,
        establishmentFK: 1105,
        trainingCategoryFK: 1,
        jobFK: 10,
      },
    ],
  },
  { id: 4, seq: 0, category: 'Communication', trainingCategoryGroup: 'Staff development', MandatoryTraining: [] },
  {
    id: 18,
    seq: 0,
    category: 'Basic life support and first aid',
    trainingCategoryGroup: 'Health and safety in the workplace',
    MandatoryTraining: [
      {
        id: 115466,
        establishmentFK: 1105,
        trainingCategoryFK: 18,
        jobFK: 10,
        created: '2026-06-11T13:42:35.059Z',
        updated: '2026-06-11T13:42:35.059Z',
        createdBy: 'eecf52f2-38fb-48cd-b56c-d993d0e7d6c6',
        updatedBy: 'eecf52f2-38fb-48cd-b56c-d993d0e7d6c6',
        TrainingCategoryFK: 18,
      },
    ],
  },
];

const expected = [
  {
    id: 1,
    seq: 0,
    category: 'Activity provision, wellbeing',
    isMandatory: true,
    training: [
      {
        id: 79958,
        uid: '36b0fd3f-3f29-47fe-b18a-118606cce5d1',
        title: 'Activity provision, wellbeing 1',
        expires: '2025-05-01',
        status: 'Expired',
        worker: {
          id: 10197,
          uid: 'ba05dd3e-4706-43c4-a5ba-cf4726b4f293',
          NameOrIdValue: 'Anna Smith',
          mainJob: {
            id: 10,
            title: 'Care worker',
          },
          turnOffTrainingAlerts: false,
        },
      },
      {
        id: 79960,
        uid: 'a60690f2-967d-4dd5-b743-7caf4a69f416',
        title: 'Activity provision, wellbeing 2',
        expires: '2026-05-01',
        status: 'Expires soon',
        worker: {
          id: 10197,
          uid: 'ba05dd3e-4706-43c4-a5ba-cf4726b4f293',
          NameOrIdValue: 'Anna Smith',
          mainJob: {
            id: 10,
            title: 'Care worker',
          },
          turnOffTrainingAlerts: false,
        },
      },
      {
        id: 115318,
        missing: true,
        status: 'Missing',
        worker: {
          id: 10198,
          uid: '99ac7e51-910d-45ea-84e7-e5339d6d8e38',
          NameOrIdValue: 'Bob Smith BU2',
          mainJob: {
            id: 23,
            title: 'Registered nurse',
          },
        },
      },
    ],
  },
  {
    category: 'Communication',
    id: 4,
    isMandatory: false,
    seq: 0,
    training: [
      {
        expires: null,
        id: 79959,
        status: 'OK',
        title: 'Communication 1',
        uid: '186f8b43-2b3e-45be-946e-093c43b0bd05',
        worker: {
          NameOrIdValue: 'Anna Smith',
          id: 10197,
          mainJob: {
            id: 10,
            title: 'Care worker',
          },
          turnOffTrainingAlerts: false,
          uid: 'ba05dd3e-4706-43c4-a5ba-cf4726b4f293',
        },
      },
      {
        expires: '2005-12-31',
        id: 79962,
        title: 'Communication',
        status: 'Expired',
        uid: '8a3f9664-b086-4752-82a2-757d8e1290e0',
        worker: {
          NameOrIdValue: 'Bob Smith BU2',
          id: 10198,
          mainJob: {
            id: 23,
            title: 'Registered nurse',
          },
          turnOffTrainingAlerts: false,
          uid: '99ac7e51-910d-45ea-84e7-e5339d6d8e38',
        },
      },
    ],
  },
  {
    category: 'Basic life support and first aid',
    id: 18,
    isMandatory: true,
    seq: 0,
    training: [
      {
        id: 115466,
        missing: true,
        status: 'Missing',
        worker: {
          NameOrIdValue: 'Anna Smith',
          id: 10197,
          mainJob: {
            id: 10,
            title: 'Care worker',
          },
          uid: 'ba05dd3e-4706-43c4-a5ba-cf4726b4f293',
        },
      },
      {
        expires: null,
        id: 79966,
        status: 'OK',
        title: 'Basic life support and first aid course',
        uid: '9b174741-c640-4338-a29d-8709593ab884',
        worker: {
          NameOrIdValue: 'Bob Smith BU2',
          id: 10198,
          mainJob: {
            id: 23,
            title: 'Registered nurse',
          },
          turnOffTrainingAlerts: false,
          uid: '99ac7e51-910d-45ea-84e7-e5339d6d8e38',
        },
      },
    ],
  },
];

module.exports = { mockEstablishment, mockTrainingCategories, expected };

'use strict';
const expect = require('chai').expect;
const sinon = require('sinon');

const moment = require('moment');
//include Training class
const Training = require('../../../../models/classes/training').Training;
const models = require('../../../../models');

const establishmentId = 123;
const workerUid = '69e62cc3-03bf-4128-b456-cf0350cd032f';
const workerRecords = [
  {
    id: 9718,
    uid: '59b6b514-89e0-4248-a62a-bbe721aab8ef',
    localIdentifier: 'Fred',
    nameOrId: 'Fred',
    contract: 'Permanent',
    mainJob: {
      jobId: 29,
      title: 'Technician ',
    },
    completed: false,
    created: '2019-09-03T09:04:05.873Z',
    updated: '2019-10-24T05:47:09.703Z',
    updatedBy: 'uname70',
    effectiveFrom: '2019-04-01T00:00:00.000Z',
    wdfEligible: false,
  },
];

const workerTrainingRecords = {
  workerUid: '59b6b514-89e0-4248-a62a-bbe721aab8ef',
  count: 1,
  lastUpdated: '2019-11-07T03:41:55.870Z',
  training: [
    {
      uid: '4240c7ed-eb3a-4a94-8d08-11b4869d0d90',
      trainingCategory: {
        id: 14,
        category: 'Emergency Aid awareness',
      },
      title: 'Test 2',
      accredited: 'Yes',
      completed: '2019-09-12',
      expires: '2019-10-10',
      isInHistory: false,
      created: '2019-11-07T03:41:55.870Z',
      updated: '2019-11-07T03:41:55.870Z',
      updatedBy: 'uname70',
    },
  ],
};

const mockTraining = workerTrainingRecords.training[0];

describe('/server/models/class/training.js', () => {
  describe('getAllRequiredCounts', () => {
    afterEach(() => {
      sinon.restore();
    });

    beforeEach(() => {
      sinon.stub(Training, 'fetch').returns(workerTrainingRecords);
      sinon.stub(Training, 'getAllMissingMandatoryTrainingCounts').returns(0);
    });

    it('should return updated worker records : Training.getAllRequiredCounts', async () => {
      const updateTrainingRecords = await Training.getAllRequiredCounts(establishmentId, workerRecords);

      expect(updateTrainingRecords[0]).to.have.property('trainingCount');
      expect(updateTrainingRecords[0]).to.have.property('expiredTrainingCount');
      expect(updateTrainingRecords[0]).to.have.property('expiringTrainingCount');
    });

    it('should return updated worker records with expiring training : Training.getAllRequiredCounts', async () => {
      workerTrainingRecords.training[0].expires = moment().add(4, 'day').format('YYYY-MM-DD');

      const updateTrainingRecords = await Training.getAllRequiredCounts(establishmentId, workerRecords);
      expect(updateTrainingRecords[0].expiringTrainingCount).to.equal(1);
    });

    it('should return updated worker records with blank training records : Training.getAllRequiredCounts', async () => {
      workerTrainingRecords.training = [];
      const updateTrainingRecords = await Training.getAllRequiredCounts(establishmentId, workerRecords);

      expect(updateTrainingRecords[0].trainingCount).to.equal(0);
    });

    const mockTrainings = {
      ...workerTrainingRecords,
      training: [
        {
          ...mockTraining,
          expires: moment().add(4, 'day').format('YYYY-MM-DD'),
        },
        {
          ...mockTraining,
          expires: moment().add(-1, 'day').format('YYYY-MM-DD'),
        },
        {
          ...mockTraining,
          expires: moment().add(365, 'day').format('YYYY-MM-DD'),
        },
        {
          ...mockTraining,
          expires: moment().add(-10, 'day').format('YYYY-MM-DD'),
        },
      ],
    };

    it('should count the expiringTrainingCount, expiredTrainingCount and missingMandatoryTrainingCount correctly', async () => {
      Training.fetch.restore();
      Training.getAllMissingMandatoryTrainingCounts.restore();

      sinon.stub(Training, 'fetch').returns(mockTrainings);
      sinon.stub(Training, 'getAllMissingMandatoryTrainingCounts').returns(5);

      const updateTrainingRecords = await Training.getAllRequiredCounts(establishmentId, workerRecords);

      expect(updateTrainingRecords[0]).to.deep.include({
        trainingCount: 4,
        expiringTrainingCount: 1,
        expiredTrainingCount: 2,
        missingMandatoryTrainingCount: 5,
      });
      expect(Training.getAllMissingMandatoryTrainingCounts).to.have.been.called;
    });

    it('should return expiringTrainingCount and expiredTrainingCount as 0 for worker that has TurnOffTrainingAlerts = true', async () => {
      Training.fetch.restore();
      sinon.stub(Training, 'fetch').returns(mockTrainings);

      const workerRecordsWithFlag = [{ ...workerRecords[0], turnOffTrainingAlerts: true }];

      const updateTrainingRecords = await Training.getAllRequiredCounts(establishmentId, workerRecordsWithFlag);

      expect(updateTrainingRecords[0]).to.deep.include({
        trainingCount: 4,
        expiringTrainingCount: 0,
        expiredTrainingCount: 0,
      });
    });

    it('should return missingMandatoryTrainingCount as 0 for worker that has TurnOffTrainingAlerts = true', async () => {
      Training.fetch.restore();
      sinon.stub(Training, 'fetch').returns({ training: [] });

      const workerRecordsWithFlag = [{ ...workerRecords[0], turnOffTrainingAlerts: true }];

      const updateTrainingRecords = await Training.getAllRequiredCounts(establishmentId, workerRecordsWithFlag);

      expect(updateTrainingRecords[0]).to.deep.include({
        trainingCount: 0,
        expiringTrainingCount: 0,
        expiredTrainingCount: 0,
        missingMandatoryTrainingCount: 0,
      });
      expect(Training.getAllMissingMandatoryTrainingCounts).not.to.have.been.called;
    });

    it('should exclude historical training records from expiredTrainingCount', async () => {
      const trainingRecordsWithHistory = {
        ...mockTrainings,
        training: mockTrainings.training.map((training, index) => ({
          ...training,
          isInHistory: index === 1,
        })),
      };

      Training.fetch.restore();
      sinon.stub(Training, 'fetch').returns(trainingRecordsWithHistory);

      const updateTrainingRecords = await Training.getAllRequiredCounts(establishmentId, workerRecords);

      expect(updateTrainingRecords[0]).to.deep.include({
        trainingCount: 4,
        expiringTrainingCount: 1,
        expiredTrainingCount: 1,
      });
    });

    it('should exclude historical training records from expiringTrainingCount', async () => {
      const trainingRecordsWithHistory = {
        ...mockTrainings,
        training: mockTrainings.training.map((training, index) => ({
          ...training,
          isInHistory: index === 0,
        })),
      };

      Training.fetch.restore();
      sinon.stub(Training, 'fetch').returns(trainingRecordsWithHistory);

      const updateTrainingRecords = await Training.getAllRequiredCounts(establishmentId, workerRecords);

      expect(updateTrainingRecords[0]).to.deep.include({
        trainingCount: 4,
        expiringTrainingCount: 0,
        expiredTrainingCount: 2,
      });
    });

    it('should not count expired or expiring training when all records are in history', async () => {
      const trainingRecordsWithHistory = {
        ...mockTrainings,
        training: mockTrainings.training.map((training) => ({
          ...training,
          isInHistory: true,
        })),
      };

      Training.fetch.restore();
      sinon.stub(Training, 'fetch').returns(trainingRecordsWithHistory);

      const updateTrainingRecords = await Training.getAllRequiredCounts(establishmentId, workerRecords);

      expect(updateTrainingRecords[0]).to.deep.include({
        trainingCount: 4,
        expiringTrainingCount: 0,
        expiredTrainingCount: 0,
      });
    });

    it('should count missing mandatory training for a category when only historical records exist', async () => {
      Training.fetch.returns({
        training: [{ ...mockTraining, isInHistory: true }],
      });

      const updatedWorkers = await Training.getAllRequiredCounts(establishmentId, [{ ...workerRecords[0] }], 14);

      expect(updatedWorkers[0].missingMandatoryTrainingCount).to.equal(1);
    });

    it('should not count missing mandatory training for a category when an active record exists', async () => {
      Training.fetch.returns({
        training: [{ ...mockTraining, isInHistory: false }],
      });

      const updatedWorkers = await Training.getAllRequiredCounts(establishmentId, [{ ...workerRecords[0] }], 14);

      expect(updatedWorkers[0].missingMandatoryTrainingCount).to.equal(0);
    });

    it('should not count missing mandatory training for a category when active and historical records exist', async () => {
      Training.fetch.returns({
        training: [
          { ...mockTraining, isInHistory: true },
          { ...mockTraining, isInHistory: false },
        ],
      });

      const updatedWorkers = await Training.getAllRequiredCounts(establishmentId, [{ ...workerRecords[0] }], 14);

      expect(updatedWorkers[0].missingMandatoryTrainingCount).to.equal(0);
    });

    it('should count missing mandatory training for a category when no records exist', async () => {
      Training.fetch.returns({ training: [] });

      const updatedWorkers = await Training.getAllRequiredCounts(establishmentId, [{ ...workerRecords[0] }], 14);

      expect(updatedWorkers[0].missingMandatoryTrainingCount).to.equal(1);
    });
  });

  describe('getAllMissingMandatoryTrainingCounts', () => {
    const worker = { ...workerRecords[0], turnOffTrainingAlerts: false };

    beforeEach(() => {
      sinon.stub(models.MandatoryTraining, 'findAll').resolves([{ trainingCategoryFK: 14 }]);
    });

    afterEach(() => {
      sinon.restore();
    });

    it('should return missing mandatory training count when there are no training records', async () => {
      const count = await Training.getAllMissingMandatoryTrainingCounts(establishmentId, worker, []);

      expect(count).to.equal(1);
    });

    it('should count mandatory training as missing when the record is in history', async () => {
      const trainingRecords = [{ ...mockTraining, isInHistory: true }];

      const count = await Training.getAllMissingMandatoryTrainingCounts(establishmentId, worker, trainingRecords);

      expect(count).to.equal(1);
    });

    it('should not count mandatory training as missing when an active record exists', async () => {
      const trainingRecords = [{ ...mockTraining, isInHistory: false }];

      const count = await Training.getAllMissingMandatoryTrainingCounts(establishmentId, worker, trainingRecords);

      expect(count).to.equal(0);
    });

    it('should count mandatory training as missing only once when multiple historical records exist', async () => {
      const trainingRecords = [
        { ...mockTraining, isInHistory: true },
        { ...mockTraining, isInHistory: true },
      ];

      const count = await Training.getAllMissingMandatoryTrainingCounts(establishmentId, worker, trainingRecords);

      expect(count).to.equal(1);
    });

    it('should not count mandatory training as missing when active and historical records exist in the same category', async () => {
      const trainingRecords = [
        { ...mockTraining, isInHistory: true },
        { ...mockTraining, isInHistory: false },
      ];

      const count = await Training.getAllMissingMandatoryTrainingCounts(establishmentId, worker, trainingRecords);

      expect(count).to.equal(0);
    });

    it('should count mandatory training as missing when an active record exists only in a different category', async () => {
      const trainingRecords = [
        { ...mockTraining, isInHistory: true },
        {
          ...mockTraining,
          trainingCategory: { id: 15 },
          isInHistory: false,
        },
      ];

      const count = await Training.getAllMissingMandatoryTrainingCounts(establishmentId, worker, trainingRecords);

      expect(count).to.equal(1);
    });

    it('should not count mandatory training as missing when an active record has expired', async () => {
      const trainingRecords = [
        {
          ...mockTraining,
          isInHistory: false,
          expires: moment().subtract(1, 'day').format('YYYY-MM-DD'),
        },
      ];

      const count = await Training.getAllMissingMandatoryTrainingCounts(establishmentId, worker, trainingRecords);

      expect(count).to.equal(0);
    });

    it('should return 0 when training alerts are turned off', async () => {
      const workerWithAlertsOff = {
        ...worker,
        turnOffTrainingAlerts: true,
      };

      const trainingRecords = [{ ...mockTraining, isInHistory: true }];

      const count = await Training.getAllMissingMandatoryTrainingCounts(
        establishmentId,
        workerWithAlertsOff,
        trainingRecords,
      );

      expect(count).to.equal(0);
      expect(models.MandatoryTraining.findAll).not.to.have.been.called;
    });
  });

  describe('getWorkersMissingTraining', () => {
    let workerFindAllStub;

    beforeEach(() => {
      workerFindAllStub = sinon.stub(models.worker, 'findAll').resolves([]);
    });

    afterEach(() => {
      sinon.restore();
    });

    it('should only match active training records when checking for missing mandatory training', async () => {
      await Training.getWorkersMissingTraining(establishmentId, [9718]);

      expect(workerFindAllStub.calledOnce).to.equal(true);

      const query = workerFindAllStub.firstCall.args[0];

      const trainingJoin = query.include[0].include[0].include[0].include[0].on;

      expect(trainingJoin.col3).to.deep.equal(
        models.sequelize.where(
          models.sequelize.col('mainJob.MandatoryTraining.workerTrainingCategories.workerTraining.IsInHistory'),
          '=',
          false,
        ),
      );
    });
  });

  describe('updateHistory', () => {
    let training;
    let updateStub;
    const trainingUid = mockTraining.uid;
    const updatedBy = 'User1';

    beforeEach(() => {
      training = new Training(establishmentId, workerUid);
      training._uid = trainingUid;
      updateStub = sinon.stub(models.workerTraining, 'update').resolves([1]);
    });

    afterEach(() => {
      sinon.restore();
    });

    it('should move a training record to history', async () => {
      await training.updateHistory(true, updatedBy);

      expect(training.isInHistory).to.equal(true);
    });

    it('should move a training record back to active', async () => {
      training._isInHistory = true;

      await training.updateHistory(false, updatedBy);

      expect(training.isInHistory).to.equal(false);
    });

    it('should update only the history flag and audit fields in the database', async () => {
      await training.updateHistory(true, updatedBy);

      expect(updateStub.calledOnce).to.equal(true);

      const [updatedValues, options] = updateStub.firstCall.args;

      expect(updatedValues.updated).to.be.instanceOf(Date);

      expect(updatedValues).to.deep.equal({
        isInHistory: true,
        updated: updatedValues.updated,
        updatedBy: 'user1',
      });

      expect(options).to.deep.equal({
        where: { uid: trainingUid },
        transaction: null,
      });
    });
  });

  describe('fetch', () => {
    afterEach(() => {
      sinon.restore();
    });

    describe('DB call', () => {
      it('should make database call without where clause when no categoryId', async () => {
        const workerTrainingFindAll = sinon.stub(models.workerTraining, 'findAll').resolves([]);
        await Training.fetch(establishmentId, workerUid);

        expect(workerTrainingFindAll.args[0][0]).to.deep.equal({
          include: [
            {
              model: models.worker,
              as: 'worker',
              attributes: ['id', 'uid', 'turnOffTrainingAlerts'],
              where: {
                uid: workerUid,
              },
            },
            {
              model: models.workerTrainingCategories,
              as: 'category',
              attributes: ['id', 'category'],
            },
            {
              model: models.trainingCertificates,
              as: 'trainingCertificates',
              attributes: ['uid', 'filename', 'uploadDate'],
            },
            {
              model: models.trainingProvider,
              as: 'trainingProvider',
              attributes: ['id', 'name', 'isOther'],
            },
          ],
          order: [['updated', 'DESC']],
        });
      });

      it('should make database call with where clause when categoryId provided', async () => {
        const categoryId = 12;
        const workerTrainingFindAll = sinon.stub(models.workerTraining, 'findAll').resolves([]);
        await Training.fetch(establishmentId, workerUid, categoryId);

        expect(workerTrainingFindAll.args[0][0]).to.deep.equal({
          include: [
            {
              model: models.worker,
              as: 'worker',
              attributes: ['id', 'uid', 'turnOffTrainingAlerts'],
              where: {
                uid: workerUid,
              },
            },
            {
              model: models.workerTrainingCategories,
              as: 'category',
              attributes: ['id', 'category'],
            },
            {
              model: models.trainingCertificates,
              as: 'trainingCertificates',
              attributes: ['uid', 'filename', 'uploadDate'],
            },
            {
              model: models.trainingProvider,
              as: 'trainingProvider',
              attributes: ['id', 'name', 'isOther'],
            },
          ],
          order: [['updated', 'DESC']],
          where: {
            categoryFk: categoryId,
          },
        });
      });
    });

    it('should return formatted version of training record from database', async () => {
      const trainingRecordFromDatabase = mockTrainingRecordFromDatabase();

      const formattedTrainingRecord = {
        uid: 'abc123',
        trainingCategory: {
          id: 'def456',
          category: 'Test Category',
        },
        trainingCertificates: [
          {
            uid: 'ghi789',
            filename: 'certificate.pdf',
            uploadDate: '2024-01-03T00:00:00.000Z',
          },
        ],
        title: 'Title',
        accredited: undefined,
        completed: '2023-12-03',
        expires: '2024-12-03',
        notes: undefined,
        created: '2023-12-03T00:00:00.000Z',
        updated: '2023-12-04T00:00:00.000Z',
        updatedBy: 'user1',
        doesNotExpire: false,
        isInHistory: false,
        isMatchedToTrainingCourse: true,
      };

      sinon.stub(models.workerTraining, 'findAll').resolves([trainingRecordFromDatabase]);
      const res = await Training.fetch(establishmentId, workerUid);

      expect(res.training[0]).to.deep.equal(formattedTrainingRecord);
    });

    it('should return isInHistory as true for a historical training record', async () => {
      const trainingRecordFromDatabase = {
        ...mockTrainingRecordFromDatabase(),
        isInHistory: true,
      };

      sinon.stub(models.workerTraining, 'findAll').resolves([trainingRecordFromDatabase]);

      const res = await Training.fetch(establishmentId, workerUid);

      expect(res.training[0].isInHistory).to.equal(true);
    });

    it('should return both active and historical training records', async () => {
      const activeTrainingRecord = {
        ...mockTrainingRecordFromDatabase(),
        isInHistory: false,
      };

      const historicalTrainingRecord = {
        ...mockTrainingRecordFromDatabase(),
        isInHistory: true,
      };

      sinon.stub(models.workerTraining, 'findAll').resolves([activeTrainingRecord, historicalTrainingRecord]);

      const res = await Training.fetch(establishmentId, workerUid);

      expect(res.count).to.equal(2);
      expect(res.training[0].isInHistory).to.equal(false);
      expect(res.training[1].isInHistory).to.equal(true);
    });

    it('should return count as length of training records array when no records', async () => {
      sinon.stub(models.workerTraining, 'findAll').resolves([]);
      const res = await Training.fetch(establishmentId, workerUid);

      expect(res.count).to.equal(0);
    });

    it('should return count as length of training records array when 2 records', async () => {
      sinon
        .stub(models.workerTraining, 'findAll')
        .resolves([mockTrainingRecordFromDatabase(), mockTrainingRecordFromDatabase()]);
      const res = await Training.fetch(establishmentId, workerUid);

      expect(res.count).to.equal(2);
    });

    it('should return trainingCertificates as empty array and count as 0 when no certificate records returned from database (empty array)', async () => {
      const trainingRecordFromDatabase = mockTrainingRecordFromDatabase();
      trainingRecordFromDatabase.trainingCertificates = [];

      sinon.stub(models.workerTraining, 'findAll').resolves([trainingRecordFromDatabase]);
      const res = await Training.fetch(establishmentId, workerUid);

      expect(res.training[0].trainingCertificates).to.deep.equal([]);
    });

    it('should not return trainingCertificates when no certificate records returned from database (null)', async () => {
      const trainingRecordFromDatabase = mockTrainingRecordFromDatabase();
      trainingRecordFromDatabase.trainingCertificates = null;

      sinon.stub(models.workerTraining, 'findAll').resolves([trainingRecordFromDatabase]);
      const res = await Training.fetch(establishmentId, workerUid);

      expect(res.training[0].trainingCertificates).to.deep.equal(undefined);
    });

    it('should not return trainingCertificates when no certificate records returned from database (null)', async () => {
      const trainingRecordFromDatabase = mockTrainingRecordFromDatabase();
      trainingRecordFromDatabase.trainingCertificates = null;

      sinon.stub(models.workerTraining, 'findAll').resolves([trainingRecordFromDatabase]);
      const res = await Training.fetch(establishmentId, workerUid);

      expect(res.training[0].trainingCertificates).to.deep.equal(undefined);
    });

    it('should set lastUpdated as updated of record in ISO format when single training record', async () => {
      const trainingRecordFromDatabase = mockTrainingRecordFromDatabase();
      trainingRecordFromDatabase.updated = new Date('2024-04-02');

      sinon.stub(models.workerTraining, 'findAll').resolves([trainingRecordFromDatabase]);
      const res = await Training.fetch(establishmentId, workerUid);

      expect(res.lastUpdated).to.equal('2024-04-02T00:00:00.000Z');
    });

    it('should set lastUpdated as updated of record with latest updated in ISO format when several training records', async () => {
      const trainingRecord1 = mockTrainingRecordFromDatabase();
      trainingRecord1.updated = new Date('2024-04-02');

      const trainingRecord2 = mockTrainingRecordFromDatabase();
      trainingRecord2.updated = new Date('2024-06-02');

      const trainingRecord3 = mockTrainingRecordFromDatabase();
      trainingRecord3.updated = new Date('2024-02-02');

      sinon.stub(models.workerTraining, 'findAll').resolves([trainingRecord1, trainingRecord2, trainingRecord3]);
      const res = await Training.fetch(establishmentId, workerUid);

      expect(res.lastUpdated).to.equal('2024-06-02T00:00:00.000Z');
    });

    it('should set lastUpdated as undefined when no training records', async () => {
      sinon.stub(models.workerTraining, 'findAll').resolves([]);
      const res = await Training.fetch(establishmentId, workerUid);

      expect(res.lastUpdated).to.equal(undefined);
    });
  });
});

const mockTrainingRecordFromDatabase = () => {
  return {
    uid: 'abc123',
    category: {
      id: 'def456',
      category: 'Test Category',
    },
    trainingCertificates: [
      {
        uid: 'ghi789',
        filename: 'certificate.pdf',
        uploadDate: new Date('2024-01-03'),
      },
    ],
    title: 'Title',
    accredited: false,
    completed: new Date('2023-12-03'),
    expires: new Date('2024-12-03'),
    doesNotExpire: false,
    isInHistory: false,
    notes: null,
    created: new Date('2023-12-03'),
    updated: new Date('2023-12-04'),
    updatedBy: 'user1',
    trainingCourseFK: 1,
  };
};

const expect = require('chai').expect;
const sandbox = require('sinon').createSandbox();

const trainingRoute = require('../../../routes/establishments/training/index.js');
const Training = require('../../../models/classes/training').Training;
const MandatoryTraining = require('../../../models/classes/mandatoryTraining').MandatoryTraining;

let establishmentId = 123;

function createWorkerTrainingRecord(hasTraining) {
  if (hasTraining) {
    return {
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
          created: '2019-11-07T03:41:55.870Z',
          updated: '2019-11-07T03:41:55.870Z',
          updatedBy: 'uname70',
        },
      ],
    };
  }
  return {
    workerUid: '59b6b514-89e0-4248-a62a-bbe721aab8ef',
    count: 0,
    lastUpdated: '2019-11-07T03:41:55.870Z',
    training: [],
  };
}

const mandatoryTrainingRecords = [
  {
    id: 204,
    establishmentFK: 479,
    trainingCategoryFK: 4,
    jobFK: 1,
    created: new Date('2020-04-30T12:43:43.106Z'),
    updated: new Date('2020-04-30T12:43:43.106Z'),
    createdBy: '4b1a6e5e-c45e-49d6-8580-616fdbe9ae80',
    updatedBy: '4b1a6e5e-c45e-49d6-8580-616fdbe9ae80',
    workerTrainingCategories: {
      id: 4,
      category: 'Autism',
    },
  },
  {
    id: 101,
    establishmentFK: 479,
    trainingCategoryFK: 14,
    jobFK: 1,
    created: new Date('2020-04-30T12:43:43.106Z'),
    updated: new Date('2020-04-30T12:43:43.106Z'),
    createdBy: '4b1a6e5e-c45e-49d6-8580-616fdbe9ae80',
    updatedBy: '4b1a6e5e-c45e-49d6-8580-616fdbe9ae80',
    workerTrainingCategories: {
      id: 14,
      category: 'Emergency Aid awareness',
    },
  },
];

describe('training route', () => {
  describe('addMissingMandatoryTrainingToAllTraining', () => {
    describe('normal stubs', () => {
      afterEach(function () {
        sandbox.restore();
      });

      it('should return updated training record with missing Mandatory training', async () => {
        let workerTrainingRecord = createWorkerTrainingRecord(true);
        sandbox.stub(MandatoryTraining, 'fetchMandatoryTrainingForWorker').callsFake(() => {
          return mandatoryTrainingRecords;
        });
        sandbox.stub(Training, 'fetch').callsFake(() => {
          return workerTrainingRecord;
        });
        const updateStatus = (status) => {
          expect(status).to.deep.equal(200);
        };
        const updateJson = (json) => {
          expect(typeof json).to.deep.equal('object');
          expect(json.training[0].uid).to.equal(mandatoryTrainingRecords[0].id);
          expect(json.training[1].uid).to.not.equal(mandatoryTrainingRecords[1].id);
        };
        await trainingRoute.getTrainingListWithMissingMandatoryTraining(
          {
            establishmentId: establishmentId,
            username: 'test123',
            params: {
              workerId: workerTrainingRecord.workerUid,
            },
            body: {
              establishmentId: establishmentId,
            },
            headers: {
              'x-override-put-return-all': false,
            },
          },
          { status: updateStatus, json: updateJson, send: updateJson },
        );
      });

      it('should fail as username doesnt exist', async () => {
        let workerTrainingRecord = createWorkerTrainingRecord(true);
        sandbox.stub(MandatoryTraining, 'fetchMandatoryTrainingForWorker').callsFake(() => {
          return mandatoryTrainingRecords;
        });
        sandbox.stub(Training, 'fetch').callsFake(() => {
          return workerTrainingRecord;
        });
        const updateStatus = (status) => {
          expect(status).to.deep.equal(500);
        };
        const updateJson = (json) => {
          expect(typeof json).to.deep.equal('object');
          expect(json.training[0].uid).to.equal(mandatoryTrainingRecords[0].id);
          expect(json.training[1].uid).to.not.equal(mandatoryTrainingRecords[1].id);
        };
        const updateSend = (string) => {
          expect(typeof string).to.deep.equal('string');
          expect(string).to.include('Failed to get Training Records for Worker');
        };

        await trainingRoute.getTrainingListWithMissingMandatoryTraining(
          {
            establishmentId: establishmentId,
            username: 'test123',
            params: {
              workerId: 123456,
            },
            body: {
              establishmentId: establishmentId,
            },
            headers: {
              'x-override-put-return-all': false,
            },
          },
          { status: updateStatus, json: updateJson, send: updateSend },
        );
      });
    });

    describe('No mandatory Training stubs', () => {
      afterEach(function () {
        sandbox.restore();
      });

      it('should return no missing training', async () => {
        let workerTrainingRecord = createWorkerTrainingRecord(true);
        sandbox.stub(MandatoryTraining, 'fetchMandatoryTrainingForWorker').callsFake(() => {
          return [];
        });
        sandbox.stub(Training, 'fetch').callsFake(() => {
          return workerTrainingRecord;
        });

        const updateStatus = (status) => {
          expect(status).to.deep.equal(200);
        };
        const updateJson = (json) => {
          expect(typeof json).to.equal('object');
          expect(json.training[0].uid).to.equal(workerTrainingRecord.training[0].uid);
        };
        await trainingRoute.getTrainingListWithMissingMandatoryTraining(
          {
            establishmentId: establishmentId,
            username: 'test123',
            params: {
              workerId: workerTrainingRecord.workerUid,
            },
            body: {
              establishmentId: establishmentId,
            },
            headers: {
              'x-override-put-return-all': false,
            },
          },
          { status: updateStatus, json: updateJson, send: updateJson },
        );
      });
    });
    describe('No Training stubs', () => {
      afterEach(function () {
        sandbox.restore();
      });

      it('should return only missing training', async () => {
        let workerTrainingRecord = createWorkerTrainingRecord(false);
        sandbox.stub(MandatoryTraining, 'fetchMandatoryTrainingForWorker').callsFake(() => {
          return mandatoryTrainingRecords;
        });
        sandbox.stub(Training, 'fetch').callsFake(() => {
          return workerTrainingRecord;
        });
        const updateStatus = (status) => {
          expect(status).to.deep.equal(200);
        };
        const updateJson = (json) => {
          expect(typeof json).to.deep.equal('object');
          expect(json.count).to.equal(0);
          expect(json.training.length).to.equal(2);
        };
        await trainingRoute.getTrainingListWithMissingMandatoryTraining(
          {
            establishmentId: establishmentId,
            username: 'test123',
            params: {
              workerId: workerTrainingRecord.workerUid,
            },
            body: {
              establishmentId: establishmentId,
            },
            headers: {
              'x-override-put-return-all': false,
            },
          },
          { status: updateStatus, json: updateJson, send: updateJson },
        );
      });
    });

    describe('updateTrainingHistory', () => {
      afterEach(() => {
        sandbox.restore();
      });

      it('should successfully move a training record to history', async () => {
        const trainingRecord = createWorkerTrainingRecord(true);
        const training = trainingRecord.training[0];

        const req = {
          establishmentId: establishmentId,
          username: 'test123',
          params: {
            workerId: trainingRecord.workerUid,
            trainingUid: training.uid,
          },
          body: {
            isInHistory: true,
          },
        };

        const res = {
          status: sandbox.stub().returnsThis(),
          json: sandbox.stub(),
          send: sandbox.stub(),
        };

        sandbox.stub(Training.prototype, 'restore').resolves(true);
        const updateHistoryStub = sandbox.stub(Training.prototype, 'updateHistory').resolves(true);

        const updatedTraining = { ...training, isInHistory: true };
        sandbox.stub(Training.prototype, 'toJSON').returns(updatedTraining);

        await trainingRoute.updateTrainingHistory(req, res);

        expect(updateHistoryStub.calledOnceWithExactly(true, 'test123')).to.equal(true);
        expect(res.status.calledWith(200)).to.equal(true);
        expect(res.json.calledWith(updatedTraining)).to.equal(true);
      });

      it('should return 400 when isInHistory is not a boolean', async () => {
        const req = {
          body: {
            isInHistory: 'true',
          },
          params: {},
        };

        const res = {
          status: sandbox.stub().returnsThis(),
          send: sandbox.stub(),
        };

        const updateHistoryStub = sandbox.stub(Training.prototype, 'updateHistory');

        await trainingRoute.updateTrainingHistory(req, res);

        expect(res.status.calledWith(400)).to.equal(true);
        expect(res.send.calledWith('Unexpected Input.')).to.equal(true);
        expect(updateHistoryStub.called).to.equal(false);
      });

      it('should return 404 when the training record does not exist', async () => {
        const trainingRecord = createWorkerTrainingRecord(true);

        const req = {
          establishmentId: establishmentId,
          username: 'test123',
          params: {
            workerId: trainingRecord.workerUid,
            trainingUid: trainingRecord.training[0].uid,
          },
          body: {
            isInHistory: true,
          },
        };

        const res = {
          status: sandbox.stub().returnsThis(),
          send: sandbox.stub(),
        };

        sandbox.stub(Training.prototype, 'restore').resolves(false);
        const updateHistoryStub = sandbox.stub(Training.prototype, 'updateHistory');

        await trainingRoute.updateTrainingHistory(req, res);

        expect(res.status.calledWith(404)).to.equal(true);
        expect(res.send.calledWith('Not Found')).to.equal(true);
        expect(updateHistoryStub.called).to.equal(false);
      });
    });
  });
});

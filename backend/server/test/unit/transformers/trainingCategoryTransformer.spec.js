const expect = require('chai').expect;
const { cloneDeep } = require('lodash');
const sinon = require('sinon');

const {
  transformTrainingCategoriesWithMandatoryTraining,
} = require('../../../transformers/trainingCategoryTransformer');
const { mockEstablishment, mockTrainingCategories, expected } = require('./mockdata');

describe('transformTrainingCategoriesWithMandatoryTraining', () => {
  let clock;
  before(() => {
    clock = sinon.useFakeTimers({ now: 1775043296000 }); // '01 April 2026, 12:34'
  });
  after(() => {
    clock.restore();
  });

  it('should extract the existing training records and add missing mandatory trainings for each category', async () => {
    const actual = transformTrainingCategoriesWithMandatoryTraining(mockEstablishment, mockTrainingCategories);
    expect(actual).to.deep.equal(expected);

    // assert that a missing mandatory training is added for Anna Smith
    expect(actual.at(-1).training.length).to.equal(2);
    expect(actual.at(-1).training).to.deep.include({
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
    });
  });

  it('should not add a missing mandatory training if worker has turnOffTrainingAlerts = true ', async () => {
    const amendedMockEstablishment = cloneDeep(mockEstablishment);
    amendedMockEstablishment.workers[0].turnOffTrainingAlerts = true;

    const actual = transformTrainingCategoriesWithMandatoryTraining(amendedMockEstablishment, mockTrainingCategories);

    // assert that it does not add a missing mandatory training for Anna Smith, who has turnOffTrainingAlerts = true
    expect(actual.at(-1).training.length).to.equal(1);
    expect(actual.at(-1).training).not.to.deep.include({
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
    });
  });

  it('should treat "Expired" / "Expiring" trainings as "OK" if worker has turnOffTrainingAlerts = true', async () => {
    const amendedMockEstablishment = cloneDeep(mockEstablishment);
    amendedMockEstablishment.workers[0].turnOffTrainingAlerts = true;

    const actual = transformTrainingCategoriesWithMandatoryTraining(amendedMockEstablishment, mockTrainingCategories);

    expect(actual.at(0).training.length).to.equal(3);

    expect(actual.at(0).training).to.deep.include({
      id: 79958,
      uid: '36b0fd3f-3f29-47fe-b18a-118606cce5d1',
      title: 'Activity provision, wellbeing 1',
      expires: '2025-05-01',
      status: 'OK', // expired but treat as OK
      worker: {
        id: 10197,
        uid: 'ba05dd3e-4706-43c4-a5ba-cf4726b4f293',
        NameOrIdValue: 'Anna Smith',
        mainJob: {
          id: 10,
          title: 'Care worker',
        },
      },
    });

    expect(actual.at(0).training).to.deep.include({
      id: 79960,
      uid: 'a60690f2-967d-4dd5-b743-7caf4a69f416',
      title: 'Activity provision, wellbeing 2',
      expires: '2026-05-01',
      status: 'OK', // expires soon but treat as OK
      worker: {
        id: 10197,
        uid: 'ba05dd3e-4706-43c4-a5ba-cf4726b4f293',
        NameOrIdValue: 'Anna Smith',
        mainJob: {
          id: 10,
          title: 'Care worker',
        },
      },
    });
  });

  it('should treat an expired training record as OK if isInHistory is true', async () => {
    const amendedMockEstablishment = cloneDeep(mockEstablishment);

    const expiredTraining = amendedMockEstablishment.workers[0].workerTraining.find(
      (training) => training.id === 79958,
    );

    expiredTraining.isInHistory = true;

    const actual = transformTrainingCategoriesWithMandatoryTraining(amendedMockEstablishment, mockTrainingCategories);

    expect(actual.at(0).training.length).to.equal(3);

    expect(actual.at(0).training).to.deep.include({
      id: 79958,
      uid: '36b0fd3f-3f29-47fe-b18a-118606cce5d1',
      title: 'Activity provision, wellbeing 1',
      expires: '2025-05-01',
      status: 'OK',
      worker: {
        id: 10197,
        uid: 'ba05dd3e-4706-43c4-a5ba-cf4726b4f293',
        NameOrIdValue: 'Anna Smith',
        mainJob: {
          id: 10,
          title: 'Care worker',
        },
      },
    });
  });

  it('should treat an expiring training record as OK if isInHistory is true', async () => {
    const amendedMockEstablishment = cloneDeep(mockEstablishment);

    const expiringTraining = amendedMockEstablishment.workers[0].workerTraining.find(
      (training) => training.id === 79960,
    );

    expiringTraining.isInHistory = true;

    const actual = transformTrainingCategoriesWithMandatoryTraining(amendedMockEstablishment, mockTrainingCategories);

    expect(actual.at(0).training.length).to.equal(3);

    expect(actual.at(0).training).to.deep.include({
      id: 79960,
      uid: 'a60690f2-967d-4dd5-b743-7caf4a69f416',
      title: 'Activity provision, wellbeing 2',
      expires: '2026-05-01',
      status: 'OK',
      worker: {
        id: 10197,
        uid: 'ba05dd3e-4706-43c4-a5ba-cf4726b4f293',
        NameOrIdValue: 'Anna Smith',
        mainJob: {
          id: 10,
          title: 'Care worker',
        },
      },
    });
  });

  it('should add missing mandatory training when all records in a mandatory category are in history', async () => {
    const amendedMockEstablishment = cloneDeep(mockEstablishment);

    const worker = amendedMockEstablishment.workers[0];

    worker.workerTraining
      .filter((training) => [79958, 79960].includes(training.id))
      .forEach((training) => {
        training.isInHistory = true;
      });

    const actual = transformTrainingCategoriesWithMandatoryTraining(amendedMockEstablishment, mockTrainingCategories);

    const trainingRecords = actual.at(0).training;

    const missingRecords = trainingRecords.filter((training) => training.missing && training.worker.id === worker.id);

    expect(trainingRecords.length).to.equal(4);
    expect(missingRecords.length).to.equal(1);
    expect(missingRecords[0].status).to.equal('Missing');
  });

  it('should not add missing mandatory training when an active record exists in the same category', async () => {
    const amendedMockEstablishment = cloneDeep(mockEstablishment);

    const worker = amendedMockEstablishment.workers[0];

    worker.workerTraining.find((training) => training.id === 79958).isInHistory = true;

    worker.workerTraining.find((training) => training.id === 79960).isInHistory = false;

    const actual = transformTrainingCategoriesWithMandatoryTraining(amendedMockEstablishment, mockTrainingCategories);

    const missingRecords = actual
      .at(0)
      .training.filter((training) => training.missing && training.worker.id === worker.id);

    expect(actual.at(0).training.length).to.equal(3);
    expect(missingRecords.length).to.equal(0);
  });

  it('should not add missing mandatory training for historical records when training alerts are turned off', async () => {
    const amendedMockEstablishment = cloneDeep(mockEstablishment);

    const worker = amendedMockEstablishment.workers[0];

    worker.turnOffTrainingAlerts = true;

    worker.workerTraining
      .filter((training) => [79958, 79960].includes(training.id))
      .forEach((training) => {
        training.isInHistory = true;
      });

    const actual = transformTrainingCategoriesWithMandatoryTraining(amendedMockEstablishment, mockTrainingCategories);

    const missingRecords = actual
      .at(0)
      .training.filter((training) => training.missing && training.worker.id === worker.id);

    expect(actual.at(0).training.length).to.equal(3);
    expect(missingRecords.length).to.equal(0);
  });
});

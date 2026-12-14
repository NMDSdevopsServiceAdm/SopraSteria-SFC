const expect = require('chai').expect;
const { cloneDeep } = require('lodash');

const {
  transformTrainingCategoriesWithMandatoryTraining,
} = require('../../../transformers/trainingCategoryTransformer');
const { mockEstablishment, mockTrainingCategories, expected } = require('./mockdata');

describe.only('transformTrainingCategoriesWithMandatoryTraining', () => {
  it('should extract the existing training records and add missing mandatory trainings for each category', async () => {
    const actual = transformTrainingCategoriesWithMandatoryTraining(mockEstablishment, mockTrainingCategories);
    expect(actual).to.deep.equal(expected);

    // assert that a missing mandatory training is added for Anna Smith
    expect(actual.at(-1).training.length).to.equal(2);
    expect(actual.at(-1).training).to.deep.include({
      id: 115466,
      missing: true,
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
});

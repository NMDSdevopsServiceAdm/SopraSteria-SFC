const { checkTrainingRecordExpiryStatus } = require('../utils/trainingAndQualificationsUtils');

const transformTrainingCategories = function (givenCategories) {
  return givenCategories.map((thisCategory) => {
    return {
      id: thisCategory.id,
      seq: thisCategory.seq,
      category: thisCategory.category,
      trainingCategoryGroup: thisCategory.trainingCategoryGroup,
    };
  });
};

const transformTrainingCategoriesWithMandatoryTraining = function (establishment, trainingCategories) {
  const expiresSoonAlertDate = establishment.expiresSoonAlertDate;

  const missingMandatoryTrainingsAdded = trainingCategories.map((trainingCategory) => {
    let trainingInThisCategory = [];

    establishment.workers.forEach((worker) => {
      const workerTraining = worker.workerTraining
        .filter((workerTraining) => {
          return workerTraining.categoryFk == trainingCategory.id;
        })
        .map((workerTraining) => {
          const status = worker.turnOffTrainingAlerts
            ? 'OK'
            : checkTrainingRecordExpiryStatus(workerTraining, expiresSoonAlertDate);

          return {
            id: workerTraining.id,
            uid: workerTraining.uid,
            title: workerTraining.title,
            status,
            expires: workerTraining.expires,
            worker: {
              id: worker.id,
              uid: worker.uid,
              NameOrIdValue: worker.NameOrIdValue,
              mainJob: {
                id: worker.mainJob.id,
                title: worker.mainJob.title,
              },
              turnOffTrainingAlerts: worker.turnOffTrainingAlerts,
            },
          };
        });

      trainingInThisCategory = trainingInThisCategory.concat(workerTraining);

      const hasMandatoryTrainingInThisCategory = trainingCategory.MandatoryTraining?.length > 0;

      if (!hasMandatoryTrainingInThisCategory || worker.turnOffTrainingAlerts) {
        return;
      }

      const missingMandatoryTrainingCategory = trainingCategory.MandatoryTraining.find((mandatoryTraining) => {
        const categoryIdMatch = worker.mainJob?.id === mandatoryTraining?.jobFK;
        if (!categoryIdMatch) {
          return false;
        }
        const workerHasTrainingForThisCategory = worker?.workerTraining.some(
          (workerTraining) => workerTraining.categoryFk === mandatoryTraining.trainingCategoryFK,
        );

        if (workerHasTrainingForThisCategory) {
          return false;
        }

        return true;
      });

      if (missingMandatoryTrainingCategory) {
        const missingTraining = {
          id: missingMandatoryTrainingCategory.id,
          status: 'Missing',
          missing: true,
          worker: {
            id: worker.id,
            uid: worker.uid,
            NameOrIdValue: worker.NameOrIdValue,
            mainJob: {
              id: worker.mainJob.id,
              title: worker.mainJob.title,
            },
          },
        };
        trainingInThisCategory = trainingInThisCategory.concat(missingTraining);
      }
    });

    return {
      id: trainingCategory.id,
      seq: trainingCategory.seq,
      category: trainingCategory.category,
      training: trainingInThisCategory,
      isMandatory: trainingCategory?.MandatoryTraining?.length > 0,
    };
  });

  return missingMandatoryTrainingsAdded.filter((trainingCategory) => {
    return trainingCategory.training.length > 0;
  });
};

const transformWorkersWithMissingMandatoryTraining = (workers) => {
  const formattedTraining = workers.map((worker) => {
    return {
      name: worker.NameOrIdValue,
      uid: worker.uid,
      missingTraining: worker.mainJob.MandatoryTraining.map((training) => {
        return {
          category: training.workerTrainingCategories.get('category'),
          id: training.workerTrainingCategories.get('id'),
        };
      }),
    };
  });
  return formattedTraining;
};

module.exports.transformTrainingCategories = transformTrainingCategories;
module.exports.transformTrainingCategoriesWithMandatoryTraining = transformTrainingCategoriesWithMandatoryTraining;
module.exports.transformWorkersWithMissingMandatoryTraining = transformWorkersWithMissingMandatoryTraining;

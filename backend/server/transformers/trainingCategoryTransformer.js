const {
  checkTrainingRecordExpiryStatus,
  StatusForFrontend: Status,
} = require('../utils/trainingAndQualificationsUtils');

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

  const trainingsGroupedByCategory = trainingCategories.map((trainingCategory) => {
    const trainingsInThisCategory = establishment.workers.flatMap((worker) =>
      extractWorkerTrainingsInThisCategory(worker, trainingCategory, expiresSoonAlertDate),
    );

    return {
      id: trainingCategory.id,
      seq: trainingCategory.seq,
      category: trainingCategory.category,
      training: trainingsInThisCategory,
      isMandatory: trainingCategory?.MandatoryTraining?.length > 0,
    };
  });

  return trainingsGroupedByCategory.filter((trainingCategory) => {
    return trainingCategory.training.length > 0;
  });
};

const extractWorkerData = (worker) => {
  return {
    id: worker.id,
    uid: worker.uid,
    NameOrIdValue: worker.NameOrIdValue,
    mainJob: {
      id: worker.mainJob.id,
      title: worker.mainJob.title,
    },
  };
};

const extractWorkerTrainingsInThisCategory = (worker, trainingCategory, expiresSoonAlertDate) => {
  const workerData = extractWorkerData(worker);

  const trainingsInThisCategory = worker.workerTraining.filter((workerTraining) => {
    return workerTraining.categoryFk == trainingCategory.id;
  });

  const workerTrainings = trainingsInThisCategory.map((workerTraining) => {
    const status =
      worker.turnOffTrainingAlerts || workerTraining.isInHistory
        ? Status.OK
        : checkTrainingRecordExpiryStatus(workerTraining, expiresSoonAlertDate);

    return {
      id: workerTraining.id,
      uid: workerTraining.uid,
      title: workerTraining.title,
      status,
      expires: workerTraining.expires,
      worker: workerData,
    };
  });

  if (worker.turnOffTrainingAlerts) {
    return workerTrainings;
  }

  const mandatoryForThisRole = trainingCategory.MandatoryTraining?.find(
    (mandatoryTraining) => worker.mainJob?.id === mandatoryTraining?.jobFK,
  );

  // Only active records satisfy mandatory training requirements.
  const hasActiveTraining = trainingsInThisCategory.some((training) => !training.isInHistory);

  if (mandatoryForThisRole && !hasActiveTraining) {
    const missingTraining = {
      id: mandatoryForThisRole.id,
      status: Status.MISSING,
      missing: true,
      worker: workerData,
    };

    return [...workerTrainings, missingTraining];
  }

  return workerTrainings;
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

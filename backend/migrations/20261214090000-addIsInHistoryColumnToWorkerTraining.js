'use strict';

const workerTrainingTable = {
  tableName: 'WorkerTraining',
  schema: 'cqc',
};

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    return queryInterface.addColumn(workerTrainingTable, 'IsInHistory', {
      type: Sequelize.DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    });
  },

  async down(queryInterface) {
    return queryInterface.removeColumn(workerTrainingTable, 'IsInHistory');
  },
};

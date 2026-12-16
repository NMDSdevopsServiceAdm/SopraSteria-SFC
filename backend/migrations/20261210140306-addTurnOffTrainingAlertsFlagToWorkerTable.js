'use strict';

const workerTable = {
  tableName: 'Worker',
  schema: 'cqc',
};

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    return queryInterface.addColumn(workerTable, 'TurnOffTrainingAlerts', {
      type: Sequelize.DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    });
  },

  async down(queryInterface) {
    return queryInterface.removeColumn(workerTable, 'TurnOffTrainingAlerts');
  },
};

const expect = require('chai').expect;
const sinon = require('sinon');

const turnOffTrainingAlertsPropertyClass =
  require('../../../../../../models/classes/worker/properties/turnOffTrainingAlertsProperty').TurnOffTrainingAlertsProperty;

describe('TurnOffTrainingAlertsProperty', () => {
  afterEach(() => {
    sinon.restore();
  });

  describe('restoreFromJson()', () => {
    it('should set turnOffTrainingAlerts to true if longTermAbsence is given and turnOffTrainingAlerts is true', async () => {
      const property = new turnOffTrainingAlertsPropertyClass();
      const document = {
        longTermAbsence: 'Maternity leave',
        turnOffTrainingAlerts: true,
      };

      await property.restoreFromJson(document);
      expect(property.property).to.deep.equal(true);
    });

    it('should set turnOffTrainingAlerts to false if longTermAbsence is given and turnOffTrainingAlerts is false', async () => {
      const property = new turnOffTrainingAlertsPropertyClass();
      const document = {
        longTermAbsence: 'Maternity leave',
        turnOffTrainingAlerts: false,
      };

      await property.restoreFromJson(document);
      expect(property.property).to.deep.equal(false);
    });

    it('should set turnOffTrainingAlerts to false if longTermAbsence is given and turnOffTrainingAlerts is undefined', async () => {
      const property = new turnOffTrainingAlertsPropertyClass();
      const document = {
        longTermAbsence: 'Maternity leave',
      };

      await property.restoreFromJson(document);
      expect(property.property).to.deep.equal(false);
    });

    it('should keep the turnOffTrainingAlerts property unchanged if an unexpected value was given', async () => {
      const property = new turnOffTrainingAlertsPropertyClass();
      const document = {
        longTermAbsence: 'Maternity leave',
        turnOffTrainingAlerts: 1234,
      };

      await property.restoreFromJson(document);
      expect(property.property).to.deep.equal(null);

      expect(property._changed).to.deep.equal(false);
    });

    it('should keep the turnOffTrainingAlerts property unchanged if longTermAbsence is not given in the incoming json document', async () => {
      const property = new turnOffTrainingAlertsPropertyClass();
      const document = {
        longTermAbsence: null,
        turnOffTrainingAlerts: true,
      };

      await property.restoreFromJson(document);
      expect(property.property).to.deep.equal(null);

      expect(property._changed).to.deep.equal(false);
    });
  });
});

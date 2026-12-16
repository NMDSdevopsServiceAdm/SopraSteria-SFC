const expect = require('chai').expect;
const sinon = require('sinon');

const {
  LongTermAbsenceProperty: longTermAbsencePropertyClass,
  LONG_TERM_ABSENCE_REASONS,
} = require('../../../../../../models/classes/worker/properties/longTermAbsenceProperty');

describe('LongTermAbsenceProperty', () => {
  afterEach(() => {
    sinon.restore();
  });

  const allowedValues = LONG_TERM_ABSENCE_REASONS;

  describe('restoreFromJson()', () => {
    it('should restore the longTermAbsence property from given document', async () => {
      const property = new longTermAbsencePropertyClass();
      const document = {
        longTermAbsence: 'Maternity leave',
      };

      await property.restoreFromJson(document);

      expect(property.property).to.deep.equal('Maternity leave');
    });

    allowedValues.forEach((value) => {
      it(`should accept a valid value (${value}) for longTermAbsence`, async () => {
        const property = new longTermAbsencePropertyClass();
        const document = {
          longTermAbsence: value,
        };

        await property.restoreFromJson(document);

        expect(property.property).to.deep.equal(value);
      });
    });

    it('should not make any change if longTermAbsence is undefined', async () => {
      const property = new longTermAbsencePropertyClass();
      const document = {};

      await property.restoreFromJson(document);

      expect(property.property).to.deep.equal(null);
      expect(property._changed).to.deep.equal(false);
    });

    it('should not make any change if longTermAbsence is null', async () => {
      const property = new longTermAbsencePropertyClass();
      const document = { longTermAbsence: null };

      await property.restoreFromJson(document);

      expect(property.property).to.deep.equal(null);
      expect(property._changed).to.deep.equal(false);
    });

    it('should set the property to null if longTermAbsence is given as "UNSET"', async () => {
      const property = new longTermAbsencePropertyClass();
      property._property = 'Maternity leave';

      const document = {
        longTermAbsence: 'UNSET',
      };

      await property.restoreFromJson(document);

      expect(property.property).to.deep.equal(null);
      expect(property._changed).to.deep.equal(true);
    });
  });
});

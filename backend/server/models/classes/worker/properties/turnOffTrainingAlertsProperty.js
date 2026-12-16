const ChangePropertyPrototype = require('../../properties/changePrototype').ChangePropertyPrototype;

class TurnOffTrainingAlertsProperty extends ChangePropertyPrototype {
  constructor() {
    super('TurnOffTrainingAlerts');
    this._allowNull = true;
  }

  static clone() {
    return new TurnOffTrainingAlertsProperty();
  }

  async restoreFromJson(document) {
    if (!document.longTermAbsence) {
      return;
    }

    if (document.turnOffTrainingAlerts === true) {
      this.property = true;
    } else if ([false, null, undefined].includes(document.turnOffTrainingAlerts)) {
      this.property = false;
    }
  }

  restorePropertyFromSequelize(document) {
    return document.turnOffTrainingAlerts;
  }

  savePropertyToSequelize() {
    return {
      turnOffTrainingAlerts: this.property,
    };
  }

  isEqual(currentValue, newValue) {
    return currentValue === newValue;
  }

  toJSON(withHistory = false, showPropertyHistoryOnly = true, wdfEffectiveDate = false) {
    if (wdfEffectiveDate) {
      return this._savedAt ? this._savedAt > wdfEffectiveDate : false;
    }

    if (!withHistory) {
      // simple form
      return {
        turnOffTrainingAlerts: this.property,
      };
    }

    return {
      turnOffTrainingAlerts: {
        currentValue: this.property,
        ...this.changePropsToJSON(showPropertyHistoryOnly),
      },
    };
  }
}

module.exports = { TurnOffTrainingAlertsProperty };

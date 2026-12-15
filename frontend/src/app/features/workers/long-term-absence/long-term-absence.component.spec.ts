import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { getTestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { Establishment } from '@core/model/establishment.model';
import { Worker } from '@core/model/worker.model';
import { WorkerService } from '@core/services/worker.service';
import { establishmentBuilder } from '@core/test-utils/MockEstablishmentService';
import { MockWorkerServiceWithUpdateWorker, workerBuilder } from '@core/test-utils/MockWorkerService';
import { SharedModule } from '@shared/shared.module';
import { fireEvent, render } from '@testing-library/angular';

import { WorkersModule } from '../workers.module';
import { LongTermAbsenceComponent } from './long-term-absence.component';
import userEvent from '@testing-library/user-event';

fdescribe('LongTermAbsenceComponent', () => {
  const workplace = establishmentBuilder() as Establishment;

  async function setup(overrides: any = {}) {
    const returnToTrainingAndQuals = overrides?.returnToTrainingAndQuals ?? false;
    const worker = (overrides?.worker ?? workerBuilder()) as Worker;

    const setupTools = await render(LongTermAbsenceComponent, {
      imports: [SharedModule, RouterModule, WorkersModule],
      providers: [
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              data: {
                worker: worker,
                establishment: workplace,
                longTermAbsenceReasons: ['Maternity leave', 'Paternity leave', 'Illness', 'Injury', 'Other'],
              },
              queryParams: { returnToTrainingAndQuals },
            },
          },
        },
        {
          provide: WorkerService,
          useClass: MockWorkerServiceWithUpdateWorker,
        },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    const component = setupTools.fixture.componentInstance;

    const injector = getTestBed();
    const router = injector.inject(Router) as Router;
    const routerSpy = spyOn(router, 'navigate');
    routerSpy.and.returnValue(Promise.resolve(true));

    const workerService = injector.inject(WorkerService) as WorkerService;
    const updateWorkerSpy = spyOn(workerService, 'updateWorker');
    updateWorkerSpy.and.callThrough();

    return {
      ...setupTools,
      component,
      worker,
      routerSpy,
      updateWorkerSpy,
    };
  }

  it('should render a LongTermAbsenceComponent', async () => {
    const { component } = await setup();
    expect(component).toBeTruthy();
  });

  it('should display the worker name', async () => {
    const { getByText, worker } = await setup();

    expect(getByText(worker.nameOrId)).toBeTruthy();
  });

  it('should display the reasons for long term absence', async () => {
    const { getByText } = await setup();

    expect(getByText('Maternity leave')).toBeTruthy();
    expect(getByText('Paternity leave')).toBeTruthy();
    expect(getByText('Illness')).toBeTruthy();
    expect(getByText('Injury')).toBeTruthy();
    expect(getByText('Other')).toBeTruthy();
  });

  const workerAbsentFromIllness = { ...workerBuilder(), longTermAbsence: 'Illness' };

  it('should prefill the form if the worker is already long term absent', async () => {
    const { getByRole } = await setup({ worker: workerAbsentFromIllness });

    const illnessRadioButton = getByRole('radio', { name: 'Illness' }) as HTMLInputElement;
    expect(illnessRadioButton.checked).toBeTrue();
  });

  it('should display the "back at work" checkbox if the worker is currently flagged as long term absent', async () => {
    const { getByText } = await setup({ worker: workerAbsentFromIllness });

    expect(getByText('Or set them as being back at work')).toBeTruthy();
    expect(getByText('Set as back at work')).toBeTruthy();
  });

  it('should not display the "back at work" checkbox if the worker is not currently flagged as long term absent', async () => {
    const { queryByText } = await setup({ worker: { ...workerBuilder(), longTermAbsence: null } });

    expect(queryByText('Or set them as being back at work')).toBeFalsy();
    expect(queryByText('Set as back at work')).toBeFalsy();
  });

  it('should reset radio buttons when pressing back at work checkbox', async () => {
    const { getByText, getByRole } = await setup({ worker: workerAbsentFromIllness });

    const illnessRadioButton = getByRole('radio', { name: 'Illness' }) as HTMLInputElement;
    expect(illnessRadioButton.checked).toBeTrue();

    const backAtWorkCheckbox = getByText('Set as back at work');
    fireEvent.click(backAtWorkCheckbox);

    expect(illnessRadioButton.checked).toBeFalse();
  });

  it('should reset back at work checkbox when clicking a radio button', async () => {
    const { fixture, getByRole } = await setup({ worker: workerAbsentFromIllness });

    const backAtWorkCheckbox = getByRole('checkbox', { name: 'Set as back at work' }) as HTMLInputElement;
    userEvent.click(backAtWorkCheckbox);

    expect(backAtWorkCheckbox.checked).toBeTrue();

    const illnessRadioButton = getByRole('radio', { name: 'Illness' }) as HTMLInputElement;
    fireEvent.click(illnessRadioButton);

    await fixture.whenStable();

    expect(backAtWorkCheckbox.checked).toBeFalse();
  });

  it('should update the worker on submit', async () => {
    const { worker, component, updateWorkerSpy, getByText } = await setup();

    const illnessRadioButton = getByText('Illness');
    fireEvent.click(illnessRadioButton);

    const saveAndReturnButton = getByText('Save and return');
    fireEvent.click(saveAndReturnButton);

    expect(component.form.valid).toBeTruthy();
    expect(updateWorkerSpy).toHaveBeenCalledWith(workplace.uid, worker.uid, { longTermAbsence: 'Illness' });
  });

  describe('Turn off training alerts', () => {
    const turnOffAlertsCheckboxText = 'Turn off training alerts for this member of staff';

    it('should show a checkbox for turn off training alerts when a reason is chosen', async () => {
      const { getByRole } = await setup();

      const maternityRadioButton = getByRole('radio', { name: 'Maternity leave' }) as HTMLInputElement;
      userEvent.click(maternityRadioButton);

      const turnOffAlertCheckbox = getByRole('checkbox', { name: turnOffAlertsCheckboxText }) as HTMLInputElement;
      expect(turnOffAlertCheckbox.checked).toBeFalse();
    });

    it('should show the checkbox on page load if the worker is in longTermAbsence', async () => {
      const { getByText } = await setup({ worker: workerAbsentFromIllness });

      expect(getByText(turnOffAlertsCheckboxText)).toBeTruthy();
    });

    it('should prefill the checkbox if the worker is already set to turnOffTrainingAlerts', async () => {
      const { getByRole } = await setup({
        worker: { ...workerBuilder(), longTermAbsence: 'Injury', turnOffTrainingAlerts: true },
      });

      let turnOffAlertCheckbox = getByRole('checkbox', {
        name: turnOffAlertsCheckboxText,
      }) as HTMLInputElement;

      expect(turnOffAlertCheckbox.checked).toBeTrue();
    });

    it('should hide the checkbox when "Set as back at work" is chosen', async () => {
      const { getByText, queryByText } = await setup({ worker: workerAbsentFromIllness });

      expect(queryByText(turnOffAlertsCheckboxText)).toBeTruthy();

      const backAtWorkCheckbox = getByText('Set as back at work');
      fireEvent.click(backAtWorkCheckbox);

      expect(queryByText(turnOffAlertsCheckboxText)).toBeFalsy();
    });

    it('should untick the checkbox when user selected another reason', async () => {
      const { fixture, getByRole, getByText } = await setup({
        worker: { ...workerBuilder(), longTermAbsence: 'Injury', turnOffTrainingAlerts: true },
      });

      let turnOffAlertCheckbox = getByRole('checkbox', {
        name: turnOffAlertsCheckboxText,
      }) as HTMLInputElement;

      expect(turnOffAlertCheckbox.checked).toBeTrue();

      const paternityLeaveRadioButton = getByText('Paternity leave');
      fireEvent.click(paternityLeaveRadioButton);

      fixture.detectChanges();

      turnOffAlertCheckbox = getByRole('checkbox', {
        name: turnOffAlertsCheckboxText,
      }) as HTMLInputElement;

      expect(turnOffAlertCheckbox.checked).toBeFalse();
    });

    it('should call updateWorker with turnOffTrainingAlerts: true when the turnOffTrainingAlerts checkbox is ticked', async () => {
      const { getByText, updateWorkerSpy, worker } = await setup();

      const maternityRadioButton = getByText('Maternity leave');
      userEvent.click(maternityRadioButton);

      const turnOffAlertCheckbox = getByText(turnOffAlertsCheckboxText);
      userEvent.click(turnOffAlertCheckbox);

      const saveAndReturnButton = getByText('Save and return');
      userEvent.click(saveAndReturnButton);

      expect(updateWorkerSpy).toHaveBeenCalledWith(workplace.uid, worker.uid, {
        longTermAbsence: 'Maternity leave',
        turnOffTrainingAlerts: true,
      });
    });
  });

  it('should navigate to the staff record summary page on submit when returnToTrainingAndQuals is false', async () => {
    const { component, routerSpy, getByText, worker } = await setup();

    const illnessRadioButton = getByText('Illness');
    fireEvent.click(illnessRadioButton);

    const saveAndReturnButton = getByText('Save and return');
    fireEvent.click(saveAndReturnButton);

    expect(component.form.valid).toBeTruthy();
    expect(routerSpy).toHaveBeenCalledWith([
      '/workplace',
      workplace.uid,
      'staff-record',
      worker.uid,
      'staff-record-summary',
    ]);
  });

  it('should navigate to the training and quals individual view on submit when returnToTrainingAndQuals is true', async () => {
    const { component, routerSpy, getByText, worker } = await setup({ returnToTrainingAndQuals: true });

    const illnessRadioButton = getByText('Illness');
    fireEvent.click(illnessRadioButton);

    const saveAndReturnButton = getByText('Save and return');
    fireEvent.click(saveAndReturnButton);

    expect(component.form.valid).toBeTruthy();
    expect(routerSpy).toHaveBeenCalledWith([
      '/workplace',
      workplace.uid,
      'training-and-qualifications-record',
      worker.uid,
      'training',
    ]);
  });

  describe('generateProps()', () => {
    it('should generate correct props for updateWorker function when selecting a radio button ', async () => {
      const { component, fixture } = await setup();

      component.form.patchValue({ longTermAbsence: 'Illness' });
      fixture.detectChanges();

      const generatedProps = component.generateProps();
      expect(generatedProps).toEqual({ longTermAbsence: 'Illness' });
    });

    it('should generate props with {"longTermAbsence" : "UNSET"} for updateWorker function when selecting back at work checkbox ', async () => {
      // NOTE: previously the frontend use a string "null" to unset the longTermAbsence property, which is confusing and potentially problematic.
      // for clarity, here we switch to use an explicit value "UNSET" to denote that we want to clear longTermAbsence

      const { component, fixture, getByText } = await setup({ worker: workerAbsentFromIllness });

      const backAtWorkCheckbox = getByText('Set as back at work');
      fireEvent.click(backAtWorkCheckbox);

      fixture.detectChanges();

      const generatedProps = component.generateProps();
      expect(generatedProps).toEqual({ longTermAbsence: 'UNSET' });
    });
  });

  describe('Error messages', () => {
    it('should display error messages if submitted without selecting a reason for long term absence', async () => {
      const { getByText, getAllByText, updateWorkerSpy } = await setup();

      const saveAndReturnButton = getByText('Save and return');
      fireEvent.click(saveAndReturnButton);

      expect(getByText('There is a problem')).toBeTruthy();
      expect(getAllByText('Select a reason for their long-term absence').length).toBe(2);
      expect(updateWorkerSpy).not.toHaveBeenCalled();
    });

    it('should not display error messages if submitted when back at work checkbox is selected', async () => {
      const { getByText, queryByText, updateWorkerSpy, worker } = await setup({ worker: workerAbsentFromIllness });

      const backAtWorkCheckbox = getByText('Set as back at work');
      fireEvent.click(backAtWorkCheckbox);

      const saveAndReturnButton = getByText('Save and return');
      fireEvent.click(saveAndReturnButton);

      expect(queryByText('Select a reason for their long-term absence')).toBeFalsy;

      expect(updateWorkerSpy).toHaveBeenCalledWith(workplace.uid, worker.uid, {
        longTermAbsence: 'UNSET',
      });
    });

    it('should display error messages if unticked the back at work checkbox but did not select a reason', async () => {
      const { getByText, getAllByText, getByRole, updateWorkerSpy } = await setup({
        worker: workerAbsentFromIllness,
      });

      const backAtWorkCheckbox = getByRole('checkbox', { name: 'Set as back at work' }) as HTMLInputElement;

      userEvent.click(backAtWorkCheckbox);
      expect(backAtWorkCheckbox.checked).toBeTrue();

      userEvent.click(backAtWorkCheckbox);
      expect(backAtWorkCheckbox.checked).toBeFalse();

      const saveAndReturnButton = getByText('Save and return');
      userEvent.click(saveAndReturnButton);

      expect(getByText('There is a problem')).toBeTruthy();
      expect(getAllByText('Select a reason for their long-term absence').length).toBe(2);
      expect(updateWorkerSpy).not.toHaveBeenCalled();
    });
  });
});

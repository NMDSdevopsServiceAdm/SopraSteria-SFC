import { SharedModule } from '@shared/shared.module';
import { render } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { FlagLongTermAbsenceComponent } from './flag-long-term-absence.component';

fdescribe('FlagLongTermAbsenceComponent', () => {
  const setup = async (overrides: any = {}) => {
    const longTermAbsence = overrides?.longTermAbsence ?? null;
    const turnOffTrainingAlerts = overrides?.turnOffTrainingAlerts ?? false;
    const canEditWorker = overrides?.canEditWorker ?? true;

    const setupTools = await render(FlagLongTermAbsenceComponent, {
      imports: [SharedModule],
      componentInputs: { longTermAbsence, turnOffTrainingAlerts, canEditWorker },
    });

    const component = setupTools.fixture.componentInstance;

    const navigateToLongTermAbsenceSpy = spyOn(component.navigateToLongTermAbsence, 'emit');

    return { ...setupTools, component, navigateToLongTermAbsenceSpy };
  };
  it('should create', async () => {
    const { component } = await setup();
    expect(component).toBeTruthy();
  });

  describe('when canEditWorker = true', () => {
    it('should show a link "Flag long-term absence" when worker does not have longTermAbsence', async () => {
      const { getByText, navigateToLongTermAbsenceSpy } = await setup();
      const link = getByText('Flag long-term absence');

      userEvent.click(link);
      expect(navigateToLongTermAbsenceSpy).toHaveBeenCalled();
    });

    it('should show a tag "Long-term absent" and a "View" link when worker has longTermAbsence', async () => {
      const { getByText, queryByText, navigateToLongTermAbsenceSpy } = await setup({
        longTermAbsence: 'Maternity leave',
      });

      const tag = getByText('Long-term absent');
      expect(tag).toBeTruthy();
      expect(tag.classList).toContain('govuk-tag');
      expect(tag.classList).toContain('asc-tag');

      expect(queryByText('Flag long-term absence')).toBeFalsy();

      userEvent.click(getByText('View'));
      expect(navigateToLongTermAbsenceSpy).toHaveBeenCalled();
    });

    it('should show a tag "Long-term absent (Alerts off)" and a "View" link when worker has longTermAbsence and turnOffTrainingAlerts = true', async () => {
      const { getByText, queryByText, navigateToLongTermAbsenceSpy } = await setup({
        longTermAbsence: 'Maternity leave',
        turnOffTrainingAlerts: true,
      });

      const tag = getByText('Long-term absent (Alerts off)');
      expect(tag).toBeTruthy();
      expect(tag.classList).toContain('govuk-tag');
      expect(tag.classList).toContain('asc-tag');

      expect(queryByText('Flag long-term absence')).toBeFalsy();

      userEvent.click(getByText('View'));
      expect(navigateToLongTermAbsenceSpy).toHaveBeenCalled();
    });
  });

  describe('when canEditWorker = false', () => {
    it('should show nothing when worker does not have longTermAbsence', async () => {
      const { queryByText } = await setup({ canEditWorker: false });
      expect(queryByText('Flag long-term absence')).toBeFalsy();
      expect(queryByText('Long-term absent')).toBeFalsy();
      expect(queryByText('View')).toBeFalsy();
    });

    it('should show a tag "Long-term absent" without link when worker has longTermAbsence', async () => {
      const { getByText, queryByText } = await setup({
        longTermAbsence: 'Maternity leave',
        canEditWorker: false,
      });

      const tag = getByText('Long-term absent');
      expect(tag).toBeTruthy();
      expect(tag.classList).toContain('govuk-tag');
      expect(tag.classList).toContain('asc-tag');

      expect(queryByText('Flag long-term absence')).toBeFalsy();
      expect(queryByText('View')).toBeFalsy();
    });

    it('should show a tag "Long-term absent (Alerts off)" without link when worker has longTermAbsence and turnOffTrainingAlerts = true', async () => {
      const { getByText, queryByText } = await setup({
        longTermAbsence: 'Maternity leave',
        turnOffTrainingAlerts: true,
        canEditWorker: false,
      });

      const tag = getByText('Long-term absent (Alerts off)');
      expect(tag).toBeTruthy();
      expect(tag.classList).toContain('govuk-tag');
      expect(tag.classList).toContain('asc-tag');

      expect(queryByText('Flag long-term absence')).toBeFalsy();
      expect(queryByText('View')).toBeFalsy();
    });
  });
});

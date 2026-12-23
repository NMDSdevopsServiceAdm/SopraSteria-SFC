import { SharedModule } from '@shared/shared.module';
import { render } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';

import { TagLongTermAbsenceComponent } from './tag-long-term-absence.component';

describe('TagLongTermAbsenceComponent', () => {
  const setup = async (overrides: any = {}) => {
    const longTermAbsence = overrides?.longTermAbsence ?? null;
    const turnOffTrainingAlerts = overrides?.turnOffTrainingAlerts ?? false;
    const worker = { longTermAbsence, turnOffTrainingAlerts };

    const inline = overrides?.inline ?? false;

    const setupTools = await render(TagLongTermAbsenceComponent, {
      imports: [SharedModule],
      componentInputs: { worker, inline },
    });

    const component = setupTools.fixture.componentInstance;

    return { ...setupTools, component };
  };

  it('should create', async () => {
    const { component } = await setup();
    expect(component).toBeTruthy();
  });

  it('should show a tag "Long-term absent (Alerts on)" when worker has longTermAbsence and turnOffTrainingAlerts = false', async () => {
    const { getByText } = await setup({
      longTermAbsence: 'Maternity leave',
      turnOffTrainingAlerts: false,
    });

    const tag = getByText('Long-term absent (Alerts on)');
    expect(tag).toBeTruthy();
    expect(tag.classList).toContain('govuk-tag');
    expect(tag.classList).toContain('asc-tag');
  });

  it('should show a tag "Long-term absent (Alerts off)" when worker has longTermAbsence and turnOffTrainingAlerts = false', async () => {
    const { getByText } = await setup({
      longTermAbsence: 'Maternity leave',
      turnOffTrainingAlerts: true,
    });

    const tag = getByText('Long-term absent (Alerts off)');
    expect(tag).toBeTruthy();
    expect(tag.classList).toContain('govuk-tag');
    expect(tag.classList).toContain('asc-tag');
  });

  it('should show nothing when worker longTermAbsence is null', async () => {
    const { queryByText } = await setup({
      longTermAbsence: null,
    });

    expect(queryByText('Long-term absent (Alerts on)')).toBeFalsy();
    expect(queryByText('Long-term absent (Alerts off)')).toBeFalsy();
  });

  it('should apply a special css class to the tag when inline is true', async () => {
    const { getByText } = await setup({
      longTermAbsence: 'Illness',
      turnOffTrainingAlerts: false,
      inline: true,
    });

    const tag = getByText('Long-term absent (Alerts on)');
    expect(tag).toBeTruthy();
    expect(tag.classList).toContain('asc-tag--long-term-absence__inline');
  });
});

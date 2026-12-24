import { provideHttpClient } from '@angular/common/http';
import { HttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { getTestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { PermissionType } from '@core/model/permissions.model';
import { AlertService } from '@core/services/alert.service';
import { BackLinkService } from '@core/services/backLink.service';
import { EstablishmentService } from '@core/services/establishment.service';
import { PermissionsService } from '@core/services/permissions/permissions.service';
import { TrainingService } from '@core/services/training.service';
import { UserService } from '@core/services/user.service';
import { WindowRef } from '@core/services/window.ref';
import { MockEstablishmentService } from '@core/test-utils/MockEstablishmentService';
import { MockPermissionsService } from '@core/test-utils/MockPermissionsService';
import { SharedModule } from '@shared/shared.module';
import { fireEvent, render, within } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { of } from 'rxjs';
import sinon from 'sinon';

import { ExpiringSoonTrainingComponent } from './expiring-soon-training.component';

const expiryDate = new Date();
expiryDate.setMonth(expiryDate.getMonth() + 1);
expiryDate.setDate(15);

const workers = [
  {
    id: 1,
    uid: 'worker-one-uid',
    NameOrIdValue: 'Worker One',
    workerTraining: [
      {
        uid: 'mock-uid-one',
        expires: expiryDate,
        categoryFk: 1,
        category: { id: 1, category: 'Category name 1' },
      },
      {
        uid: 'mock-uid-two',
        expires: expiryDate,
        categoryFk: 2,
        category: { id: 2, category: 'Category name 2' },
      },
      {
        uid: 'mock-uid-three',
        expires: expiryDate,
        categoryFk: 3,
        category: { id: 3, category: 'Category name 3' },
      },
    ],
  },
  {
    id: 2,
    uid: 'worker-two-uid',
    NameOrIdValue: 'Worker Two',
    workerTraining: [
      {
        uid: 'mock-uid-four',
        expires: expiryDate,
        categoryFk: 3,
        category: { id: 3, category: 'Category name 3' },
      },
    ],
  },
];

describe('ExpiringSoonTrainingComponent', () => {
  async function setup(addPermissions = true, fixTrainingCount = false, qsParamGetMock = sinon.fake()) {
    let workerObj = {
      workers,
      workerCount: 2,
    };
    if (fixTrainingCount) workerObj = { workers: [workers[0]], workerCount: 1 };
    const permissions = addPermissions ? ['canEditWorker'] : [];

    const {
      fixture,
      getByText,
      queryByText,
      getByTestId,
      getAllByTestId,
      queryByTestId,
      getByLabelText,
      queryByLabelText,
    } = await render(ExpiringSoonTrainingComponent, {
      imports: [SharedModule, RouterModule],
      providers: [
        WindowRef,
        BackLinkService,
        {
          provide: EstablishmentService,
          useClass: MockEstablishmentService,
        },
        {
          provide: PermissionsService,
          useFactory: MockPermissionsService.factory(permissions as PermissionType[]),
          deps: [HttpClient, Router, UserService],
        },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              queryParamMap: {
                get: qsParamGetMock,
              },
              data: {
                training: workerObj,
              },
              params: { establishmentuid: '1234-5678' },
            },
          },
        },
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    const component = fixture.componentInstance;

    const injector = getTestBed();
    const router = injector.inject(Router) as Router;

    const routerSpy = spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    const trainingService = injector.inject(TrainingService) as TrainingService;
    const trainingServiceSpy = spyOn(trainingService, 'getAllTrainingByStatus').and.returnValue(
      of({ workers, workerCount: 2 }),
    );

    const alertService = injector.inject(AlertService) as AlertService;
    const alertSpy = spyOn(alertService, 'addAlert').and.callThrough();

    return {
      component,
      fixture,
      getByText,
      getByTestId,
      getAllByTestId,
      queryByText,
      getByLabelText,
      queryByLabelText,
      queryByTestId,
      routerSpy,
      trainingService,
      trainingServiceSpy,
      alertSpy,
    };
  }

  it('should render a ExpiredTrainingComponent', async () => {
    const { component } = await setup();
    expect(component).toBeTruthy();
  });

  it('should render a row for each expiring soon training for a worker, with the worker name shown above the table', async () => {
    const { component, fixture, getByText, getByTestId, getAllByTestId } = await setup();

    component.totalTrainingForStatus = 9;
    fixture.detectChanges();

    const tableRow1 = getByTestId(`table-row-${workers[0].NameOrIdValue}-0`);
    const tableRow2 = getByTestId(`table-row-${workers[0].NameOrIdValue}-1`);
    const tableRow3 = getByTestId(`table-row-${workers[0].NameOrIdValue}-2`);
    const tableRow4 = getByTestId(`table-row-${workers[1].NameOrIdValue}-0`);

    const dateString = expiryDate.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    expect(getByText('Worker One')).toBeTruthy();
    expect(getByText('Worker Two')).toBeTruthy();

    expect(getAllByTestId('table').length).toBe(2);

    expect(within(tableRow1).getByText('Category name 1')).toBeTruthy();
    expect(within(tableRow1).getByText(dateString)).toBeTruthy();

    expect(within(tableRow2).getByText('Category name 2')).toBeTruthy();
    expect(within(tableRow2).getByText(dateString)).toBeTruthy();

    expect(within(tableRow3).getByText('Category name 3')).toBeTruthy();
    expect(within(tableRow3).getByText(dateString)).toBeTruthy();

    expect(within(tableRow4).getByText('Category name 3')).toBeTruthy();
    expect(within(tableRow4).getByText(dateString)).toBeTruthy();

    // Check expiring soon summary
    expect(getByTestId('training-column').textContent).toContain('These 9 records expire soon');
  });

  it('should render the name as a link with href to the worker when the are canEditWorker Permissions', async () => {
    const { component, getByText } = await setup();

    expect(getByText('Worker One').getAttribute('href')).toEqual(
      `/workplace/${component.workplaceUid}/training-and-qualifications-record/worker-one-uid/training`,
    );
    expect(getByText('Worker Two').getAttribute('href')).toEqual(
      `/workplace/${component.workplaceUid}/training-and-qualifications-record/worker-two-uid/training`,
    );
  });

  it('should render worker names as text when the user does not have edit permissions', async () => {
    const { getByText } = await setup(false);

    expect(getByText('Worker One').tagName).toBe('SPAN');
    expect(getByText('Worker Two').tagName).toBe('SPAN');
  });

  it('should render move to history and add new links with the correct href when the user has edit permissions', async () => {
    const { component, getByTestId } = await setup();

    const expectedLinks = [
      { worker: workers[0], trainingUid: 'mock-uid-one' },
      { worker: workers[0], trainingUid: 'mock-uid-two' },
      { worker: workers[0], trainingUid: 'mock-uid-three' },
      { worker: workers[1], trainingUid: 'mock-uid-four' },
    ];

    expectedLinks.forEach(({ worker, trainingUid }, index) => {
      const row = getByTestId(`table-row-${worker.NameOrIdValue}-${index < 3 ? index : 0}`);
      const link = within(row).getByText('Move to history and add new');

      // This link will be changed later
      expect(link.getAttribute('href')).toBe(
        `/workplace/${component.workplaceUid}/training-and-qualifications-record/${worker.uid}/training/${trainingUid}`,
      );
    });
  });

  it('should not render move to history and add new links without edit permissions', async () => {
    const { queryByText } = await setup(false);

    expect(queryByText('Move to history and add new')).toBeFalsy();
  });

  it('should navigate back to the dashboard when clicking the return to records button', async () => {
    const { getByText, fixture, routerSpy, component } = await setup();

    const button = getByText('Return to records');
    fireEvent.click(button);
    fixture.detectChanges();

    expect(routerSpy).toHaveBeenCalledWith([
      '/workplace',
      component.workplaceUid,
      'manage-training-and-qualification-records',
    ]);
  });

  describe('sort', () => {
    it('should not show the sort by dropdown if there is only 1 staff record', async () => {
      const { queryByTestId } = await setup(true, true);

      expect(queryByTestId('sortBy')).toBeFalsy();
    });

    it('should handle sort by staff name asc', async () => {
      const { component, getByLabelText, trainingServiceSpy } = await setup();

      expect(trainingServiceSpy).not.toHaveBeenCalled();

      const select = getByLabelText('Sort by', { exact: false });
      fireEvent.change(select, { target: { value: '0_asc' } });

      expect(trainingServiceSpy).toHaveBeenCalledWith(component.workplaceUid, 'expiring', {
        sortBy: 'staffNameAsc',
        pageIndex: 0,
        itemsPerPage: 15,
      });
    });

    it('should handle sort by staff name desc', async () => {
      const { component, getByLabelText, trainingServiceSpy } = await setup();

      expect(trainingServiceSpy).not.toHaveBeenCalled();

      const select = getByLabelText('Sort by', { exact: false });
      fireEvent.change(select, { target: { value: '1_desc' } });

      expect(trainingServiceSpy).toHaveBeenCalledWith(component.workplaceUid, 'expiring', {
        sortBy: 'staffNameDesc',
        pageIndex: 0,
        itemsPerPage: 15,
      });
    });
  });

  describe('call getAllTrainingByStatus on trainingService when using search', () => {
    it('does not render the search bar when there are fewer than 15 training records', async () => {
      const { queryByLabelText } = await setup();

      const searchInput = queryByLabelText('Search', { exact: false });
      expect(searchInput).toBeNull();
    });

    it('shoud call getAllTrainingByStatus with the correct search term passed', async () => {
      const { component, fixture, getByLabelText, trainingServiceSpy } = await setup();

      component.totalWorkerCount = 16;
      fixture.detectChanges();

      const searchInput = getByLabelText('Search', { exact: false });
      expect(searchInput).toBeTruthy();

      userEvent.type(searchInput, 'search term here{enter}');
      const expectedEmit = {
        pageIndex: 0,
        itemsPerPage: 15,
        sortBy: 'staffNameAsc',
        searchTerm: 'search term here',
      };

      expect(trainingServiceSpy).toHaveBeenCalledWith(component.workplaceUid, 'expiring', expectedEmit);
    });

    it('should render the no results returned message when 0 workers returned from getAllWorkers after search', async () => {
      const { component, fixture, getByLabelText, getByText, trainingService } = await setup();

      component.totalWorkerCount = 16;
      fixture.detectChanges();

      sinon.stub(trainingService, 'getAllTrainingByStatus').returns(
        of({
          workers: [],
          workerCount: 0,
        }),
      );

      const searchInput = getByLabelText('Search', { exact: false });
      expect(searchInput).toBeTruthy();

      userEvent.type(searchInput, 'search term here{enter}');
      fixture.detectChanges();

      expect(getByText('There are no matching results')).toBeTruthy();
      expect(getByText('Make sure that your spelling is correct.')).toBeTruthy();
    });
  });

  describe('Query search params update correctly', () => {
    it('sets the searchTerm for staff record input if query params are found on render', async () => {
      const qsParamGetMock = sinon.stub();
      qsParamGetMock.onCall(0).returns('mysupersearch');
      qsParamGetMock.onCall(1).returns('training');

      const { component, fixture, getByLabelText } = await setup(true, false, qsParamGetMock);

      component.totalWorkerCount = 16;
      fixture.detectChanges();
      expect((getByLabelText('Search', { exact: false }) as HTMLInputElement).value).toBe('mysupersearch');
    });
  });
});

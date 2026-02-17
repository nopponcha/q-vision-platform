import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { Repository } from 'typeorm';
import { getRepositoryToken } from '@nestjs/typeorm';
import { QualityReport } from './entities/quality-report.entity';

describe('AppController', () => {
  let appController: AppController;
  let repository: Repository<QualityReport>;

  const mockQualityReport = {
    id: 1,
    projectName: 'Q-Vision',
    featureName: 'Dashboard',
    sprintName: 'Sprint-1',
    passed: 95,
    failed: 5,
    duration: 120.5,
    status: 'FAILED',
    reportUrl: 'https://example.com/report',
    createdAt: new Date(),
  };

  beforeEach(async () => {
    const mockRepository = {
      create: jest.fn().mockReturnValue(mockQualityReport),
      save: jest.fn().mockResolvedValue(mockQualityReport),
      find: jest.fn().mockResolvedValue([mockQualityReport]),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [
        {
          provide: getRepositoryToken(QualityReport),
          useValue: mockRepository,
        },
      ],
    }).compile();

    appController = module.get<AppController>(AppController);
    repository = module.get<Repository<QualityReport>>(
      getRepositoryToken(QualityReport),
    );
  });

  describe('ingest', () => {
    it('should ingest quality report data and save to database', async () => {
      const ingestData = {
        projectName: 'Q-Vision',
        featureName: 'Dashboard',
        sprintName: 'Sprint-1',
        passed: 95,
        failed: 5,
        duration: 120.5,
        reportUrl: 'https://example.com/report',
      };

      const result = await appController.ingest(ingestData);

      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          ...ingestData,
          status: 'FAILED',
        }),
      );
      expect(repository.save).toHaveBeenCalled();
      expect(result).toEqual(mockQualityReport);
    });

    it('should set status to PASSED when there are no failed tests', async () => {
      const passedData = {
        projectName: 'Q-Vision',
        featureName: 'Dashboard',
        sprintName: 'Sprint-1',
        passed: 100,
        failed: 0,
        duration: 120.5,
        reportUrl: 'https://example.com/report',
      };

      await appController.ingest(passedData);

      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'PASSED',
        }),
      );
    });

    it('should set status to FAILED when there are failed tests', async () => {
      const failedData = {
        projectName: 'Q-Vision',
        featureName: 'Dashboard',
        sprintName: 'Sprint-1',
        passed: 50,
        failed: 50,
        duration: 120.5,
        reportUrl: 'https://example.com/report',
      };

      await appController.ingest(failedData);

      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          status: 'FAILED',
        }),
      );
    });
  });

  describe('getByProject', () => {
    it('should retrieve quality reports by project name', async () => {
      const projectName = 'Q-Vision';
      const result = await appController.getByProject(projectName);

      expect(repository.find).toHaveBeenCalledWith({
        where: { projectName },
        order: { createdAt: 'DESC' },
      });
      expect(result).toEqual([mockQualityReport]);
    });

    it('should return empty array when project has no reports', async () => {
      jest.spyOn(repository, 'find').mockResolvedValueOnce([]);
      const projectName = 'NonExistent';

      const result = await appController.getByProject(projectName);

      expect(result).toEqual([]);
    });
  });

  describe('getFeatureHistory', () => {
    it('should retrieve feature history with limit of 10', async () => {
      const projectName = 'Q-Vision';
      const sprintName = 'Sprint-1';
      const featureName = 'Dashboard';

      const result = await appController.getFeatureHistory(
        projectName,
        sprintName,
        featureName,
      );

      expect(repository.find).toHaveBeenCalledWith({
        where: { projectName, sprintName, featureName },
        order: { createdAt: 'DESC' },
        take: 10,
      });
      expect(result).toEqual([mockQualityReport]);
    });

    it('should return empty array when feature has no history', async () => {
      jest.spyOn(repository, 'find').mockResolvedValueOnce([]);
      const projectName = 'Q-Vision';
      const sprintName = 'Sprint-1';
      const featureName = 'NonExistent';

      const result = await appController.getFeatureHistory(
        projectName,
        sprintName,
        featureName,
      );

      expect(result).toEqual([]);
    });
  });
});

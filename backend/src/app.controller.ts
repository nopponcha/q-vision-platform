import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QualityReport } from './entities/quality-report.entity';

@Controller('api/v1/quality-reports')
export class AppController {
  constructor(
    @InjectRepository(QualityReport)
    private readonly repo: Repository<QualityReport>,
  ) {}

  @Post('ingest')
  async ingest(@Body() data: any) {
    const report = this.repo.create({
      ...data,
      status: data.failed > 0 ? 'FAILED' : 'PASSED',
    });
    return await this.repo.save(report);
  }

  // สำหรับดึงรายชื่อ Sprint และ Feature ทั้งหมดในโปรเจกต์
  @Get(':projectName')
  async getByProject(@Param('projectName') projectName: string) {
    return await this.repo.find({
      where: { projectName },
      order: { createdAt: 'DESC' },
    });
  }

  // สำหรับดึง 10 ประวัติล่าสุดของ Feature เฉพาะเจาะจง
  @Get(':projectName/:sprintName/:featureName/history')
  async getFeatureHistory(
    @Param('projectName') projectName: string,
    @Param('sprintName') sprintName: string,
    @Param('featureName') featureName: string,
  ) {
    return await this.repo.find({
      where: { projectName, sprintName, featureName },
      order: { createdAt: 'DESC' },
      take: 10,
    });
  }
}
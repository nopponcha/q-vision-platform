import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { QualityReport } from './entities/quality-report.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: 'localhost',
      port: 5432,
      username: 'postgres', // ลองเปลี่ยนเป็น postgres
      password: 'password', // หรือ password ที่คุณตั้งไว้ใน Kubernetes Secret/Env
      database: 'qvision', // หรือชื่อ DB ที่คุณสร้างไว้ใน YAML
      entities: [QualityReport],
      synchronize: true,
    }),
    TypeOrmModule.forFeature([QualityReport]),
  ],
  controllers: [AppController],
})
export class AppModule {}
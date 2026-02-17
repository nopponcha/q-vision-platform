process.env.TZ = 'Asia/Bangkok';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors(); // อนุญาตให้ Frontend ดึงข้อมูลไปโชว์ได้
  await app.listen(3000);
}
bootstrap();
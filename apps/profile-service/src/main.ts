import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const appPort = process.env.PORT ?? 3002;
  const app = await NestFactory.create(AppModule);
  app.setGlobalPrefix('api');
  await app.listen(appPort);

  console.log(`Profile Service is running at: http://localhost:${appPort}/api`);
}
void bootstrap();

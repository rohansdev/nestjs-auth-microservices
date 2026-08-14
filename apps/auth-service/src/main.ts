import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { MicroserviceOptions, Transport } from '@nestjs/microservices';
import { resolve } from 'path';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const grpcPort = process.env.GRPC_PORT ?? 5001;
  const appPort = process.env.PORT ?? 3001;

  const app = await NestFactory.create(AppModule);

  app.connectMicroservice<MicroserviceOptions>({
    transport: Transport.GRPC,
    options: {
      package: 'auth',
      protoPath: resolve(
        process.cwd(),
        '../../libs/shared/src/proto/auth.proto',
      ),
      url: `0.0.0.0:${grpcPort}`,
    },
  });

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.setGlobalPrefix('api');

  await app.startAllMicroservices();

  await app.listen(appPort);
  console.log(`Auth Service is running at: http://localhost:${appPort}/api`);
}
void bootstrap();

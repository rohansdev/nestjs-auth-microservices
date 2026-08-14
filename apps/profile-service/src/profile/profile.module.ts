import { Module } from '@nestjs/common';
import { ProfileController } from './profile.controller';
import { ProfileService } from './profile.service';
import { AuthClient } from 'src/clients/auth.client';

@Module({
  imports: [],
  controllers: [ProfileController],
  providers: [ProfileService, AuthClient],
})
export class ProfileModule {}

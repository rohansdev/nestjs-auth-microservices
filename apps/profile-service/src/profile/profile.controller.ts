import { Body, Controller, Get, Patch, UseGuards } from '@nestjs/common';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { type GrpcAuthenticatedUser } from 'src/common/types';
import { ProfileService } from './profile.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { GrpcAuthGuard } from 'src/common/guards/auth/grpc-auth.guard';

@Controller('profile')
@UseGuards(GrpcAuthGuard)
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Get()
  getProfile(@CurrentUser() user: GrpcAuthenticatedUser) {
    return this.profileService.getProfile(user.userId);
  }

  @Patch()
  updateProfile(
    @CurrentUser() user: GrpcAuthenticatedUser,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    return this.profileService.updateProfile(user.userId, updateProfileDto);
  }
}

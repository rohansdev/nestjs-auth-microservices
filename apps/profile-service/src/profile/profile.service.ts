import { Injectable, NotFoundException } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import { db } from 'src/db';
import { profiles } from 'src/db/schema';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class ProfileService {
  async getProfile(userId: number) {
    const [profile] = await db
      .select()
      .from(profiles)
      .where(eq(profiles.userId, userId));

    if (!profile) {
      const [created] = await db
        .insert(profiles)
        .values({ userId })
        .returning();
      return created;
    }

    return profile;
  }

  async updateProfile(userId: number, updateProfileDto: UpdateProfileDto) {
    const user = await db
      .select()
      .from(profiles)
      .where(eq(profiles.userId, userId));

    if (!user) {
      throw new NotFoundException('User not found.');
    }

    const updated = await db
      .update(profiles)
      .set({
        ...updateProfileDto,
      })
      .where(eq(profiles.userId, userId))
      .returning();

    return updated;
  }
}

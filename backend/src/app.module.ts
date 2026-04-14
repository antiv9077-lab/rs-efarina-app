import { Module } from '@nestjs/common';
import { CacheModule } from '@nestjs/cache-manager';
import { createKeyv } from '@keyv/redis';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { ApiController } from './api/api.controller';
import { WebhookController } from './api/webhook.controller';

@Module({
  imports: [
    CacheModule.registerAsync({
      isGlobal: true,
      useFactory: () => ({
        stores: [createKeyv(process.env.REDIS_URL || 'redis://localhost:6379')],
      }),
    }),
    PrismaModule,
    AuthModule,
  ],
  controllers: [AppController, ApiController, WebhookController],
  providers: [AppService],
})
export class AppModule {}

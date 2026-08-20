import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'node:path';
import { HealthController } from './health/health.controller';
import { MarketplaceModule } from './marketplace/marketplace.module';

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', '..', 'web', 'dist'),
    }),
    MarketplaceModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}

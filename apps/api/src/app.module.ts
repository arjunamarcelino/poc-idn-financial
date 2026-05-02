import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { AuthModule } from './auth/auth.module';
import { DocumentModule } from './document/document.module';
import { ProcessingModule } from './processing/processing.module';
import { PrismaService } from './prisma.service';

@Module({
  imports: [
    BullModule.forRoot({
      connection: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379', 10),
      },
    }),
    AuthModule,
    DocumentModule,
    ProcessingModule,
  ],
  providers: [PrismaService],
  exports: [PrismaService],
})
export class AppModule {}

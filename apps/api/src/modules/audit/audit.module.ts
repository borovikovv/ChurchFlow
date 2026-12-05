import { Global, Module } from '@nestjs/common';
import { AuditController } from './audit.controller';
import { AuditRepository } from './repositories/audit.repository';
import { AuditRetentionScheduler } from './audit-retention.scheduler';
import { AuditService } from './audit.service';
import { ScheduledJobsModule } from '../scheduled-jobs/scheduled-jobs.module';

@Global()
@Module({
  imports: [ScheduledJobsModule],
  controllers: [AuditController],
  providers: [AuditService, AuditRepository, AuditRetentionScheduler],
  exports: [AuditService],
})
export class AuditModule {}

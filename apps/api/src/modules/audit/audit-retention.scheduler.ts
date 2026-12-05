import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { ScheduledJobLockService } from '../scheduled-jobs/scheduled-job-lock.service';
import { resolveAuditLogRetentionCutoff } from './audit-retention';
import { AuditService } from './audit.service';

const AUDIT_RETENTION_JOB = 'audit-logs.retention';
const AUDIT_RETENTION_LOCK_TTL_MS = 30 * 60 * 1000;

@Injectable()
export class AuditRetentionScheduler {
  private readonly logger = new Logger(AuditRetentionScheduler.name);

  constructor(
    private readonly auditService: AuditService,
    private readonly scheduledJobLockService: ScheduledJobLockService,
  ) {}

  @Cron('0 50 3 * * *', {
    name: AUDIT_RETENTION_JOB,
    timeZone: 'Europe/Kyiv',
    waitForCompletion: true,
  })
  async handleRetention() {
    const cutoff = resolveAuditLogRetentionCutoff(new Date());

    const execution = await this.scheduledJobLockService.runOnce(
      AUDIT_RETENTION_JOB,
      () => this.auditService.purgeExpiredLogs(cutoff),
      { lockTtlMs: AUDIT_RETENTION_LOCK_TTL_MS },
    );

    if (execution.skipped) return;

    this.logger.log({
      event: 'Audit log retention scheduled job completed',
      cutoff: cutoff.toISOString(),
      result: execution.result,
    });
  }
}

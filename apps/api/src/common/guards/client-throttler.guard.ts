import { Injectable, type ExecutionContext } from '@nestjs/common';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Request } from 'express';
import { clientIpFromRequest } from '../auth/client-ip';

// What `@Throttle({ default: ... })` writes. The constant behind it is not exported by the
// package, and the throttler is registered under the name `default` in `app.module.ts`.
const DECLARED_LIMIT_KEY = 'THROTTLER:LIMIT' + 'default';

/**
 * Enforces the `@Throttle` limits declared on routes, per visitor address.
 *
 * Routes that declare no limit are left alone rather than given the module default. Server
 * rendered pages call the API from the web app's container for every visitor at once, so a
 * blanket limit on, say, public website pages would be one budget shared by everybody. The
 * routes that do declare one - sign-in, codes, invitation and claim tokens - are the ones worth
 * guessing at, and the web app forwards the visitor's address on every call it makes to them.
 */
@Injectable()
export class ClientThrottlerGuard extends ThrottlerGuard {
  protected override shouldSkip(context: ExecutionContext): Promise<boolean> {
    if (context.getType() !== 'http') {
      return Promise.resolve(true);
    }

    const declared = this.reflector.getAllAndOverride<unknown>(DECLARED_LIMIT_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    return Promise.resolve(declared === undefined);
  }

  protected override getTracker(request: Record<string, unknown>): Promise<string> {
    return Promise.resolve(clientIpFromRequest(request as unknown as Request) ?? 'unknown');
  }
}

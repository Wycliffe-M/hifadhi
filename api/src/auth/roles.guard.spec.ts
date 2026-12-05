import { ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';

// Builds a fake request context holding the given user (or none)
function contextFor(user?: { role: string }): ExecutionContext {
  return {
    getHandler: () => undefined,
    getClass: () => undefined,
    switchToHttp: () => ({ getRequest: () => ({ user }) }),
  } as unknown as ExecutionContext;
}

// Builds a guard whose route requires the given roles (or none)
function guardRequiring(required?: string[]): RolesGuard {
  const reflector = {
    getAllAndOverride: jest.fn().mockReturnValue(required),
  } as unknown as Reflector;
  return new RolesGuard(reflector);
}

describe('RolesGuard', () => {
  it('lets any logged-in user through when the route has no @Roles()', () => {
    const guard = guardRequiring(undefined);
    expect(guard.canActivate(contextFor({ role: 'FARMER' }))).toBe(true);
  });

  it('lets any user through when the required list is empty', () => {
    const guard = guardRequiring([]);
    expect(guard.canActivate(contextFor({ role: 'FARMER' }))).toBe(true);
  });

  it('allows an OFFICER on an OFFICER route', () => {
    const guard = guardRequiring(['OFFICER']);
    expect(guard.canActivate(contextFor({ role: 'OFFICER' }))).toBe(true);
  });

  it('blocks a FARMER on an OFFICER route', () => {
    const guard = guardRequiring(['OFFICER']);
    expect(guard.canActivate(contextFor({ role: 'FARMER' }))).toBe(false);
  });

  it('blocks an ADMIN on an OFFICER-only route', () => {
    const guard = guardRequiring(['OFFICER']);
    expect(guard.canActivate(contextFor({ role: 'ADMIN' }))).toBe(false);
  });

  it('blocks a request with no user attached', () => {
    const guard = guardRequiring(['OFFICER']);
    expect(guard.canActivate(contextFor(undefined))).toBe(false);
  });
});

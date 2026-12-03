import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AppRole, ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<AppRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    // No @Roles() on the route: any logged-in user may pass
    if (!required || required.length === 0) return true;

    const { user } = context.switchToHttp().getRequest<{
      user?: { role: AppRole };
    }>();
    // Returning false makes Nest respond 403 Forbidden
    return !!user && required.includes(user.role);
  }
}
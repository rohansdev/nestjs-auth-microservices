import { UnauthorizedException } from '@nestjs/common';
import { of } from 'rxjs';
import { CircuitBreaker } from '../common/circuit-breaker';
import { AuthClient } from './auth.client';

describe('AuthClient circuit breaker', () => {
  it('opens after repeated invalid token responses', async () => {
    const client = new AuthClient();

    (client as any).authService = {
      validateToken: jest.fn().mockReturnValue(
        of({
          valid: false,
          userId: null,
          email: null,
          error: 'Invalid or expired token.',
        }),
      ),
    };

    (client as any).breaker = new CircuitBreaker(2, 30000);

    await expect(client.validateToken('bad-token')).rejects.toThrow(
      UnauthorizedException,
    );
    await expect(client.validateToken('bad-token')).rejects.toThrow(
      UnauthorizedException,
    );

    expect((client as any).breaker['state']).toBe('OPEN');
  });
});

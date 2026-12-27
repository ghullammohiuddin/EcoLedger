import request from 'supertest';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../app';
import { signAccessToken, Role } from '../auth/auth.jwt';

const prismaMock = vi.hoisted(() => ({
  notification: {
    findMany: vi.fn(),
    updateMany: vi.fn(),
  },
}));

vi.mock('../../lib/prisma', () => ({
  prisma: prismaMock,
}));

const USER_ID = '55555555-5555-4555-8555-555555555555';
const NOTIFICATION_ID = '66666666-6666-4666-8666-666666666666';

function tokenFor(
  role: Role,
  organizationId?: string,
  userId = 'user-1'
) {
  return signAccessToken({
    id: userId,
    email: 'user@ecoledger.test',
    role,
    organizationId,
  });
}

describe('GET /api/v1/notifications', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects unauthenticated requests with 401', async () => {
    const res = await request(app).get('/api/v1/notifications');
    expect(res.status).toBe(401);
  });

  it('lists only the current user notifications', async () => {
    const notification = {
      id: NOTIFICATION_ID,
      userId: USER_ID,
      type: 'INFO',
      message: 'Welcome',
      meta: null,
      readAt: null,
      createdAt: new Date(),
    };
    prismaMock.notification.findMany.mockResolvedValue([notification]);

    const token = tokenFor(
      Role.SUSTAINABILITY_MANAGER,
      '11111111-1111-4111-8111-111111111111',
      USER_ID
    );
    const res = await request(app)
      .get('/api/v1/notifications')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0]).toMatchObject({
      id: NOTIFICATION_ID,
      userId: USER_ID,
      type: 'INFO',
      message: 'Welcome',
    });
    expect(prismaMock.notification.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: USER_ID } })
    );
  });
});

describe('PATCH /api/v1/notifications/:id/read', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('marks a notification as read for the owner only', async () => {
    prismaMock.notification.updateMany.mockResolvedValue({ count: 1 });

    const token = tokenFor(Role.ORG_ADMIN, '11111111-1111-4111-8111-111111111111');
    const res = await request(app)
      .patch(`/api/v1/notifications/${NOTIFICATION_ID}/read`)
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(prismaMock.notification.updateMany).toHaveBeenCalledWith({
      where: { id: NOTIFICATION_ID, userId: 'user-1' },
      data: { readAt: expect.any(Date) },
    });
  });

  it('rejects an invalid uuid with 400', async () => {
    const token = tokenFor(Role.ORG_ADMIN, '11111111-1111-4111-8111-111111111111');
    const res = await request(app)
      .patch('/api/v1/notifications/not-a-uuid/read')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });
});

import request from 'supertest';
import bcrypt from 'bcryptjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { app } from '../../app';
import { Role, signAccessToken, signPurposeToken, signRefreshToken } from './auth.jwt';

const prismaMock = vi.hoisted(() => ({
  user: {
    findUnique: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
  },
  organization: {
    create: vi.fn(),
  },
  $transaction: vi.fn(),
}));

const mailMock = vi.hoisted(() => ({
  sendMail: vi.fn(),
}));

vi.mock('../../lib/prisma', () => ({ prisma: prismaMock }));
vi.mock('../../lib/mailer', () => mailMock);

const ORG_ID = '11111111-1111-4111-8111-111111111111';
const USER_ID = '44444444-4444-4444-8444-444444444444';

describe('Auth email flow (/api/v1/auth)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    prismaMock.$transaction.mockImplementation(
      async (callback: (tx: typeof prismaMock) => unknown) => callback(prismaMock)
    );
    mailMock.sendMail.mockResolvedValue(undefined);
  });

  // ---------- REGISTER ----------

  it('registers a new organization + ORG_ADMIN and sends a verification email', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.organization.create.mockResolvedValue({ id: ORG_ID, name: 'Green Co' });
    prismaMock.user.create.mockResolvedValue({
      id: USER_ID,
      email: 'founder@green.test',
      name: 'Sara',
      role: 'ORG_ADMIN',
      organizationId: ORG_ID,
      emailVerified: false,
    });

    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Sara',
      email: 'Founder@Green.test',
      password: 'StrongPass1!',
      organizationName: 'Green Co',
      industry: 'Manufacturing',
    });

    expect(res.status).toBe(201);
    expect(res.body.data).toMatchObject({
      id: USER_ID,
      email: 'founder@green.test',
      role: 'ORG_ADMIN',
      organizationId: ORG_ID,
    });
    expect(prismaMock.organization.create).toHaveBeenCalledWith({
      data: { name: 'Green Co', industry: 'Manufacturing' },
    });
    expect(prismaMock.user.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          email: 'founder@green.test',
          role: 'ORG_ADMIN',
          organizationId: ORG_ID,
          emailVerified: false,
        }),
      })
    );
    expect(mailMock.sendMail).toHaveBeenCalledTimes(1);
    const sent = mailMock.sendMail.mock.calls[0][0];
    expect(sent.to).toBe('founder@green.test');
    expect(sent.text).toContain('/verify-email?token=');
  });

  it('hashes the password before storing it', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);
    prismaMock.organization.create.mockResolvedValue({ id: ORG_ID, name: 'Green Co' });
    prismaMock.user.create.mockResolvedValue({
      id: USER_ID,
      email: 'founder@green.test',
      name: 'Sara',
      role: 'ORG_ADMIN',
      organizationId: ORG_ID,
    });

    await request(app).post('/api/v1/auth/register').send({
      name: 'Sara',
      email: 'founder@green.test',
      password: 'StrongPass1!',
      organizationName: 'Green Co',
    });

    const storedHash = prismaMock.user.create.mock.calls[0][0].data.passwordHash;
    expect(storedHash).not.toBe('StrongPass1!');
    expect(await bcrypt.compare('StrongPass1!', storedHash)).toBe(true);
  });

  it('rejects a duplicate email with 409 and creates nothing', async () => {
    prismaMock.user.findUnique.mockResolvedValue({ id: USER_ID, email: 'founder@green.test' });

    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'Sara',
      email: 'founder@green.test',
      password: 'StrongPass1!',
      organizationName: 'Green Co',
    });

    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('AUTH_EMAIL_TAKEN');
    expect(prismaMock.$transaction).not.toHaveBeenCalled();
    expect(mailMock.sendMail).not.toHaveBeenCalled();
  });

  it('validates the register body with Zod (400)', async () => {
    const res = await request(app).post('/api/v1/auth/register').send({
      name: 'S',
      email: 'not-an-email',
      password: '123',
      organizationName: 'G',
    });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(prismaMock.user.findUnique).not.toHaveBeenCalled();
  });

  // ---------- VERIFY EMAIL ----------

  it('verifies an email with a valid verification token', async () => {
    const token = signPurposeToken({ id: USER_ID, email: 'founder@green.test' }, 'email-verify', '24h');
    prismaMock.user.findUnique.mockResolvedValue({
      id: USER_ID,
      email: 'founder@green.test',
      emailVerified: false,
    });
    prismaMock.user.update.mockResolvedValue({ id: USER_ID, emailVerified: true });

    const res = await request(app).post('/api/v1/auth/verify-email').send({ token });

    expect(res.status).toBe(200);
    expect(prismaMock.user.update).toHaveBeenCalledWith({
      where: { id: USER_ID },
      data: { emailVerified: true },
    });
  });

  it('rejects a token with the wrong purpose (access token) with 400', async () => {
    const accessToken = signAccessToken({
      id: USER_ID,
      email: 'founder@green.test',
      role: Role.ORG_ADMIN,
      organizationId: ORG_ID,
    });

    const res = await request(app).post('/api/v1/auth/verify-email').send({ token: accessToken });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('AUTH_INVALID_TOKEN');
    expect(prismaMock.user.update).not.toHaveBeenCalled();
  });

  it('rejects a garbage verification token with 400', async () => {
    const res = await request(app)
      .post('/api/v1/auth/verify-email')
      .send({ token: 'not-a-real-jwt-token' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('AUTH_INVALID_TOKEN');
  });

  // ---------- FORGOT PASSWORD ----------

  it('sends a reset email when the account exists', async () => {
    prismaMock.user.findUnique.mockResolvedValue({
      id: USER_ID,
      email: 'founder@green.test',
      name: 'Sara',
    });

    const res = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'founder@green.test' });

    expect(res.status).toBe(200);
    expect(mailMock.sendMail).toHaveBeenCalledTimes(1);
    expect(mailMock.sendMail.mock.calls[0][0].text).toContain('/reset-password?token=');
  });

  it('still returns 200 and sends nothing when the account does not exist', async () => {
    prismaMock.user.findUnique.mockResolvedValue(null);

    const res = await request(app)
      .post('/api/v1/auth/forgot-password')
      .send({ email: 'nobody@green.test' });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(mailMock.sendMail).not.toHaveBeenCalled();
  });

  // ---------- RESET PASSWORD ----------

  it('resets the password with a valid reset token', async () => {
    const token = signPurposeToken({ id: USER_ID, email: 'founder@green.test' }, 'password-reset', '1h');
    prismaMock.user.findUnique.mockResolvedValue({
      id: USER_ID,
      email: 'founder@green.test',
      name: 'Sara',
    });
    prismaMock.user.update.mockResolvedValue({ id: USER_ID });

    const res = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({ token, password: 'NewStrongPass1!' });

    expect(res.status).toBe(200);
    const updateArg = prismaMock.user.update.mock.calls[0][0];
    expect(updateArg.where).toEqual({ id: USER_ID });
    expect(await bcrypt.compare('NewStrongPass1!', updateArg.data.passwordHash)).toBe(true);
  });

  it('rejects a verification token on the reset route with 400', async () => {
    const token = signPurposeToken({ id: USER_ID, email: 'founder@green.test' }, 'email-verify', '24h');

    const res = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({ token, password: 'NewStrongPass1!' });

    expect(res.status).toBe(400);
    expect(prismaMock.user.update).not.toHaveBeenCalled();
  });

  it('validates the reset body with Zod (400)', async () => {
    const res = await request(app)
      .post('/api/v1/auth/reset-password')
      .send({ token: 'short', password: '123' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  // ---------- LOGIN VALIDATION ----------

  it('validates the login body with Zod (400)', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({ email: 'not-an-email' });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  // ---------- REFRESH ----------

  it('rejects refresh for an inactive user with 401', async () => {
    const refreshToken = signRefreshToken({
      id: USER_ID,
      email: 'inactive@green.test',
      role: Role.ORG_ADMIN,
      organizationId: ORG_ID,
    });
    prismaMock.user.findUnique.mockResolvedValue({
      id: USER_ID,
      email: 'inactive@green.test',
      isActive: false,
    });

    const res = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', `refreshToken=${refreshToken}`);

    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('AUTH_USER_INACTIVE');
  });

  it('refreshes access token for an active user', async () => {
    const refreshToken = signRefreshToken({
      id: USER_ID,
      email: 'active@green.test',
      role: Role.ORG_ADMIN,
      organizationId: ORG_ID,
    });
    prismaMock.user.findUnique.mockResolvedValue({
      id: USER_ID,
      email: 'active@green.test',
      isActive: true,
    });

    const res = await request(app)
      .post('/api/v1/auth/refresh')
      .set('Cookie', `refreshToken=${refreshToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  it('rejects login for an unverified user with 403 EMAIL_NOT_VERIFIED', async () => {
    const password = 'StrongPass1!';
    const passwordHash = await bcrypt.hash(password, 10);
    prismaMock.user.findUnique.mockResolvedValue({
      id: USER_ID,
      email: 'unverified@green.test',
      passwordHash,
      emailVerified: false,
    });

    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'unverified@green.test', password });

    expect(res.status).toBe(403);
    expect(res.body.error.code).toBe('EMAIL_NOT_VERIFIED');
  });
});

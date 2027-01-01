import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Router } from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env';
import { errorHandler } from './middleware/error-handler';
import { notFoundHandler } from './middleware/not-found';
import { apiLimiter } from './middleware/rate-limit';
import { healthRouter } from './modules/health/health.routes';
import authRouter from './modules/auth/auth.routes';
import { branchesRouter } from './modules/branches/branches.routes';
import { departmentsRouter } from './modules/departments/departments.routes';
import { emissionFactorsRouter } from './modules/emission-factors/emission-factors.routes';
import { consumptionRouter } from './modules/consumption/consumption.routes';
import { emissionsRouter } from './modules/emissions/emissions.routes';
import auditRouter from './modules/audit/audit.routes';
import notificationsRouter from './modules/notifications/notifications.routes';
import usersRouter from './modules/users/users.routes';
import organizationsRouter from './modules/organizations/organizations.routes';
import { evidenceRouter } from './modules/evidence/evidence.routes';
import { verificationRouter } from './modules/verification/verification.routes';
import { targetsRouter } from './modules/targets/targets.routes';
import inquiriesRouter from './modules/inquiries/inquiries.routes';
import publicReportsRouter from './modules/reports/reports.routes';
import invitesRouter from './modules/invites/invites.routes';
import assessmentTemplatesRouter from './modules/assessment-templates/assessment-templates.routes';
import assessmentsRouter from './modules/assessments/assessments.routes';
import suppliersRouter from './modules/suppliers/suppliers.routes';

export const app = express();

app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin: env.FRONTEND_URL,
    credentials: true,
  })
);
app.use(cookieParser());
app.use(express.json({ limit: '1mb' }));

if (env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

app.use('/api/v1', apiLimiter);

const apiRouter = Router();
apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/branches', branchesRouter);
apiRouter.use('/departments', departmentsRouter);
apiRouter.use('/emission-factors', emissionFactorsRouter);
apiRouter.use('/consumption-records', consumptionRouter);
apiRouter.use('/consumption-records', evidenceRouter);
apiRouter.use('/emissions', emissionsRouter);
apiRouter.use('/audit-logs', auditRouter);
apiRouter.use('/notifications', notificationsRouter);
apiRouter.use('/users', usersRouter);
apiRouter.use('/organizations', organizationsRouter);
apiRouter.use('/verification', verificationRouter);
apiRouter.use('/targets', targetsRouter);
apiRouter.use('/inquiries', inquiriesRouter);
apiRouter.use('/public/reports', publicReportsRouter);
apiRouter.use('/invites', invitesRouter);
apiRouter.use('/assessment-templates', assessmentTemplatesRouter);
apiRouter.use('/assessments', assessmentsRouter);
apiRouter.use('/suppliers', suppliersRouter);

app.use('/api/v1', apiRouter);

app.use(notFoundHandler);
app.use(errorHandler);

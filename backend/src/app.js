import cors from 'cors';
import express from 'express';
import morgan from 'morgan';
import { authRouter } from './routes/authRoutes.js';
import { attendanceRouter } from './routes/attendanceRoutes.js';
import { courseRouter } from './routes/courseRoutes.js';
import { dashboardRouter } from './routes/dashboardRoutes.js';
import { facultyRouter } from './routes/facultyRoutes.js';
import { feeRouter } from './routes/feeRoutes.js';
import { studentRouter } from './routes/studentRoutes.js';
import { testingRouter } from './routes/testingRoutes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { sendSuccess } from './utils/apiResponse.js';

const app = express();
const allowedOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173').split(',').map((origin) => origin.trim()).filter(Boolean);

app.disable('x-powered-by');
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('This origin is not allowed by CORS.'));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json({ limit: '1mb' }));
if (process.env.NODE_ENV !== 'test') app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

app.get('/health', (req, res) => sendSuccess(res, {
  status: 'ok',
  environment: process.env.NODE_ENV || 'development',
  timestamp: new Date().toISOString(),
}, { message: 'College Management API is healthy.' }));

app.use('/api/auth', authRouter);
app.use('/api/dashboard', dashboardRouter);
app.use('/api/students', studentRouter);
app.use('/api/faculty', facultyRouter);
app.use('/api/courses', courseRouter);
app.use('/api/attendance', attendanceRouter);
app.use('/api/fees', feeRouter);
app.use('/api/testing', testingRouter);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;

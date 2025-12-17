import express, { Application } from 'express';
import session from 'express-session';
import cors from 'cors';
import { config } from './config/env';
import authRoutes from './routes/auth.routes';
import patientRoutes from './routes/patient.routes';
import appointmentRoutes from './routes/appointment.routes';
import { errorHandler } from './middleware/error.middleware';
import './types/session.types';

const app: Application = express();

// CORS configuration
app.use(cors({
    origin: config.frontend.url,
    credentials: true,
}));

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Session middleware
app.use(session({
    secret: config.session.secret,
    resave: false,
    saveUninitialized: false,
    cookie: {
        secure: config.nodeEnv === 'production',
        httpOnly: true,
        maxAge: config.session.maxAge,
        sameSite: config.nodeEnv === 'production' ? 'none' : 'lax',
    },
}));

// Health check endpoint
app.get('/health', (req, res) => {
    res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        environment: config.nodeEnv,
    });
});

// API routes
app.use('/auth', authRoutes);
app.use('/api/patient', patientRoutes);
app.use('/api/appointments', appointmentRoutes);

// Error handling middleware (must be last)
app.use(errorHandler);

export default app;

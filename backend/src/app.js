import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import pool from './config/database.js';
import sessionMiddleware from './config/session.js';
import authRoutes from './routes/authRoutes.js';

const app = express();

app.disable('x-powered-by');

const allowedOrigins = (process.env.CORS_ORIGINS || '')
    .split(',')
    .map(origin => origin.trim())
    .filter(Boolean);

app.use(helmet());

app.use(cors({
    origin: allowedOrigins.length > 0 ? allowedOrigins : false,
    credentials: true
}));

app.use(express.json({ limit: '10kb' }));

// Establish the PostgreSQL-backed session before authentication routes.
app.use(sessionMiddleware);

app.get('/api/health', async (req, res, next) => {
    try {
        await pool.query('SELECT 1');

        return res.status(200).json({
            success: true,
            status: 'ok',
            database: 'connected'
        });
    } catch (error) {
        return next(error);
    }
});

app.use('/api/auth', authRoutes);

app.use((req, res) => {
    return res.status(404).json({
        success: false,
        error: {
            code: 'NOT_FOUND',
            message: 'The requested API endpoint was not found.'
        }
    });
});

app.use((error, req, res, next) => {
    if (res.headersSent) {
        return next(error);
    }

    if (error.type === 'entity.parse.failed') {
        return res.status(400).json({
            success: false,
            error: {
                code: 'INVALID_JSON',
                message: 'Request body contains invalid JSON.'
            }
        });
    }

    if (error.type === 'entity.too.large') {
        return res.status(413).json({
            success: false,
            error: {
                code: 'PAYLOAD_TOO_LARGE',
                message: 'Request body is too large.'
            }
        });
    }

    console.error('Unhandled API error:', error);

    return res.status(500).json({
        success: false,
        error: {
            code: 'INTERNAL_SERVER_ERROR',
            message: 'An unexpected error occurred.'
        }
    });
});

export default app;

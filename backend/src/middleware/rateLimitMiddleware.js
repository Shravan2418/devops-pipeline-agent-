import { rateLimit } from 'express-rate-limit';

export const loginRateLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    handler: (req, res) => {
        return res.status(429).json({
            success: false,
            error: {
                code: 'TOO_MANY_LOGIN_ATTEMPTS',
                message: 'Too many login attempts. Please try again later.'
            }
        });
    }
});

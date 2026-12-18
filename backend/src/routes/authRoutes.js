import { Router } from 'express';

import {
    register,
    login,
    currentUser,
    logout
} from '../controllers/authController.js';

import { requireAuth } from '../middleware/authMiddleware.js';

import {
    issueCsrfToken,
    requireCsrfToken
} from '../middleware/csrfMiddleware.js';

import {
    loginRateLimiter
} from '../middleware/rateLimitMiddleware.js';

const router = Router();

router.get('/csrf-token', issueCsrfToken);

router.post('/register', requireCsrfToken, register);

router.post(
    '/login',
    loginRateLimiter,
    requireCsrfToken,
    login
);

router.get('/me', requireAuth, currentUser);

router.post('/logout', requireAuth, requireCsrfToken, logout);

export default router;

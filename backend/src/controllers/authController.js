import {
    AuthServiceError,
    registerUser,
    loginUser
} from '../services/authService.js';

import { sessionCookieName } from '../config/session.js';

function sendAuthError(error, res, next) {
    if (error instanceof AuthServiceError) {
        return res.status(error.statusCode).json({
            success: false,
            error: {
                code: error.code,
                message: error.message
            }
        });
    }

    return next(error);
}

export async function register(req, res, next) {
    try {
        const user = await registerUser(req.body);

        return res.status(201).json({
            success: true,
            message: 'Account created successfully.',
            data: { user }
        });
    } catch (error) {
        return sendAuthError(error, res, next);
    }
}

export async function login(req, res, next) {
    try {
        const user = await loginUser(req.body);

        await new Promise((resolve, reject) => {
            req.session.regenerate(error => {
                if (error) reject(error);
                else resolve();
            });
        });

        req.session.user = {
            id: user.id,
            fullName: user.full_name,
            email: user.email
        };

        await new Promise((resolve, reject) => {
            req.session.save(error => {
                if (error) reject(error);
                else resolve();
            });
        });

        return res.status(200).json({
            success: true,
            message: 'Login successful.',
            data: {
                user: req.session.user
            }
        });
    } catch (error) {
        return sendAuthError(error, res, next);
    }
}

export function currentUser(req, res) {
    return res.status(200).json({
        success: true,
        data: {
            user: req.authenticatedUser
        }
    });
}

export function logout(req, res, next) {
    req.session.destroy(error => {
        if (error) {
            return next(error);
        }

        res.clearCookie(sessionCookieName, {
            path: '/',
            httpOnly: true,
            sameSite: 'lax',
            secure: process.env.NODE_ENV === 'production'
        });

        return res.status(200).json({
            success: true,
            message: 'Logout successful.'
        });
    });
}

import { randomBytes, timingSafeEqual } from 'node:crypto';

export function issueCsrfToken(req, res, next) {
    if (!req.session.csrfToken) {
        req.session.csrfToken = randomBytes(32).toString('base64url');
    }

    req.session.save((error) => {
        if (error) return next(error);

        res.set('Cache-Control', 'no-store');

        return res.status(200).json({
            success: true,
            data: {
                csrfToken: req.session.csrfToken
            }
        });
    });
}

export function requireCsrfToken(req, res, next) {
    const expected = req.session?.csrfToken;
    const supplied = req.get('X-CSRF-Token');

    if (
        typeof expected !== 'string' ||
        typeof supplied !== 'string' ||
        !/^[A-Za-z0-9_-]{43}$/.test(supplied) ||
        supplied.length !== expected.length
    ) {
        return res.status(403).json({
            success: false,
            error: {
                code: 'CSRF_INVALID',
                message: 'Missing or invalid CSRF token.'
            }
        });
    }

    const expectedBuffer = Buffer.from(expected);
    const suppliedBuffer = Buffer.from(supplied);

    if (!timingSafeEqual(expectedBuffer, suppliedBuffer)) {
        return res.status(403).json({
            success: false,
            error: {
                code: 'CSRF_INVALID',
                message: 'Missing or invalid CSRF token.'
            }
        });
    }

    return next();
}

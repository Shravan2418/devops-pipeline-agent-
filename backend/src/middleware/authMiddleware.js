export function requireAuth(req, res, next) {
    if (!req.session?.user?.id) {
        return res.status(401).json({
            success: false,
            error: {
                code: 'UNAUTHORIZED',
                message: 'Please log in to access this resource.'
            }
        });
    }

    req.authenticatedUser = req.session.user;

    return next();
}

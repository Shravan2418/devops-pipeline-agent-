import 'dotenv/config';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import pool from './database.js';

const secret = process.env.SESSION_SECRET;

if (!secret || secret.length < 32) {
    throw new Error('SESSION_SECRET is missing or too short.');
}

const PgSessionStore = connectPgSimple(session);

const sessionStore = new PgSessionStore({
    pool,
    tableName: 'user_sessions',
    createTableIfMissing: true
});

export const sessionCookieName = 'devops.sid';

const sessionMiddleware = session({
    name: sessionCookieName,
    secret,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    rolling: true,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 8 * 60 * 60 * 1000,
        path: '/'
    }
});

export default sessionMiddleware;

import argon2 from 'argon2';
import pool from '../config/database.js';

const ARGON2_OPTIONS = {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1
};

export class AuthServiceError extends Error {
    constructor(message, statusCode, code) {
        super(message);
        this.name = 'AuthServiceError';
        this.statusCode = statusCode;
        this.code = code;
    }
}

function validateRegistration({ fullName, email, password }) {
    if (
        typeof fullName !== 'string' ||
        typeof email !== 'string' ||
        typeof password !== 'string'
    ) {
        throw new AuthServiceError(
            'Name, email and password are required.',
            400,
            'INVALID_INPUT'
        );
    }

    const normalizedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (
        normalizedName.length === 0 ||
        normalizedName.length > 100
    ) {
        throw new AuthServiceError(
            'Name must contain between 1 and 100 characters.',
            400,
            'INVALID_NAME'
        );
    }

    if (
        normalizedEmail.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
        throw new AuthServiceError(
            'Please provide a valid email address.',
            400,
            'INVALID_EMAIL'
        );
    }

    const passwordLength = [...password].length;
    const passwordBytes = Buffer.byteLength(password, 'utf8');

    if (passwordLength < 15 || passwordLength > 128) {
        throw new AuthServiceError(
            'Password must contain between 15 and 128 characters.',
            400,
            'INVALID_PASSWORD'
        );
    }

    if (passwordBytes > 1024) {
        throw new AuthServiceError(
            'Password is too long.',
            400,
            'INVALID_PASSWORD'
        );
    }

    return {
        fullName: normalizedName,
        email: normalizedEmail,
        password
    };
}

export async function registerUser(input) {
    const { fullName, email, password } =
        validateRegistration(input ?? {});

    const passwordHash = await argon2.hash(
        password,
        ARGON2_OPTIONS
    );

    try {
        const result = await pool.query(
            `INSERT INTO public.users
                (full_name, email, password_hash)
             VALUES ($1, $2, $3)
             RETURNING id, full_name, email, created_at, updated_at`,
            [fullName, email, passwordHash]
        );

        return result.rows[0];
    } catch (error) {
        if (
            error.code === '23505' &&
            error.constraint === 'users_email_unique_idx'
        ) {
            throw new AuthServiceError(
                'An account with this email already exists.',
                409,
                'EMAIL_ALREADY_REGISTERED'
            );
        }

        throw error;
    }
}

export async function loginUser(input) {
    const { email, password } = input ?? {};

    if (
        typeof email !== 'string' ||
        typeof password !== 'string' ||
        email.trim().length === 0 ||
        email.trim().length > 254 ||
        password.length === 0 ||
        Buffer.byteLength(password, 'utf8') > 1024
    ) {
        throw new AuthServiceError(
            'A valid email and password are required.',
            400,
            'INVALID_INPUT'
        );
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
        throw new AuthServiceError(
            'A valid email and password are required.',
            400,
            'INVALID_INPUT'
        );
    }

    const result = await pool.query(
        `SELECT id, full_name, email, password_hash
         FROM public.users
         WHERE email = $1
         LIMIT 1`,
        [normalizedEmail]
    );

    const user = result.rows[0];

    if (!user) {
        throw new AuthServiceError(
            'Invalid email or password.',
            401,
            'INVALID_CREDENTIALS'
        );
    }

    const passwordMatches = await argon2.verify(
        user.password_hash,
        password
    );

    if (!passwordMatches) {
        throw new AuthServiceError(
            'Invalid email or password.',
            401,
            'INVALID_CREDENTIALS'
        );
    }

    return {
        id: user.id,
        full_name: user.full_name,
        email: user.email
    };
}

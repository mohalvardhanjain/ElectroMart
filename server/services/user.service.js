import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import { z } from 'zod'


import {
    findUserByEmail,
    createUser
} from '../repositories/user.repository.js'

// Validate registration input
const registerSchema = z.object({
    name: z.string()
        .trim()
        .min(2, 'Name must contain at least 2 characters')
        .max(100),

    email: z.string()
        .trim()
        .email('Invalid email address')
        .transform(value => value.toLowerCase()),

    password: z.string()
        .min(8, 'Password must contain at least 8 characters')
})

// Registration business logic
export const registerUser = async (userData) => {

    // 1. Validate input
    const validatedData = registerSchema.parse(userData)

    const { name, email, password } = validatedData

    // 2. Check whether the email already exists
    const existingUser = await findUserByEmail(email)

    if (existingUser) {
        const error = new Error('Email is already registered')
        error.statusCode = 409
        throw error
    }

    // 3. Hash the password
    const passwordHash = await bcrypt.hash(password, 12)

    // 4. Create user in PostgreSQL
    try {
        const newUser = await createUser(
            name,
            email,
            passwordHash
        )

        return newUser

    } catch (error) {
        if (error.code === '23505') {
            const duplicateError = new Error(
                'Email is already registered'
            )

            duplicateError.statusCode = 409
            throw duplicateError
        }

        throw error
    }
}

export const loginUser = async (userData) => {

    // 1. Validate login input
    const loginSchema = z.object({
        email: z.string()
            .trim()
            .email('Invalid email address')
            .transform(value => value.toLowerCase()),

        password: z.string()
            .min(1, 'Password is required')
    })

    const validatedData = loginSchema.parse(userData)

    const { email, password } = validatedData

    // 2. Find user in database
    const user = await findUserByEmail(email)

    if (!user) {
        const error = new Error('Invalid email or password')
        error.statusCode = 401
        throw error
    }

    // 3. Compare supplied password with stored hash
    const isPasswordCorrect = await bcrypt.compare(
        password,
        user.password_hash
    )

    if (!isPasswordCorrect) {
        const error = new Error('Invalid email or password')
        error.statusCode = 401
        throw error
    }

    // 4. Generate JWT
    const token = jwt.sign(
        {
            id: user.id,
            role: user.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRES_IN
        }
    )

    // 5. Return token and safe user information
    return {
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    }
}
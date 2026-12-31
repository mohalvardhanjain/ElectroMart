import pool from '../config/db.js'

export const findUserByEmail = async (email) => {
    const query = `
        SELECT id, name, email, password_hash, role
        FROM users
        WHERE email = $1
    `

    const result = await pool.query(query, [email])

    return result.rows[0]
}

export const createUser = async (name, email, passwordHash) => {
    const query = `
        INSERT INTO users (name, email, password_hash)
        VALUES ($1, $2, $3)
        RETURNING id, name, email, role, created_at
    `

    const result = await pool.query(query, [
        name,
        email,
        passwordHash
    ])

    return result.rows[0]
}
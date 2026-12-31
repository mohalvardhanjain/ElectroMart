import {
    registerUser,
    loginUser
} from '../services/user.service.js'

export const register = async (req, res, next) => {
    try {
        const newUser = await registerUser(req.body)

        res.status(201).json({
            success: true,
            message: 'User registered successfully',
            user: newUser
        })
    } catch (error) {
        next(error)
    }
}

export const login = async (req, res, next) => {
    try {
        const result = await loginUser(req.body)

        res.status(200).json({
            success: true,
            message: 'Login successful',
            user: result.user,
            token: result.token
        })
    } catch (error) {
        next(error)
    }
}
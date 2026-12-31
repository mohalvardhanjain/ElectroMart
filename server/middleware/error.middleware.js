import { ZodError } from 'zod'

const errorHandler = (err, req, res, next) => {
    console.error(err)

    // Zod validation errors
    if (err instanceof ZodError) {
        return res.status(400).json({
            success: false,
            message: 'Validation failed',
            errors: err.issues.map(issue => ({
                field: issue.path.join('.'),
                message: issue.message
            }))
        })
    }

    // Other application errors
    const statusCode = err.statusCode || 500

    res.status(statusCode).json({
        success: false,
        message: err.statusCode
            ? err.message
            : 'Internal server error'
    })
}

export default errorHandler
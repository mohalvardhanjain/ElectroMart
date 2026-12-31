import jwt from 'jsonwebtoken'

const authenticate = (req, res, next) => {
    try {
        // 1. Get token from Authorization header
        const authHeader = req.headers.authorization

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({
                success: false,
                message: 'Authentication required'
            })
        }

        const token = authHeader.split(' ')[1]

        // 2. Verify token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        )

        // 3. Attach user information to request
        req.user = decoded

        next()

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Invalid or expired token'
        })
    }
}

export default authenticate
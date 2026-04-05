const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
    // 1. Get token from request headers
    // Frontend sends: Authorization: Bearer <token>
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'No token, access denied' });
    }

    // 2. Extract just the token part (remove "Bearer ")
    const token = authHeader.split(' ')[1];

    try {
        // 3. Verify the token using your secret key
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 4. Attach user info to request so next function can use it
        req.user = decoded;

        // 5. Call next() to move to the actual route handler
        next();

    } catch (error) {
        return res.status(401).json({ message: 'Invalid token' });
    }
};

module.exports = protect;

const jwt = require("jsonwebtoken");

// Verify whether the user has a valid JWT token
const authenticateToken = (req, res, next) => {
    const authHeader = req.headers.authorization;

    // Extract token from Authorization header
    const token = authHeader && authHeader.startsWith("Bearer ")
        ? authHeader.split(" ")[1]
        : null;

    // Reject requests without a token
    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Access token required"
        });
    }

    try {
        // Verify token using our secret key
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Store logged-in user's information in request
        req.user = decoded;

        // Continue to the next middleware or route
        next();

    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid or expired token"
        });
    }
};

// Check whether the logged-in user has the required role
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {

        if (!req.user || !allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to access this resource"
            });
        }

        next();
    };
};

module.exports = {
    authenticateToken,
    authorizeRoles
};

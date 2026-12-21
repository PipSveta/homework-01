"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.jwtMiddleware = jwtMiddleware;
exports.requireAdmin = requireAdmin;
const utils_1 = require("../utils");
function jwtMiddleware(req, res, next) {
    const header = req.headers.authorization;
    if (!header?.startsWith('Bearer ')) {
        res.status(401).json({ error: 'Missing or invalid Authorization header' });
        return;
    }
    const token = header.slice('Bearer '.length);
    const payload = (0, utils_1.verifyJwt)(token);
    if (!payload) {
        res.status(401).json({ error: 'Invalid token' });
        return;
    }
    req.user = { id: payload.sub, email: payload.email, role: payload.role };
    next();
}
function requireAdmin(req, res, next) {
    if (!req.user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
    }
    if (req.user.role !== 'admin') {
        res.status(403).json({ error: 'Forbidden' });
        return;
    }
    next();
}

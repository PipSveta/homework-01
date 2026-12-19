"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.register = register;
exports.login = login;
const zod_1 = require("zod");
const db_1 = require("../db");
const utils_1 = require("../utils");
const utils_2 = require("../utils");
const RegisterSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(8).max(128),
});
const LoginSchema = zod_1.z.object({
    email: zod_1.z.string().email(),
    password: zod_1.z.string().min(8).max(128),
});
async function register(req, res) {
    const parsed = RegisterSchema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: parsed.error.flatten() });
        return;
    }
    const { email, password } = parsed.data;
    const db = await (0, db_1.readDb)();
    if (db.users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
        res.status(409).json({ error: 'Email already registered' });
        return;
    }
    const passwordHash = await (0, utils_2.hashPassword)(password);
    const user = {
        id: (0, utils_1.newId)(),
        email,
        passwordHash,
        role: 'user',
        createdAt: new Date().toISOString(),
    };
    db.users.push(user);
    await (0, db_1.writeDb)(db);
    const token = (0, utils_2.signJwt)({ id: user.id, email: user.email, role: user.role });
    res.status(201).json({ token, user: { id: user.id, email: user.email, role: user.role } });
}
async function login(req, res) {
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: parsed.error.flatten() });
        return;
    }
    const { email, password } = parsed.data;
    const db = await (0, db_1.readDb)();
    const user = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
    if (!user) {
        res.status(401).json({ error: 'Invalid credentials' });
        return;
    }
    const ok = await (0, utils_2.verifyPassword)(password, user.passwordHash);
    if (!ok) {
        res.status(401).json({ error: 'Invalid credentials' });
        return;
    }
    const token = (0, utils_2.signJwt)({ id: user.id, email: user.email, role: user.role });
    res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
}

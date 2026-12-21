"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.me = me;
exports.changePassword = changePassword;
const zod_1 = require("zod");
const db_1 = require("../db");
const utils_1 = require("../utils");
const ChangePasswordSchema = zod_1.z.object({
    currentPassword: zod_1.z.string().min(1),
    newPassword: zod_1.z.string().min(8).max(50).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, 'Password must contain at least one lowercase letter, one uppercase letter, one digit, and one special character'),
});
async function me(req, res) {
    if (!req.user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
    }
    const db = await (0, db_1.readDb)();
    const user = db.users.find(u => u.id === req.user.id);
    if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
    }
    // Participation history
    const votes = db.votes.filter(v => v.userId === user.id);
    const surveysMap = new Map(db.surveys.map(s => [s.id, s]));
    const history = votes.map(v => {
        const survey = surveysMap.get(v.surveyId);
        return survey ? {
            surveyId: survey.id,
            question: survey.question,
            publicId: survey.publicId,
            chosenOptionId: v.optionId,
            votedAt: v.createdAt,
        } : null;
    }).filter(Boolean);
    res.json({ id: user.id, email: user.email, role: user.role, history });
}
async function changePassword(req, res) {
    if (!req.user) {
        res.status(401).json({ error: 'Unauthorized' });
        return;
    }
    const parsed = ChangePasswordSchema.safeParse(req.body);
    if (!parsed.success) {
        res.status(400).json({ error: parsed.error.flatten() });
        return;
    }
    const { currentPassword, newPassword } = parsed.data;
    const db = await (0, db_1.readDb)();
    // Знаходимо користувача в базі даних
    const user = db.users.find(u => u.id === req.user.id);
    if (!user) {
        res.status(404).json({ error: 'User not found' });
        return;
    }
    // Перевіряємо поточний пароль
    const isCurrentPasswordValid = await (0, utils_1.verifyPassword)(currentPassword, user.passwordHash);
    if (!isCurrentPasswordValid) {
        res.status(400).json({ error: 'Current password is incorrect', message: 'Поточний пароль невірний' });
        return;
    }
    // Перевіряємо, чи новий пароль не співпадає з поточним
    if (currentPassword === newPassword) {
        res.status(400).json({ error: 'New password must be different from current password', message: 'Новий пароль має відрізнятися від поточного' });
        return;
    }
    // Гешуємо новий пароль і оновлюємо користувача
    const newPasswordHash = await (0, utils_1.hashPassword)(newPassword);
    user.passwordHash = newPasswordHash;
    await (0, db_1.writeDb)(db);
    res.json({
        message: 'Пароль успішно змінено',
        success: true
    });
}

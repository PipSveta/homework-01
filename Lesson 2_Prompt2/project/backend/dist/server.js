"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
// @ts-ignore
const cors_1 = __importDefault(require("cors"));
const authRoutes_1 = require("./routes/authRoutes");
const userRoutes_1 = require("./routes/userRoutes");
const surveyRoutes_1 = require("./routes/surveyRoutes");
const db_1 = require("./db");
const utils_1 = require("./utils");
// @ts-ignore
const swagger_ui_express_1 = __importDefault(require("swagger-ui-express"));
const swagger_1 = require("./swagger");
const app = (0, express_1.default)();
app.use((0, cors_1.default)({ origin: ['http://localhost:4200', 'http://localhost:5173'], credentials: false }));
app.use(express_1.default.json());
// Swagger UI and JSON
app.use('/api-docs', swagger_ui_express_1.default.serve, swagger_ui_express_1.default.setup(swagger_1.swaggerSpec));
app.get('/api-docs.json', (_req, res) => res.json(swagger_1.swaggerSpec));
app.get('/api/health', (_req, res) => res.json({ ok: true }));
app.use('/api/auth', authRoutes_1.authRouter);
app.use('/api/users', userRoutes_1.userRouter);
app.use('/api/surveys', surveyRoutes_1.surveyRouter);
async function seedInitialData() {
    const db = await (0, db_1.readDb)();
    // If already populated (admin + 3+ surveys + 10+ users + some votes), skip seeding
    const hasAdmin = db.users.some(u => u.role === 'admin');
    const hasEnoughUsers = db.users.filter(u => u.role === 'user').length >= 10;
    const hasEnoughSurveys = db.surveys.length >= 3;
    const hasAnyVotes = db.votes.length > 0;
    if (hasAdmin && hasEnoughUsers && hasEnoughSurveys && hasAnyVotes) {
        return;
    }
    // Admin
    const adminEmail = 'admin@example.com';
    let admin = db.users.find(u => u.email.toLowerCase() === adminEmail);
    if (!admin) {
        const adminPasswordHash = await (0, utils_1.hashPassword)('Admin123!');
        admin = { id: (0, utils_1.newId)(), email: adminEmail, passwordHash: adminPasswordHash, role: 'admin', createdAt: new Date().toISOString() };
        db.users.push(admin);
        // eslint-disable-next-line no-console
        console.log('Seeded admin user admin@example.com / Admin123!');
    }
    // 10 users
    for (let i = 1; i <= 10; i++) {
        const email = `user${i}@example.com`;
        const exists = db.users.some(u => u.email.toLowerCase() === email);
        if (!exists) {
            const passwordHash = await (0, utils_1.hashPassword)(`User${i}123!`);
            db.users.push({ id: (0, utils_1.newId)(), email, passwordHash, role: 'user', createdAt: new Date().toISOString() });
        }
    }
    // 3 Angular-themed surveys
    const angularSurveys = [
        {
            question: 'Яку версію Angular ви зараз використовуєте?',
            options: ['v14', 'v15', 'v16', 'v17+'],
        },
        {
            question: 'Який підхід до стану ви надаєте перевагу в Angular?',
            options: ['RxJS services', 'NgRx', 'Component Store', 'Signals'],
        },
        {
            question: 'Який рендеринг ви використовуєте для продакшену?',
            options: ['CSR', 'SSR (Angular Universal)', 'SSG/Prerender', 'Hybrid'],
        },
    ];
    const hasAnyAngularSurvey = db.surveys.some(s => angularSurveys.some(a => a.question === s.question));
    if (!hasAnyAngularSurvey) {
        for (const s of angularSurveys) {
            const surveyId = (0, utils_1.newId)();
            db.surveys.push({
                id: surveyId,
                question: s.question,
                options: s.options.map(text => ({ id: (0, utils_1.newId)(), text })),
                publicId: (0, utils_1.newPublicId)(),
                createdByUserId: admin.id,
                createdAt: new Date().toISOString(),
            });
        }
        // eslint-disable-next-line no-console
        console.log('Seeded 3 Angular-themed surveys');
    }
    // Seed votes from users for each survey (1 vote per user per survey)
    const userIds = db.users.filter(u => u.role === 'user').map(u => u.id);
    for (const survey of db.surveys) {
        for (const userId of userIds) {
            const already = db.votes.some(v => v.surveyId === survey.id && v.userId === userId);
            if (already)
                continue;
            if (survey.options.length === 0)
                continue;
            const randomOption = survey.options[Math.floor(Math.random() * survey.options.length)];
            db.votes.push({ id: (0, utils_1.newId)(), surveyId: survey.id, userId, optionId: randomOption.id, createdAt: new Date().toISOString() });
        }
    }
    await (0, db_1.writeDb)(db);
}
const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
seedInitialData().then(() => {
    app.listen(PORT, () => {
        // eslint-disable-next-line no-console
        console.log(`API listening on http://localhost:${PORT}`);
        console.log(`Swager on http://localhost:${PORT}/api-docs`);
    });
});

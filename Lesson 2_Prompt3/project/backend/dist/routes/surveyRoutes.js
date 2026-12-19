"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.surveyRouter = void 0;
const express_1 = require("express");
const surveysController_1 = require("../controllers/surveysController");
const auth_1 = require("../middleware/auth");
exports.surveyRouter = (0, express_1.Router)();
// User endpoints (перед параметризованими маршрутами)
exports.surveyRouter.get('/list', auth_1.jwtMiddleware, surveysController_1.listSurveysUser);
exports.surveyRouter.get('/my/completed', auth_1.jwtMiddleware, surveysController_1.getMyCompletedSurveys);
// Admin
exports.surveyRouter.get('/', auth_1.jwtMiddleware, auth_1.requireAdmin, surveysController_1.listSurveysAdmin);
exports.surveyRouter.post('/', auth_1.jwtMiddleware, auth_1.requireAdmin, surveysController_1.createSurvey);
exports.surveyRouter.get('/user/:userId/completed', auth_1.jwtMiddleware, auth_1.requireAdmin, surveysController_1.getUserCompletedSurveys);
exports.surveyRouter.get('/:id', auth_1.jwtMiddleware, auth_1.requireAdmin, surveysController_1.getSurveyAdmin);
exports.surveyRouter.put('/:id', auth_1.jwtMiddleware, auth_1.requireAdmin, surveysController_1.updateSurvey);
exports.surveyRouter.delete('/:id', auth_1.jwtMiddleware, auth_1.requireAdmin, surveysController_1.deleteSurvey);
// Public
exports.surveyRouter.get('/public/:publicId', surveysController_1.getSurveyPublic);
exports.surveyRouter.post('/public/:publicId/vote', auth_1.jwtMiddleware, surveysController_1.votePublic);
exports.surveyRouter.get('/public/:publicId/results', auth_1.jwtMiddleware, surveysController_1.resultsPublic);

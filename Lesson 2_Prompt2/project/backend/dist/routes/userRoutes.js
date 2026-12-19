"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRouter = void 0;
const express_1 = require("express");
const usersController_1 = require("../controllers/usersController");
const auth_1 = require("../middleware/auth");
exports.userRouter = (0, express_1.Router)();
exports.userRouter.get('/me', auth_1.jwtMiddleware, usersController_1.me);
exports.userRouter.put('/change-password', auth_1.jwtMiddleware, usersController_1.changePassword);

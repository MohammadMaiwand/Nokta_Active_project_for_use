"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestContextMiddleware = requestContextMiddleware;
exports.requestSanitizationMiddleware = requestSanitizationMiddleware;
exports.csrfProtectionMiddleware = csrfProtectionMiddleware;
const crypto_1 = __importDefault(require("crypto"));
const env_1 = require("../config/env");
const response_1 = require("../helpers/response");
const permissionService_1 = require("../services/permissionService");
const requestSanitizer_1 = require("../utils/requestSanitizer");
const permissionService = new permissionService_1.PermissionService();
function hasBearerAuthorization(req) {
    const authorization = req.get('authorization') ?? '';
    return /^Bearer\s+\S+/i.test(authorization);
}
function isCsrfExemptRequest(req) {
    if (hasBearerAuthorization(req)) {
        return true;
    }
    const pathname = req.originalUrl.split('?')[0];
    return permissionService.isPublicRoute(pathname, req.method);
}
function requestContextMiddleware(req, res, next) {
    req.requestId = crypto_1.default.randomUUID();
    res.setHeader('x-request-id', req.requestId);
    next();
}
function requestSanitizationMiddleware(req, _res, next) {
    req.body = (0, requestSanitizer_1.sanitizePayload)(req.body);
    req.query = (0, requestSanitizer_1.sanitizePayload)(req.query);
    req.params = (0, requestSanitizer_1.sanitizePayload)(req.params);
    next();
}
function csrfProtectionMiddleware(req, res, next) {
    const stateChanging = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase());
    if (!stateChanging || !req.headers.cookie || isCsrfExemptRequest(req)) {
        return next();
    }
    const csrfToken = req.get(env_1.config.csrfHeaderName);
    if (!csrfToken || csrfToken !== env_1.config.csrfSecret) {
        return res.status(403).json((0, response_1.createError)('CSRF token invalid'));
    }
    next();
}

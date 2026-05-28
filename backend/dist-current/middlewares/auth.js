"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authMiddleware = void 0;
exports.authenticate = authenticate;
exports.authorize = authorize;
exports.checkPermission = checkPermission;
exports.permissionGuard = permissionGuard;
exports.studentFilter = studentFilter;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
const response_1 = require("../helpers/response");
const roleHelpers_1 = require("../utils/roleHelpers");
const User_1 = require("../models/User");
const roleHelpers_2 = require("../utils/roleHelpers");
const sessionService_1 = require("../services/sessionService");
const permissionService_1 = require("../services/permissionService");
const roleProfileService_1 = require("../services/roleProfileService");
const sessionService = new sessionService_1.SessionService();
const permissionService = new permissionService_1.PermissionService();
const roleProfileService = new roleProfileService_1.RoleProfileService();
async function authenticate(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
        return res.status(401).json((0, response_1.createError)('Authentication required'));
    }
    const token = authHeader.split(' ')[1];
    try {
        const payload = jsonwebtoken_1.default.verify(token, env_1.config.jwtSecret);
        const sessionId = payload.jti || payload.sessionId;
        if (sessionId && await sessionService.isAccessTokenBlacklisted(sessionId)) {
            return res.status(401).json((0, response_1.createError)('Session has been revoked'));
        }
        const currentUser = await User_1.User.findById(payload.userId)
            .select('role branchId permissionKeys revokedPermissionKeys permissions status isDeleted')
            .lean();
        if (!currentUser || currentUser.isDeleted) {
            return res.status(401).json((0, response_1.createError)('Invalid token'));
        }
        if (['locked', 'suspended', 'inactive'].includes(String(currentUser.status || 'active'))) {
            return res.status(403).json((0, response_1.createError)(`Account is ${currentUser.status}`));
        }
        const canonicalRole = permissionService.getCanonicalRole(currentUser.role);
        const rolePermissionKeys = canonicalRole
            ? await roleProfileService.getRolePermissionOverride(canonicalRole)
            : null;
        req.user = {
            userId: payload.userId,
            role: currentUser.role,
            canonicalRole,
            branchId: currentUser.branchId?.toString?.() ?? null,
            sessionId: sessionId ?? null,
            permissionKeys: Array.isArray(currentUser.permissionKeys) ? currentUser.permissionKeys : [],
            rolePermissionKeys: rolePermissionKeys ?? undefined
        };
        next();
    }
    catch {
        return res.status(401).json((0, response_1.createError)('Invalid token'));
    }
}
function authorize(allowedRoles) {
    return (req, res, next) => {
        const role = req.user?.role;
        if (!role) {
            return res.status(403).json((0, response_1.createError)('Access denied'));
        }
        if (permissionService.hasRequiredAccess({ role }, { prefix: req.originalUrl, roles: allowedRoles })) {
            return next();
        }
        const requestPermission = (0, roleHelpers_1.permissionFromRoute)(req.originalUrl, req.method);
        if (requestPermission && (0, roleHelpers_1.hasPermission)(req.user, requestPermission)) {
            return next();
        }
        const policy = requestPermission ? null : permissionService.getRoutePolicy(req.originalUrl, req.method);
        if (policy?.permissions?.length && permissionService.hasRequiredAccess(req.user, policy)) {
            return next();
        }
        return res.status(403).json((0, response_1.createError)('Access denied'));
    };
}
function checkPermission(moduleKey, action) {
    const permission = (0, roleHelpers_1.permissionFromLegacy)(moduleKey, action);
    return async (req, res, next) => {
        if (!req.user?.userId) {
            return res.status(401).json((0, response_1.createError)('Authentication required'));
        }
        if (!permission) {
            return res.status(403).json((0, response_1.createError)('Forbidden'));
        }
        const currentUser = await User_1.User.findById(req.user.userId)
            .select('role permissionKeys revokedPermissionKeys permissions')
            .lean();
        const canonicalRole = (0, roleHelpers_2.normalizeRole)(currentUser?.role);
        const rolePermissionKeys = canonicalRole
            ? await roleProfileService.getRolePermissionOverride(canonicalRole)
            : null;
        if (!currentUser || !permissionService.hasRequiredAccess({ ...currentUser, rolePermissionKeys: rolePermissionKeys ?? undefined }, { prefix: req.originalUrl, permissions: [permission] })) {
            return res.status(403).json((0, response_1.createError)('Forbidden'));
        }
        next();
    };
}
function permissionGuard(req, res, next) {
    const policy = permissionService.getRoutePolicy(req.originalUrl, req.method);
    if (!policy || policy.public) {
        return next();
    }
    if (!req.user) {
        return res.status(401).json((0, response_1.createError)('Authentication required'));
    }
    return permissionService.hasRequiredAccess(req.user, policy)
        ? next()
        : res.status(403).json((0, response_1.createError)('Forbidden'));
}
function studentFilter(req, res, next) {
    if (req.user?.canonicalRole === 'student') {
        req.filter = { userId: req.user.userId };
    }
    next();
}
exports.authMiddleware = authenticate;

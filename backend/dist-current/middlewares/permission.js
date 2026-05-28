"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.permissionMiddleware = permissionMiddleware;
exports.routePermissionMiddleware = routePermissionMiddleware;
const response_1 = require("../helpers/response");
const permissionService_1 = require("../services/permissionService");
const roleProfileService_1 = require("../services/roleProfileService");
const User_1 = require("../models/User");
const roleHelpers_1 = require("../utils/roleHelpers");
const permissionService = new permissionService_1.PermissionService();
const roleProfileService = new roleProfileService_1.RoleProfileService();
function permissionMiddleware(permission) {
    return async (req, res, next) => {
        if (!req.user?.userId) {
            return res.status(401).json((0, response_1.createError)('Authentication required'));
        }
        const currentUser = await User_1.User.findById(req.user.userId)
            .select('role permissionKeys revokedPermissionKeys permissions')
            .lean();
        const canonicalRole = (0, roleHelpers_1.normalizeRole)(currentUser?.role);
        const rolePermissionKeys = canonicalRole
            ? await roleProfileService.getRolePermissionOverride(canonicalRole)
            : null;
        if (!currentUser || !permissionService.hasRequiredAccess({ ...currentUser, rolePermissionKeys: rolePermissionKeys ?? undefined }, { prefix: req.originalUrl, permissions: [permission] })) {
            return res.status(403).json((0, response_1.createError)('Forbidden'));
        }
        next();
    };
}
function routePermissionMiddleware(req, res, next) {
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

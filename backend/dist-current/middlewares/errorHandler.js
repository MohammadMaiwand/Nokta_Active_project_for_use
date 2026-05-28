"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
const response_1 = require("../helpers/response");
const httpErrors_1 = require("../utils/httpErrors");
function errorHandler(err, req, res, next) {
    const status = (0, httpErrors_1.resolveHttpStatus)(err);
    const message = (0, httpErrors_1.resolveHttpMessage)(err);
    if (status >= 500) {
        console.error('Unhandled server error:', err);
    }
    res.status(status).json({ ...(0, response_1.createError)(message), requestId: req.requestId ?? null });
}

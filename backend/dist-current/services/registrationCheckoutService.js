"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRegistrationCheckoutToken = createRegistrationCheckoutToken;
exports.verifyRegistrationCheckoutToken = verifyRegistrationCheckoutToken;
exports.bindPaymentReferenceToCheckoutToken = bindPaymentReferenceToCheckoutToken;
exports.buildFeeBreakdown = buildFeeBreakdown;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const env_1 = require("../config/env");
const feeCalculator_1 = require("../utils/feeCalculator");
const CHECKOUT_PURPOSE = 'student_registration_checkout';
function createRegistrationCheckoutToken(payload) {
    return jsonwebtoken_1.default.sign({
        purpose: CHECKOUT_PURPOSE,
        ...payload
    }, env_1.config.jwtSecret, { expiresIn: '45m' });
}
function verifyRegistrationCheckoutToken(token, expected) {
    const decoded = jsonwebtoken_1.default.verify(token, env_1.config.jwtSecret);
    if (decoded.purpose !== CHECKOUT_PURPOSE) {
        throw new Error('Invalid registration checkout token');
    }
    if (decoded.email !== expected.email.toLowerCase()) {
        throw new Error('Registration checkout token does not match email');
    }
    if (decoded.classId !== expected.classId || decoded.subjectId !== expected.subjectId || decoded.teacherId !== expected.teacherId) {
        throw new Error('Registration checkout token does not match selected class');
    }
    if (Number(decoded.totalFee) !== Number(expected.totalFee)) {
        throw new Error('Registration checkout token does not match server fee');
    }
    if (expected.paymentReference && decoded.paymentReference) {
        if (String(decoded.paymentReference).trim() !== String(expected.paymentReference).trim()) {
            throw new Error('Registration checkout token does not match payment reference');
        }
    }
    return decoded;
}
function bindPaymentReferenceToCheckoutToken(token, paymentReference) {
    const decoded = jsonwebtoken_1.default.verify(token, env_1.config.jwtSecret);
    if (decoded.purpose !== CHECKOUT_PURPOSE) {
        throw new Error('Invalid registration checkout token');
    }
    return jsonwebtoken_1.default.sign({
        purpose: CHECKOUT_PURPOSE,
        ...decoded,
        paymentReference: String(paymentReference).trim()
    }, env_1.config.jwtSecret, { expiresIn: '45m' });
}
function buildFeeBreakdown(klass, subject) {
    return (0, feeCalculator_1.calculateEnrollmentFee)(klass?.feeAmount, subject?.feeAmount);
}

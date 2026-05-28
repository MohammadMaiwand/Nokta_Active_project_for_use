"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.notificationRouter = void 0;
const express_1 = require("express");
const joi_1 = __importDefault(require("joi"));
const mongoose_1 = __importDefault(require("mongoose"));
const Notification_1 = require("../../models/Notification");
const Class_1 = require("../../models/Class");
const Subject_1 = require("../../models/Subject");
const User_1 = require("../../models/User");
const auth_1 = require("../../middlewares/auth");
const validate_1 = require("../../middlewares/validate");
const response_1 = require("../../helpers/response");
const router = (0, express_1.Router)();
const manageRoles = ['super_admin', 'admin', 'teacher', 'accountant', 'librarian', 'branch_manager', 'owner'];
const readRoles = ['super_admin', 'admin', 'teacher', 'student', 'parent', 'owner', 'branch_manager', 'system_automation', 'family_student', 'accountant', 'librarian'];
const roleSchema = joi_1.default.string().valid(...readRoles);
const notificationCreateSchema = joi_1.default.object({
    title: joi_1.default.string().trim().required(),
    description: joi_1.default.string().trim().allow('', null).optional(),
    message: joi_1.default.string().trim().allow('', null).optional(),
    classId: joi_1.default.string().hex().length(24).allow('', null).optional(),
    subjectId: joi_1.default.string().hex().length(24).allow('', null).optional(),
    teacherId: joi_1.default.string().hex().length(24).allow('', null).optional(),
    category: joi_1.default.string().valid('general', 'holiday', 'emergency', 'class_notice', 'academic_reminder', 'event_update', 'exam_alert').optional(),
    publishDate: joi_1.default.date().allow(null).optional(),
    expiresAt: joi_1.default.date().allow(null).optional(),
    publishStatus: joi_1.default.string().valid('draft', 'published').optional(),
    priority: joi_1.default.string().valid('low', 'normal', 'high', 'urgent').optional(),
    pinned: joi_1.default.boolean().optional(),
    severity: joi_1.default.string().valid('info', 'warning', 'critical').optional(),
    branchId: joi_1.default.string().hex().length(24).allow('', null).optional(),
    recipientRoles: joi_1.default.alternatives().try(joi_1.default.array().items(roleSchema).optional(), roleSchema.optional()),
    recipientIds: joi_1.default.alternatives().try(joi_1.default.array().items(joi_1.default.string().hex().length(24)).optional(), joi_1.default.string().hex().length(24).optional())
}).or('description', 'message');
const notificationUpdateSchema = joi_1.default.object({
    title: joi_1.default.string().trim().optional(),
    description: joi_1.default.string().trim().allow('', null).optional(),
    message: joi_1.default.string().trim().allow('', null).optional(),
    classId: joi_1.default.string().hex().length(24).allow('', null).optional(),
    subjectId: joi_1.default.string().hex().length(24).allow('', null).optional(),
    teacherId: joi_1.default.string().hex().length(24).allow('', null).optional(),
    category: joi_1.default.string().valid('general', 'holiday', 'emergency', 'class_notice', 'academic_reminder', 'event_update', 'exam_alert').optional(),
    publishDate: joi_1.default.date().allow(null).optional(),
    expiresAt: joi_1.default.date().allow(null).optional(),
    publishStatus: joi_1.default.string().valid('draft', 'published').optional(),
    priority: joi_1.default.string().valid('low', 'normal', 'high', 'urgent').optional(),
    pinned: joi_1.default.boolean().optional(),
    severity: joi_1.default.string().valid('info', 'warning', 'critical').optional(),
    branchId: joi_1.default.string().hex().length(24).allow('', null).optional(),
    recipientRoles: joi_1.default.alternatives().try(joi_1.default.array().items(roleSchema).optional(), roleSchema.optional()),
    recipientIds: joi_1.default.alternatives().try(joi_1.default.array().items(joi_1.default.string().hex().length(24)).optional(), joi_1.default.string().hex().length(24).optional())
}).min(1);
const idParamsSchema = joi_1.default.object({
    params: joi_1.default.object({
        id: joi_1.default.string().hex().length(24).required()
    })
});
const notificationQuerySchema = joi_1.default.object({
    query: joi_1.default.object({
        page: joi_1.default.number().integer().min(1).default(1),
        limit: joi_1.default.number().integer().min(1).max(100).default(20),
        search: joi_1.default.string().allow('', null).optional()
    })
});
function normalizeStringArray(value) {
    if (Array.isArray(value)) {
        return value.map((item) => String(item).trim()).filter(Boolean);
    }
    if (typeof value === 'string') {
        const trimmed = value.trim();
        if (!trimmed)
            return [];
        if (trimmed.startsWith('[') && trimmed.endsWith(']')) {
            try {
                const parsed = JSON.parse(trimmed);
                if (Array.isArray(parsed)) {
                    return parsed.map((item) => String(item).trim()).filter(Boolean);
                }
            }
            catch {
                // Fall back to comma splitting below.
            }
        }
        return trimmed.split(',').map((item) => item.trim()).filter(Boolean);
    }
    return [];
}
function serializeNotification(notification) {
    const classRef = notification?.classId;
    const subjectRef = notification?.subjectId;
    const teacherRef = notification?.teacherId;
    return {
        ...notification,
        classId: classRef?._id ?? classRef ?? null,
        subjectId: subjectRef?._id ?? subjectRef ?? null,
        teacherId: teacherRef?._id ?? teacherRef ?? null,
        className: classRef?.className ?? classRef?.name ?? '',
        classCode: classRef?.classCode ?? '',
        subjectName: subjectRef?.title ?? '',
        teacherName: teacherRef?.name ?? '',
        description: notification?.description ?? notification?.message ?? '',
        message: notification?.description ?? notification?.message ?? '',
        publishDate: notification?.publishDate ?? notification?.createdAt ?? null,
        expiresAt: notification?.expiresAt ?? null,
        publishStatus: notification?.publishStatus ?? 'draft'
    };
}
function isManagementViewer(req) {
    const role = req.user?.canonicalRole ?? req.user?.role;
    return ['super_admin', 'admin', 'owner', 'branch_manager'].includes(role);
}
function buildManagementFilter(req) {
    const role = req.user?.canonicalRole ?? req.user?.role;
    const branchId = req.user?.branchId;
    if (role === 'super_admin' || !branchId) {
        return { isDeleted: false };
    }
    return {
        isDeleted: false,
        $or: [
            { branchId: new mongoose_1.default.Types.ObjectId(branchId) },
            { branchId: null }
        ]
    };
}
function buildAudienceFilter(req, publishedOnly = true) {
    const userId = req.user?.userId;
    const role = req.user?.role;
    const canonicalRole = req.user?.canonicalRole;
    const branchId = req.user?.branchId;
    const roleCandidates = [role, canonicalRole].filter(Boolean);
    const audienceClauses = [
        { recipientRoles: { $size: 0 }, recipientIds: { $size: 0 } }
    ];
    if (userId && mongoose_1.default.Types.ObjectId.isValid(userId)) {
        audienceClauses.push({ recipientIds: new mongoose_1.default.Types.ObjectId(userId) });
    }
    if (roleCandidates.length) {
        audienceClauses.push({ recipientRoles: { $in: roleCandidates } });
    }
    if (branchId && mongoose_1.default.Types.ObjectId.isValid(branchId)) {
        audienceClauses.push({ branchId: new mongoose_1.default.Types.ObjectId(branchId) });
    }
    const filter = {
        isDeleted: false,
        $or: audienceClauses
    };
    if (publishedOnly) {
        filter.publishStatus = 'published';
        filter.$and = [
            ...(Array.isArray(filter.$and) ? filter.$and : []),
            { $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }] }
        ];
    }
    return filter;
}
function applySearch(filter, search) {
    if (!search) {
        return filter;
    }
    const searchFilter = {
        $or: [
            { title: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } },
            { message: { $regex: search, $options: 'i' } }
        ]
    };
    if (filter.$or) {
        const audienceFilter = { ...filter };
        delete audienceFilter.$or;
        return {
            ...audienceFilter,
            $and: [
                { $or: filter.$or },
                searchFilter
            ]
        };
    }
    return {
        ...filter,
        ...searchFilter
    };
}
async function assertNotificationTargets(payload) {
    const throwValidationError = (message) => {
        const error = new Error(message);
        error.statusCode = 400;
        throw error;
    };
    const classId = payload.classId ? String(payload.classId) : '';
    const subjectId = payload.subjectId ? String(payload.subjectId) : '';
    const teacherId = payload.teacherId ? String(payload.teacherId) : '';
    if (!classId && !subjectId && !teacherId) {
        return;
    }
    const [klass, subject, teacher] = await Promise.all([
        classId ? Class_1.ClassModel.findOne({ _id: classId, isDeleted: false }).lean() : Promise.resolve(null),
        subjectId ? Subject_1.Subject.findOne({ _id: subjectId, isDeleted: false }).lean() : Promise.resolve(null),
        teacherId ? User_1.User.findOne({ _id: teacherId, role: 'teacher', isDeleted: false }).lean() : Promise.resolve(null)
    ]);
    if (classId && !klass) {
        throwValidationError('Selected class does not exist');
    }
    if (subjectId && !subject) {
        throwValidationError('Selected subject does not exist');
    }
    if (teacherId && !teacher) {
        throwValidationError('Selected teacher does not exist');
    }
    if (klass && subject && String(subject.classId) !== String(klass._id)) {
        throwValidationError('Selected subject does not belong to the chosen class');
    }
    if (subject && teacher) {
        const subjectTeacherId = subject.teacher ? String(subject.teacher) : '';
        const teacherSubjectIds = Array.isArray(teacher.assignedSubjects) ? teacher.assignedSubjects.map((item) => String(item)) : [];
        const teacherClassIds = Array.isArray(teacher.assignedClasses) ? teacher.assignedClasses.map((item) => String(item)) : [];
        const subjectClassId = String(subject.classId ?? classId ?? '');
        const teacherMatchesSubject = (subjectTeacherId && subjectTeacherId === String(teacher._id)) ||
            teacherSubjectIds.includes(String(subject._id)) ||
            teacherClassIds.includes(subjectClassId);
        if (!teacherMatchesSubject) {
            throwValidationError('Selected teacher is not assigned to the chosen subject');
        }
    }
}
function normalizeNotificationPayload(req, validatedBody, existingNotification) {
    const description = String(validatedBody.description ?? validatedBody.message ?? existingNotification?.description ?? existingNotification?.message ?? '').trim();
    const recipientRoles = normalizeStringArray(validatedBody.recipientRoles);
    const recipientIds = normalizeStringArray(validatedBody.recipientIds);
    const publishStatus = String(validatedBody.publishStatus ?? existingNotification?.publishStatus ?? 'draft');
    const publishDate = validatedBody.publishDate !== undefined
        ? (validatedBody.publishDate ? new Date(validatedBody.publishDate) : null)
        : publishStatus === 'published'
            ? existingNotification?.publishDate ?? new Date()
            : existingNotification?.publishDate ?? null;
    return {
        title: String(validatedBody.title ?? existingNotification?.title ?? '').trim(),
        description,
        message: description,
        classId: validatedBody.classId === '' ? null : (validatedBody.classId ?? existingNotification?.classId ?? null),
        subjectId: validatedBody.subjectId === '' ? null : (validatedBody.subjectId ?? existingNotification?.subjectId ?? null),
        teacherId: validatedBody.teacherId === '' ? null : (validatedBody.teacherId ?? existingNotification?.teacherId ?? null),
        publishDate,
        expiresAt: validatedBody.expiresAt !== undefined
            ? (validatedBody.expiresAt ? new Date(validatedBody.expiresAt) : null)
            : existingNotification?.expiresAt ?? null,
        publishStatus,
        category: validatedBody.category ?? existingNotification?.category ?? 'general',
        priority: validatedBody.priority ?? existingNotification?.priority ?? 'normal',
        pinned: validatedBody.pinned ?? existingNotification?.pinned ?? false,
        severity: validatedBody.severity ?? existingNotification?.severity ?? 'info',
        branchId: validatedBody.branchId === '' ? null : (validatedBody.branchId ?? existingNotification?.branchId ?? req.user?.branchId ?? null),
        recipientRoles,
        recipientIds
    };
}
router.get('/public', (0, validate_1.validate)(notificationQuerySchema), async (req, res, next) => {
    try {
        const page = Number(req.query.page || 1);
        const limit = Number(req.query.limit || 6);
        const search = String(req.query.search || '').trim();
        const baseFilter = applySearch({
            isDeleted: false,
            publishStatus: 'published',
            $or: [{ expiresAt: null }, { expiresAt: { $gt: new Date() } }]
        }, search);
        const [notifications, total] = await Promise.all([
            Notification_1.Notification.find(baseFilter)
                .populate('classId', 'className name classCode')
                .populate('subjectId', 'title code')
                .populate('teacherId', 'name email')
                .lean()
                .sort({ pinned: -1, priority: -1, publishDate: -1, createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),
            Notification_1.Notification.countDocuments(baseFilter)
        ]);
        res.json((0, response_1.createResponse)(notifications.map(serializeNotification), '', { page, limit, total }));
    }
    catch (error) {
        next(error);
    }
});
router.use(auth_1.authenticate);
router.post('/', (0, auth_1.authorize)([...manageRoles]), async (req, res, next) => {
    try {
        const { error, value } = notificationCreateSchema.validate(req.body, { abortEarly: false, stripUnknown: true });
        if (error) {
            return res.status(400).json((0, response_1.createError)(error.details.map((detail) => detail.message).join(', ')));
        }
        const payload = normalizeNotificationPayload(req, value);
        await assertNotificationTargets(payload);
        const notification = await Notification_1.Notification.create(payload);
        res.status(201).json((0, response_1.createResponse)(serializeNotification(notification.toObject()), 'Notification created successfully'));
    }
    catch (error) {
        next(error);
    }
});
router.get('/unread-count', (0, auth_1.authorize)([...readRoles]), async (req, res, next) => {
    try {
        if (!req.user?.userId) {
            return res.status(401).json((0, response_1.createError)('Authentication required'));
        }
        const filter = {
            ...buildAudienceFilter(req, true),
            readBy: { $nin: [new mongoose_1.default.Types.ObjectId(req.user.userId)] }
        };
        const count = await Notification_1.Notification.countDocuments(filter);
        res.json((0, response_1.createResponse)({ unreadCount: count }));
    }
    catch (error) {
        next(error);
    }
});
router.get('/', (0, auth_1.authorize)([...readRoles]), (0, validate_1.validate)(notificationQuerySchema), async (req, res, next) => {
    try {
        const page = Number(req.query.page || 1);
        const limit = Number(req.query.limit || 20);
        const search = String(req.query.search || '').trim();
        const filter = applySearch(isManagementViewer(req) ? buildManagementFilter(req) : buildAudienceFilter(req, true), search);
        const [notifications, total] = await Promise.all([
            Notification_1.Notification.find(filter)
                .populate('classId', 'className name classCode')
                .populate('subjectId', 'title code')
                .populate('teacherId', 'name email')
                .lean()
                .sort({ pinned: -1, priority: -1, publishDate: -1, createdAt: -1 })
                .skip((page - 1) * limit)
                .limit(limit),
            Notification_1.Notification.countDocuments(filter)
        ]);
        res.json((0, response_1.createResponse)(notifications.map(serializeNotification), '', { page, limit, total }));
    }
    catch (error) {
        next(error);
    }
});
router.get('/:id', (0, auth_1.authorize)([...readRoles]), (0, validate_1.validate)(idParamsSchema), async (req, res, next) => {
    try {
        const filter = isManagementViewer(req)
            ? { ...buildManagementFilter(req), _id: req.params.id }
            : { ...buildAudienceFilter(req, true), _id: req.params.id };
        const notification = await Notification_1.Notification.findOne(filter).lean();
        if (!notification) {
            return res.status(404).json((0, response_1.createError)('Notification not found'));
        }
        const populatedNotification = await Notification_1.Notification.findById(notification._id)
            .populate('classId', 'className name classCode')
            .populate('subjectId', 'title code')
            .populate('teacherId', 'name email')
            .lean();
        res.json((0, response_1.createResponse)(serializeNotification(populatedNotification)));
    }
    catch (error) {
        next(error);
    }
});
const updateNotificationHandler = async (req, res, next) => {
    try {
        const { error, value } = notificationUpdateSchema.validate(req.body, { abortEarly: false, stripUnknown: true });
        if (error) {
            return res.status(400).json((0, response_1.createError)(error.details.map((detail) => detail.message).join(', ')));
        }
        const existingNotification = await Notification_1.Notification.findOne({
            ...buildManagementFilter(req),
            _id: req.params.id
        }).lean();
        if (!existingNotification) {
            return res.status(404).json((0, response_1.createError)('Notification not found'));
        }
        const payload = normalizeNotificationPayload(req, value, existingNotification);
        await assertNotificationTargets(payload);
        const notification = await Notification_1.Notification.findByIdAndUpdate(req.params.id, payload, { new: true, runValidators: true })
            .populate('classId', 'className name classCode')
            .populate('subjectId', 'title code')
            .populate('teacherId', 'name email')
            .lean();
        res.json((0, response_1.createResponse)(serializeNotification(notification), 'Notification updated successfully'));
    }
    catch (error) {
        next(error);
    }
};
router.put('/:id', (0, auth_1.authorize)([...manageRoles]), (0, validate_1.validate)(idParamsSchema), updateNotificationHandler);
router.patch('/:id', (0, auth_1.authorize)([...manageRoles]), (0, validate_1.validate)(idParamsSchema), updateNotificationHandler);
router.delete('/:id', (0, auth_1.authorize)([...manageRoles]), (0, validate_1.validate)(idParamsSchema), async (req, res, next) => {
    try {
        const deletedAt = new Date();
        const notification = await Notification_1.Notification.findOneAndUpdate({
            ...buildManagementFilter(req),
            _id: req.params.id
        }, {
            $set: {
                isDeleted: true,
                deletedAt,
                deletedBy: req.user?.userId ?? null
            }
        }, { new: true }).lean();
        if (!notification) {
            return res.status(404).json((0, response_1.createError)('Notification not found'));
        }
        res.json((0, response_1.createResponse)({}, 'Notification deleted successfully'));
    }
    catch (error) {
        next(error);
    }
});
exports.notificationRouter = router;

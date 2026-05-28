"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.salarySettingsRouter = exports.employeeTaxRouter = exports.payrollRouter = void 0;
const express_1 = require("express");
const joi_1 = __importDefault(require("joi"));
const pdfkit_1 = __importDefault(require("pdfkit"));
const auth_1 = require("../../middlewares/auth");
const validate_1 = require("../../middlewares/validate");
const response_1 = require("../../helpers/response");
const SalarySetting_1 = require("../../models/SalarySetting");
const SalaryRecord_1 = require("../../models/SalaryRecord");
const TaxRule_1 = require("../../models/TaxRule");
const User_1 = require("../../models/User");
const Branch_1 = require("../../models/Branch");
const Payment_1 = require("../../models/Payment");
const afghanistanSalaryTaxService_1 = require("../../services/afghanistanSalaryTaxService");
const router = (0, express_1.Router)();
const settingSchema = joi_1.default.object({
    body: joi_1.default.object({
        userId: joi_1.default.string().hex().length(24).optional(),
        employeeId: joi_1.default.string().hex().length(24).optional(),
        role: joi_1.default.string().valid('teacher', 'admin', 'manager').required(),
        branchId: joi_1.default.string().hex().length(24).allow(null, '').optional(),
        salaryType: joi_1.default.string().valid('fixed', 'percentage', 'fixed_plus_percentage').required(),
        fixedAmount: joi_1.default.number().min(0).required(),
        percentage: joi_1.default.number().min(0).max(100).required(),
        percentageScope: joi_1.default.string().valid('branch', 'all_system').required(),
        isActive: joi_1.default.boolean().optional()
    }).or('userId', 'employeeId')
});
const calculateSchema = joi_1.default.object({
    body: joi_1.default.object({
        userId: joi_1.default.string().hex().length(24).required(),
        hijriYear: joi_1.default.number().required(),
        hijriMonth: joi_1.default.number().min(1).max(12).required(),
        recalculate: joi_1.default.boolean().optional()
    })
});
const taxRuleSchema = joi_1.default.object({
    body: joi_1.default.object({
        minAmount: joi_1.default.number().min(0).required(),
        maxAmount: joi_1.default.number().min(0).allow(null).required(),
        baseTax: joi_1.default.number().min(0).required(),
        percentage: joi_1.default.number().min(0).max(100).required(),
        categoryNameDari: joi_1.default.string().required(),
        explanationDari: joi_1.default.string().required(),
        isActive: joi_1.default.boolean().required(),
        effectiveFrom: joi_1.default.date().required(),
        effectiveTo: joi_1.default.date().allow(null).optional()
    })
});
router.use(auth_1.authenticate);
function formatAccounting(value) {
    const amount = Number(value || 0);
    const abs = Math.abs(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return amount < 0 ? `(${abs})` : abs;
}
function canEditTaxRules(req) {
    return req.user?.canonicalRole === 'super_admin' || req.user?.role === 'super_admin';
}
async function sumPaymentsForScope(args) {
    const payments = await Payment_1.Payment.find({
        isDeleted: false,
        paymentFor: 'student_fee',
        status: { $in: ['completed', 'paid'] },
        ...(args.includeAllSystem ? {} : { branchId: args.branchId ?? null })
    })
        .select('amount paymentDate')
        .lean();
    return payments.reduce((sum, payment) => {
        const { year, month } = (0, afghanistanSalaryTaxService_1.getHijriYearMonth)(payment.paymentDate);
        if (year === args.hijriYear && month === args.hijriMonth) {
            return sum + Number(payment.amount || 0);
        }
        return sum;
    }, 0);
}
async function calculateSalaryRecord(args) {
    const user = await User_1.User.findOne({ _id: args.userId, isDeleted: false }).lean();
    if (!user)
        throw new Error('کاربر پیدا نشد');
    const setting = args.settingOverride ?? await SalarySetting_1.SalarySetting.findOne({ userId: user._id, isActive: true }).sort({ updatedAt: -1 }).lean();
    if (!setting)
        throw new Error('تنظیمات معاش برای این کاربر ثبت نشده است');
    if (setting.percentageScope === 'all_system' && !args.allowAllSystemScope) {
        throw new Error('محاسبه فیصدی کل سیستم فقط با اجازه سوپر ادمین ممکن است');
    }
    const existing = await SalaryRecord_1.SalaryRecord.findOne({
        userId: user._id,
        hijriYear: args.hijriYear,
        hijriMonth: args.hijriMonth,
        isDeleted: false
    });
    if (existing && !args.forceRecalculate) {
        return existing.toObject();
    }
    const totalPayments = setting.salaryType === 'fixed'
        ? 0
        : await sumPaymentsForScope({
            hijriYear: args.hijriYear,
            hijriMonth: args.hijriMonth,
            branchId: setting.branchId ? String(setting.branchId) : null,
            includeAllSystem: setting.percentageScope === 'all_system'
        });
    const fixedAmount = Number(setting.fixedAmount || 0);
    const commissionAmount = Number(((totalPayments * Number(setting.percentage || 0)) / 100).toFixed(2));
    const grossSalary = setting.salaryType === 'fixed'
        ? fixedAmount
        : setting.salaryType === 'percentage'
            ? commissionAmount
            : fixedAmount + commissionAmount;
    const tax = await (0, afghanistanSalaryTaxService_1.calculateAfghanistanSalaryTax)(grossSalary);
    const payload = {
        userId: user._id,
        role: setting.role,
        branchId: setting.branchId ?? user.branchId ?? null,
        hijriYear: args.hijriYear,
        hijriMonth: args.hijriMonth,
        quarter: Math.ceil(Number(args.hijriMonth) / 3),
        grossSalary: tax.grossSalary,
        fixedAmount,
        commissionAmount,
        totalStudentPaymentsUsed: Number(totalPayments.toFixed(2)),
        percentageUsed: Number(setting.percentage || 0),
        taxAmount: tax.taxAmount,
        netSalary: tax.netSalary,
        taxCategory: tax.taxCategory,
        taxExplanation: tax.explanation,
        taxFormula: tax.formula,
        isTaxExempt: tax.isTaxExempt,
        paymentStatus: existing?.paymentStatus ?? 'unpaid',
        taxStatus: existing?.taxStatus ?? 'pending',
        calculatedAt: new Date(),
        paidAt: existing?.paidAt ?? null,
        createdBy: args.actorId ?? null
    };
    const record = existing
        ? await SalaryRecord_1.SalaryRecord.findByIdAndUpdate(existing._id, { $set: payload }, { new: true })
        : await SalaryRecord_1.SalaryRecord.create(payload);
    return record?.toObject?.() ?? record;
}
async function ensureSalaryRecordsForPeriod(args) {
    const settingsFilter = { isDeleted: false, isActive: true };
    if (args.branchId) {
        settingsFilter.branchId = args.branchId;
    }
    if (args.role && args.role !== 'all') {
        settingsFilter.role = args.role;
    }
    const activeSettings = await SalarySetting_1.SalarySetting.find(settingsFilter).select('userId').lean();
    if (!activeSettings.length)
        return;
    await Promise.all(activeSettings.map(async (setting) => {
        try {
            await calculateSalaryRecord({
                userId: String(setting.userId),
                hijriYear: args.hijriYear,
                hijriMonth: args.hijriMonth,
                actorId: args.actorId ?? null,
                allowAllSystemScope: true,
                forceRecalculate: true
            });
        }
        catch {
            // Skip invalid rows so one bad salary setting does not break the payroll page.
        }
    }));
}
function getPayrollFilters(req) {
    const { year, month } = (0, afghanistanSalaryTaxService_1.getHijriYearMonth)();
    const hijriYear = Number(req.query.hijriYear || req.query.year || year);
    const hijriMonthRaw = req.query.hijriMonth || req.query.month;
    const quarterRaw = req.query.quarter;
    const quarter = quarterRaw ? Number(quarterRaw) : undefined;
    const hijriMonth = hijriMonthRaw ? Number(hijriMonthRaw) : undefined;
    const months = hijriMonth && hijriMonth >= 1 && hijriMonth <= 12
        ? [hijriMonth]
        : quarter && quarter >= 1 && quarter <= 4
            ? [quarter * 3 - 2, quarter * 3 - 1, quarter * 3]
            : [month];
    const role = String(req.query.role || 'all');
    const branchId = req.user?.canonicalRole === 'branch_manager' && req.user?.branchId
        ? String(req.user.branchId)
        : req.query.branchId
            ? String(req.query.branchId)
            : '';
    return {
        hijriYear,
        hijriMonth: months[0],
        quarter: quarter ?? Math.ceil(months[0] / 3),
        months,
        role,
        branchId,
        paymentStatus: req.query.paymentStatus ? String(req.query.paymentStatus) : '',
        taxStatus: req.query.taxStatus ? String(req.query.taxStatus) : ''
    };
}
function normalizeEmployeeRole(role) {
    return role === 'teacher' ? 'teacher' : 'manager';
}
function employeeRoleFilter(role) {
    if (role === 'teacher')
        return 'teacher';
    if (role === 'manager' || role === 'admin')
        return { $in: ['admin', 'branch_manager', 'owner'] };
    return { $in: ['teacher', 'admin', 'branch_manager', 'owner'] };
}
async function getActivePayrollEmployees(args) {
    const filter = {
        isDeleted: false,
        active: { $ne: false },
        status: { $nin: ['inactive', 'blocked', 'expired'] },
        role: employeeRoleFilter(args.role)
    };
    if (args.branchId)
        filter.branchId = args.branchId;
    return User_1.User.find(filter).select('name role email branchId salaryType fixedSalary percentageRate customPercentage').populate('branchId', 'name code').sort({ role: 1, name: 1 }).lean();
}
function getFallbackSalarySetting(employee) {
    const fixedAmount = Number(employee?.fixedSalary || 0);
    const percentage = Number(employee?.customPercentage || employee?.percentageRate || 0);
    const salaryType = String(employee?.salaryType || 'fixed');
    const hasFixed = fixedAmount > 0;
    const hasPercentage = percentage > 0 && salaryType !== 'fixed';
    if (!hasFixed && !hasPercentage)
        return null;
    return {
        userId: employee._id,
        role: normalizeEmployeeRole(employee.role),
        branchId: employee.branchId?._id ?? employee.branchId ?? null,
        salaryType: ['fixed', 'percentage', 'fixed_plus_percentage'].includes(salaryType) ? salaryType : 'fixed',
        fixedAmount,
        percentage,
        percentageScope: 'branch',
        isActive: true,
        source: 'user_profile'
    };
}
function normalizeTaxRecord(record, employee) {
    const branch = record?.branchId && typeof record.branchId === 'object'
        ? record.branchId
        : employee?.branchId && typeof employee.branchId === 'object'
            ? employee.branchId
            : null;
    return {
        _id: record?._id ? String(record._id) : `${String(employee?._id)}-missing-setting`,
        employeeId: String(employee?._id || record?.userId?._id || record?.userId || ''),
        userId: employee?._id ? { _id: employee._id, name: employee.name, role: employee.role } : record?.userId,
        name: employee?.name || record?.userId?.name || '',
        role: normalizeEmployeeRole(employee?.role || record?.role || ''),
        branch,
        branchId: branch,
        grossSalary: Number(record?.grossSalary || 0),
        taxAmount: Number(record?.taxAmount || 0),
        netSalary: Number(record?.netSalary || 0),
        taxCategory: record?.taxCategory || '',
        taxFormula: record?.taxFormula || '',
        taxExplanation: record?.taxExplanation || '',
        isTaxExempt: Boolean(record?.isTaxExempt),
        calculatedAt: record?.calculatedAt || null,
        paymentStatus: record?.paymentStatus || '',
        taxStatus: record?.taxStatus || '',
        warning: record?.warning || '',
        settingMissing: Boolean(record?.settingMissing)
    };
}
async function buildEmployeeTaxReport(req, forceRecalculate = false) {
    const filters = getPayrollFilters(req);
    const employees = await getActivePayrollEmployees({ role: filters.role, branchId: filters.branchId });
    const employeeIds = employees.map((employee) => employee._id);
    const settings = await SalarySetting_1.SalarySetting.find({
        isDeleted: false,
        isActive: true,
        userId: { $in: employeeIds },
        ...(filters.branchId ? { $or: [{ branchId: filters.branchId }, { branchId: null }] } : {})
    }).sort({ updatedAt: -1 }).lean();
    const settingByUserId = new Map(settings.map((setting) => [String(setting.userId), setting]));
    const records = [];
    for (const employee of employees) {
        const setting = settingByUserId.get(String(employee._id)) ?? getFallbackSalarySetting(employee);
        const hasRealSalarySource = setting && (Number(setting.fixedAmount || 0) > 0 ||
            (setting.salaryType !== 'fixed' && Number(setting.percentage || 0) > 0));
        if (!setting) {
            const existingRecords = await SalaryRecord_1.SalaryRecord.find({
                userId: employee._id,
                hijriYear: filters.hijriYear,
                hijriMonth: { $in: filters.months },
                isDeleted: false,
                ...(filters.paymentStatus ? { paymentStatus: filters.paymentStatus } : {}),
                ...(filters.taxStatus ? { taxStatus: filters.taxStatus } : {})
            }).sort({ hijriMonth: 1 }).lean();
            if (existingRecords.length) {
                const first = existingRecords[0];
                records.push(normalizeTaxRecord({
                    ...first,
                    _id: existingRecords.length === 1 ? first._id : `${String(employee._id)}-${filters.hijriYear}-existing`,
                    grossSalary: existingRecords.reduce((sum, item) => sum + Number(item.grossSalary || 0), 0),
                    taxAmount: existingRecords.reduce((sum, item) => sum + Number(item.taxAmount || 0), 0),
                    netSalary: existingRecords.reduce((sum, item) => sum + Number(item.netSalary || 0), 0),
                    taxCategory: existingRecords.length === 1 ? first.taxCategory : 'محاسبه چند ماهه',
                    taxFormula: existingRecords.length === 1 ? first.taxFormula : 'جمع مالیه ماه‌های انتخاب‌شده',
                    taxExplanation: existingRecords.length === 1 ? first.taxExplanation : 'مالیه از ریکاردهای ثبت‌شده معاش گرفته شده است.',
                    isTaxExempt: existingRecords.every((item) => item.isTaxExempt),
                    paymentStatus: existingRecords.every((item) => item.paymentStatus === 'paid') ? 'paid' : 'unpaid',
                    taxStatus: existingRecords.every((item) => item.taxStatus === 'paid') ? 'paid' : existingRecords.some((item) => item.taxStatus === 'submitted') ? 'submitted' : 'pending'
                }, employee));
            }
            else if (!filters.paymentStatus && !filters.taxStatus) {
                const roleLabel = normalizeEmployeeRole(employee.role) === 'teacher' ? 'استاد' : 'مدیر';
                records.push(normalizeTaxRecord({
                    warning: `تنظیمات معاش برای این ${roleLabel} ثبت نشده است.`,
                    taxExplanation: `تنظیمات معاش برای این ${roleLabel} ثبت نشده است.`,
                    settingMissing: true
                }, employee));
            }
            continue;
        }
        if (!hasRealSalarySource) {
            const roleLabel = normalizeEmployeeRole(employee.role) === 'teacher' ? 'استاد' : 'مدیر';
            if (!filters.paymentStatus && !filters.taxStatus) {
                records.push(normalizeTaxRecord({
                    warning: `مقدار معاش برای این ${roleLabel} ثبت نشده است.`,
                    taxExplanation: `برای محاسبه مالیه، اول مقدار معاش این ${roleLabel} را در تنظیمات معاش ثبت کنید.`,
                    settingMissing: true
                }, employee));
            }
            continue;
        }
        const monthlyRecords = [];
        for (const month of filters.months) {
            const record = await calculateSalaryRecord({
                userId: String(employee._id),
                hijriYear: filters.hijriYear,
                hijriMonth: month,
                actorId: req.user?.userId ?? null,
                allowAllSystemScope: canEditTaxRules(req),
                forceRecalculate,
                settingOverride: setting
            });
            monthlyRecords.push(record);
        }
        const filteredMonthlyRecords = monthlyRecords.filter((record) => {
            if (filters.paymentStatus && record.paymentStatus !== filters.paymentStatus)
                return false;
            if (filters.taxStatus && record.taxStatus !== filters.taxStatus)
                return false;
            return true;
        });
        if (!filteredMonthlyRecords.length)
            continue;
        const first = filteredMonthlyRecords[0];
        const aggregate = {
            ...first,
            _id: filteredMonthlyRecords.length === 1 ? first._id : `${String(employee._id)}-${filters.hijriYear}-q${filters.quarter}`,
            grossSalary: filteredMonthlyRecords.reduce((sum, item) => sum + Number(item.grossSalary || 0), 0),
            taxAmount: filteredMonthlyRecords.reduce((sum, item) => sum + Number(item.taxAmount || 0), 0),
            netSalary: filteredMonthlyRecords.reduce((sum, item) => sum + Number(item.netSalary || 0), 0),
            calculatedAt: filteredMonthlyRecords.reduce((latest, item) => {
                const current = item.calculatedAt ? new Date(item.calculatedAt).getTime() : 0;
                return current > latest ? current : latest;
            }, 0),
            taxCategory: filteredMonthlyRecords.length === 1 ? first.taxCategory : 'محاسبه چند ماهه',
            taxFormula: filteredMonthlyRecords.length === 1 ? first.taxFormula : 'جمع مالیه ماه‌های انتخاب‌شده',
            taxExplanation: filteredMonthlyRecords.length === 1 ? first.taxExplanation : 'مالیه برای هر ماه جداگانه محاسبه و سپس جمع شده است.',
            isTaxExempt: filteredMonthlyRecords.every((item) => item.isTaxExempt),
            paymentStatus: filteredMonthlyRecords.every((item) => item.paymentStatus === 'paid') ? 'paid' : 'unpaid',
            taxStatus: filteredMonthlyRecords.every((item) => item.taxStatus === 'paid') ? 'paid' : filteredMonthlyRecords.some((item) => item.taxStatus === 'submitted') ? 'submitted' : 'pending'
        };
        records.push(normalizeTaxRecord(aggregate, employee));
    }
    const countedRecords = records.filter((record) => !record.settingMissing);
    const totalGrossSalary = countedRecords.reduce((sum, item) => sum + Number(item.grossSalary || 0), 0);
    const totalTaxAmount = countedRecords.reduce((sum, item) => sum + Number(item.taxAmount || 0), 0);
    const totalNetSalary = countedRecords.reduce((sum, item) => sum + Number(item.netSalary || 0), 0);
    const summary = {
        totalGrossSalary: Number(totalGrossSalary.toFixed(2)),
        totalTaxAmount: Number(totalTaxAmount.toFixed(2)),
        totalNetSalary: Number(totalNetSalary.toFixed(2)),
        totalTeachers: countedRecords.filter((item) => item.role === 'teacher').length,
        totalManagers: countedRecords.filter((item) => item.role === 'manager').length,
        totalTaxExempt: countedRecords.filter((item) => item.isTaxExempt).length,
        totalTaxable: countedRecords.filter((item) => !item.isTaxExempt).length
    };
    if (process.env.NODE_ENV === 'development') {
        console.debug('[employee-tax]', {
            filters,
            employeeCount: employees.length,
            salarySettingsCount: settings.length,
            generatedRecordsCount: countedRecords.length,
            totalGrossSalary: summary.totalGrossSalary,
            totalTax: summary.totalTaxAmount,
            totalNetSalary: summary.totalNetSalary
        });
    }
    return {
        summary,
        records,
        filters,
        explanations: records.length ? [] : ['برای این فلتر هیچ معلوماتی پیدا نشد.']
    };
}
router.get('/summary', (0, auth_1.authorize)(['super_admin', 'admin', 'branch_manager', 'owner']), async (req, res, next) => {
    try {
        const { year, month } = (0, afghanistanSalaryTaxService_1.getHijriYearMonth)();
        const hijriYear = Number(req.query.year || year);
        const hijriMonth = Number(req.query.month || month);
        const branchId = req.query.branchId ? String(req.query.branchId) : undefined;
        const filter = { hijriYear, hijriMonth, isDeleted: false };
        if (branchId)
            filter.branchId = branchId;
        if (req.user?.canonicalRole === 'branch_manager' && req.user?.branchId)
            filter.branchId = req.user.branchId;
        await ensureSalaryRecordsForPeriod({
            hijriYear,
            hijriMonth,
            branchId: filter.branchId ? String(filter.branchId) : undefined,
            actorId: req.user?.userId ?? null
        });
        const records = await SalaryRecord_1.SalaryRecord.find(filter).lean();
        const totalGross = records.reduce((sum, item) => sum + Number(item.grossSalary || 0), 0);
        const totalTax = records.reduce((sum, item) => sum + Number(item.taxAmount || 0), 0);
        const totalNet = records.reduce((sum, item) => sum + Number(item.netSalary || 0), 0);
        const teacherCount = records.filter((item) => item.role === 'teacher').length;
        const managerCount = records.filter((item) => item.role === 'manager' || item.role === 'admin').length;
        const exemptCount = records.filter((item) => item.isTaxExempt).length;
        const taxedCount = records.length - exemptCount;
        const totalStudentPaymentsUsed = records.reduce((sum, item) => sum + Number(item.totalStudentPaymentsUsed || 0), 0);
        res.json((0, response_1.createResponse)({
            hijriYear,
            hijriMonth,
            totalGrossSalary: Number(totalGross.toFixed(2)),
            totalTaxAmount: Number(totalTax.toFixed(2)),
            totalNetSalary: Number(totalNet.toFixed(2)),
            teacherCount,
            managerCount,
            exemptCount,
            taxedCount,
            totalStudentPaymentsUsed: Number(totalStudentPaymentsUsed.toFixed(2))
        }));
    }
    catch (error) {
        next(error);
    }
});
router.get('/settings', (0, auth_1.authorize)(['super_admin', 'admin', 'branch_manager', 'owner']), async (req, res, next) => {
    try {
        const filter = { isDeleted: false };
        if (req.user?.canonicalRole === 'branch_manager' && req.user?.branchId)
            filter.branchId = req.user.branchId;
        const settings = await SalarySetting_1.SalarySetting.find(filter)
            .populate('userId', 'name role email')
            .populate('branchId', 'name code')
            .lean();
        res.json((0, response_1.createResponse)(settings));
    }
    catch (error) {
        next(error);
    }
});
router.post('/settings', (0, auth_1.authorize)(['super_admin', 'admin', 'branch_manager', 'owner']), (0, validate_1.validate)(settingSchema), async (req, res, next) => {
    try {
        const userId = req.body.userId || req.body.employeeId;
        if (req.body.salaryType !== 'fixed' && req.body.percentageScope === 'all_system' && !canEditTaxRules(req)) {
            return res.status(403).json((0, response_1.createError)('تنظیم فیصدی کل سیستم فقط برای سوپر ادمین مجاز است'));
        }
        if (req.body.percentageScope === 'branch' && !req.body.branchId) {
            return res.status(400).json((0, response_1.createError)('نماینده‌گی برای سطح شعبه ضروری است'));
        }
        const payload = {
            ...req.body,
            userId,
            employeeId: undefined,
            createdBy: req.user?.userId ?? null,
            updatedBy: req.user?.userId ?? null
        };
        const setting = await SalarySetting_1.SalarySetting.findOneAndUpdate({ userId, role: req.body.role }, { $set: payload }, { upsert: true, new: true, setDefaultsOnInsert: true });
        res.status(201).json((0, response_1.createResponse)(setting, 'تنظیمات معاش ذخیره شد'));
    }
    catch (error) {
        next(error);
    }
});
router.post('/calculate', (0, auth_1.authorize)(['super_admin', 'admin', 'branch_manager', 'owner']), (0, validate_1.validate)(calculateSchema), async (req, res, next) => {
    try {
        const record = await calculateSalaryRecord({
            userId: req.body.userId,
            hijriYear: Number(req.body.hijriYear),
            hijriMonth: Number(req.body.hijriMonth),
            actorId: req.user?.userId ?? null,
            allowAllSystemScope: canEditTaxRules(req),
            forceRecalculate: Boolean(req.body.recalculate)
        });
        res.json((0, response_1.createResponse)(record, 'محاسبه معاش موفقانه انجام شد'));
    }
    catch (error) {
        res.status(400).json((0, response_1.createError)(String(error?.message || 'محاسبه معاش ناموفق بود')));
    }
});
router.get('/records', (0, auth_1.authorize)(['super_admin', 'admin', 'branch_manager', 'owner', 'teacher']), async (req, res, next) => {
    try {
        const { year, month } = (0, afghanistanSalaryTaxService_1.getHijriYearMonth)();
        const filter = {
            hijriYear: Number(req.query.year || year),
            hijriMonth: Number(req.query.month || month),
            isDeleted: false
        };
        if (req.query.branchId)
            filter.branchId = req.query.branchId;
        if (req.query.role && req.query.role !== 'all')
            filter.role = req.query.role;
        if (req.query.paymentStatus)
            filter.paymentStatus = req.query.paymentStatus;
        if (req.user?.canonicalRole === 'branch_manager' && req.user?.branchId)
            filter.branchId = req.user.branchId;
        if (req.user?.canonicalRole === 'teacher')
            filter.userId = req.user.userId;
        await ensureSalaryRecordsForPeriod({
            hijriYear: Number(filter.hijriYear),
            hijriMonth: Number(filter.hijriMonth),
            branchId: filter.branchId ? String(filter.branchId) : undefined,
            role: req.query.role ? String(req.query.role) : 'all',
            actorId: req.user?.userId ?? null
        });
        const records = await SalaryRecord_1.SalaryRecord.find(filter)
            .populate('userId', 'name role email')
            .populate('branchId', 'name code')
            .sort({ calculatedAt: -1 })
            .lean();
        res.json((0, response_1.createResponse)(records));
    }
    catch (error) {
        next(error);
    }
});
router.patch('/records/:id/payment-status', (0, auth_1.authorize)(['super_admin', 'admin', 'branch_manager', 'owner']), async (req, res, next) => {
    try {
        const nextStatus = String(req.body.paymentStatus || '');
        if (!['unpaid', 'paid'].includes(nextStatus)) {
            return res.status(400).json((0, response_1.createError)('وضعیت پرداخت نادرست است'));
        }
        const record = await SalaryRecord_1.SalaryRecord.findOneAndUpdate({ _id: req.params.id, isDeleted: false }, { $set: { paymentStatus: nextStatus, paidAt: nextStatus === 'paid' ? new Date() : null } }, { new: true });
        if (!record)
            return res.status(404).json((0, response_1.createError)('رکورد پیدا نشد'));
        res.json((0, response_1.createResponse)(record, 'وضعیت پرداخت ثبت شد'));
    }
    catch (error) {
        next(error);
    }
});
router.patch('/records/:id/tax-status', (0, auth_1.authorize)(['super_admin', 'admin', 'branch_manager', 'owner']), async (req, res, next) => {
    try {
        const nextStatus = String(req.body.taxStatus || '');
        if (!['pending', 'submitted', 'paid'].includes(nextStatus)) {
            return res.status(400).json((0, response_1.createError)('وضعیت مالیه نادرست است'));
        }
        const record = await SalaryRecord_1.SalaryRecord.findOneAndUpdate({ _id: req.params.id, isDeleted: false }, { $set: { taxStatus: nextStatus } }, { new: true });
        if (!record)
            return res.status(404).json((0, response_1.createError)('رکورد پیدا نشد'));
        res.json((0, response_1.createResponse)(record, 'وضعیت مالیه ثبت شد'));
    }
    catch (error) {
        next(error);
    }
});
router.get('/reports/export', (0, auth_1.authorize)(['super_admin', 'admin', 'branch_manager', 'owner']), async (req, res, next) => {
    try {
        const format = String(req.query.format || 'excel');
        const filter = { isDeleted: false };
        if (req.query.year)
            filter.hijriYear = Number(req.query.year);
        if (req.query.month)
            filter.hijriMonth = Number(req.query.month);
        if (req.query.branchId)
            filter.branchId = req.query.branchId;
        if (req.query.role && req.query.role !== 'all')
            filter.role = req.query.role;
        if (req.query.paymentStatus)
            filter.paymentStatus = req.query.paymentStatus;
        const { year, month } = (0, afghanistanSalaryTaxService_1.getHijriYearMonth)();
        const exportYear = Number(filter.hijriYear || year);
        const exportMonth = Number(filter.hijriMonth || month);
        await ensureSalaryRecordsForPeriod({
            hijriYear: exportYear,
            hijriMonth: exportMonth,
            branchId: filter.branchId ? String(filter.branchId) : undefined,
            role: req.query.role ? String(req.query.role) : 'all',
            actorId: req.user?.userId ?? null
        });
        const records = await SalaryRecord_1.SalaryRecord.find(filter).populate('userId', 'name role').populate('branchId', 'name').lean();
        if (format === 'pdf') {
            const doc = new pdfkit_1.default({ margin: 30, size: 'A4' });
            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', 'attachment; filename="payroll-report.pdf"');
            doc.pipe(res);
            const totalGross = records.reduce((sum, item) => sum + Number(item.grossSalary || 0), 0);
            const totalTax = records.reduce((sum, item) => sum + Number(item.taxAmount || 0), 0);
            const totalNet = records.reduce((sum, item) => sum + Number(item.netSalary || 0), 0);
            doc.fontSize(16).fillColor('#0f172a').text('گزارش مالیات استادان و کارمندان', { align: 'right' });
            doc.fontSize(10).fillColor('#334155').text(`سال: ${String(req.query.year || '-')} | ماه: ${String(req.query.month || '-')} | شعبه: ${String(req.query.branchId || 'همه')}`, { align: 'right' });
            doc.moveDown(0.8);
            const startX = 30;
            const colName = 120;
            const colRole = 70;
            const colBranch = 80;
            const colGross = 70;
            const colTax = 70;
            const colNet = 70;
            const rowHeight = 24;
            let y = doc.y;
            const drawCell = (x, top, width, height, text, fill, align = 'right', color = '#0f172a') => {
                if (fill) {
                    doc.save().rect(x, top, width, height).fill(fill).restore();
                }
                doc.rect(x, top, width, height).stroke('#334155');
                doc.fillColor(color).fontSize(9).text(text, x + 4, top + 6, { width: width - 8, align });
            };
            drawCell(startX, y, colName, rowHeight, 'نام', '#e2e8f0', 'center');
            drawCell(startX + colName, y, colRole, rowHeight, 'نقش', '#e2e8f0', 'center');
            drawCell(startX + colName + colRole, y, colBranch, rowHeight, 'نماینده‌گی', '#e2e8f0', 'center');
            drawCell(startX + colName + colRole + colBranch, y, colGross, rowHeight, 'ناخالص', '#e2e8f0', 'center');
            drawCell(startX + colName + colRole + colBranch + colGross, y, colTax, rowHeight, 'مالیه', '#e2e8f0', 'center');
            drawCell(startX + colName + colRole + colBranch + colGross + colTax, y, colNet, rowHeight, 'خالص', '#e2e8f0', 'center');
            y += rowHeight;
            records.forEach((item) => {
                const isManager = ['manager', 'admin'].includes(String(item.role || ''));
                const bg = isManager ? '#f8fafc' : '#ffffff';
                drawCell(startX, y, colName, rowHeight, item.userId?.name ?? '-', bg);
                drawCell(startX + colName, y, colRole, rowHeight, String(item.role ?? '-'), bg, 'center');
                drawCell(startX + colName + colRole, y, colBranch, rowHeight, item.branchId?.name ?? '-', bg, 'center');
                drawCell(startX + colName + colRole + colBranch, y, colGross, rowHeight, formatAccounting(Number(item.grossSalary || 0)), bg, 'center');
                drawCell(startX + colName + colRole + colBranch + colGross, y, colTax, rowHeight, formatAccounting(Number(item.taxAmount || 0)), bg, 'center');
                drawCell(startX + colName + colRole + colBranch + colGross + colTax, y, colNet, rowHeight, formatAccounting(Number(item.netSalary || 0)), bg, 'center');
                y += rowHeight;
            });
            y += 8;
            drawCell(startX, y, colName + colRole + colBranch, rowHeight, 'مجموع', '#dbeafe', 'center');
            drawCell(startX + colName + colRole + colBranch, y, colGross, rowHeight, formatAccounting(totalGross), '#dbeafe', 'center');
            drawCell(startX + colName + colRole + colBranch + colGross, y, colTax, rowHeight, formatAccounting(totalTax), '#fef3c7', 'center');
            drawCell(startX + colName + colRole + colBranch + colGross + colTax, y, colNet, rowHeight, formatAccounting(totalNet), '#dcfce7', 'center');
            doc.end();
            return;
        }
        const header = ['نام', 'نقش', 'نماینده‌گی', 'معاش ناخالص', 'کتگوری مالیاتی', 'مقدار مالیه', 'معاش خالص', 'تاریخ محاسبه', 'وضعیت پرداخت', 'توضیح مالیاتی'];
        const rows = records.map((item) => [
            item.userId?.name ?? '',
            item.role ?? '',
            item.branchId?.name ?? '',
            item.grossSalary,
            item.taxCategory,
            item.taxAmount,
            item.netSalary,
            new Date(item.calculatedAt).toISOString(),
            item.paymentStatus,
            item.taxExplanation
        ]);
        const csv = [header, ...rows]
            .map((row) => row.map((col) => `"${String(col ?? '').replace(/"/g, '""')}"`).join(','))
            .join('\n');
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="payroll-report.csv"');
        res.send(`\uFEFF${csv}`);
    }
    catch (error) {
        next(error);
    }
});
router.get('/tax-rules', (0, auth_1.authorize)(['super_admin', 'admin', 'branch_manager', 'owner']), async (_req, res, next) => {
    try {
        await (0, afghanistanSalaryTaxService_1.ensureDefaultTaxRules)();
        const rules = await TaxRule_1.TaxRule.find({ isDeleted: false }).sort({ minAmount: 1 }).lean();
        res.json((0, response_1.createResponse)(rules));
    }
    catch (error) {
        next(error);
    }
});
router.post('/tax-rules', (0, auth_1.authorize)(['super_admin', 'admin']), (0, validate_1.validate)(taxRuleSchema), async (req, res, next) => {
    try {
        if (!canEditTaxRules(req))
            return res.status(403).json((0, response_1.createError)('فقط سوپر ادمین می‌تواند قوانین مالیاتی را تغییر دهد'));
        const rule = await TaxRule_1.TaxRule.create(req.body);
        res.status(201).json((0, response_1.createResponse)(rule, 'قانون مالیاتی اضافه شد'));
    }
    catch (error) {
        next(error);
    }
});
router.patch('/tax-rules/:id', (0, auth_1.authorize)(['super_admin', 'admin']), (0, validate_1.validate)(taxRuleSchema), async (req, res, next) => {
    try {
        if (!canEditTaxRules(req))
            return res.status(403).json((0, response_1.createError)('فقط سوپر ادمین می‌تواند قوانین مالیاتی را تغییر دهد'));
        const rule = await TaxRule_1.TaxRule.findOneAndUpdate({ _id: req.params.id, isDeleted: false }, { $set: req.body }, { new: true });
        if (!rule)
            return res.status(404).json((0, response_1.createError)('قانون مالیاتی پیدا نشد'));
        res.json((0, response_1.createResponse)(rule, 'قانون مالیاتی به‌روزرسانی شد'));
    }
    catch (error) {
        next(error);
    }
});
router.post('/tax-calculator', (0, auth_1.authorize)(['super_admin', 'admin', 'branch_manager', 'owner', 'teacher']), async (req, res, next) => {
    try {
        const grossSalary = Number(req.body?.grossSalary ?? 0);
        if (grossSalary < 0)
            return res.status(400).json((0, response_1.createError)('معاش نمی‌تواند منفی باشد'));
        const result = await (0, afghanistanSalaryTaxService_1.calculateAfghanistanSalaryTax)(grossSalary);
        res.json((0, response_1.createResponse)(result));
    }
    catch (error) {
        next(error);
    }
});
router.get('/meta', (0, auth_1.authorize)(['super_admin', 'admin', 'branch_manager', 'owner']), async (_req, res, next) => {
    try {
        const [users, branches] = await Promise.all([
            User_1.User.find({
                isDeleted: false,
                active: { $ne: false },
                status: { $nin: ['inactive', 'blocked', 'expired'] },
                role: { $in: ['teacher', 'admin', 'branch_manager', 'owner'] }
            }).select('name role branchId').lean(),
            Branch_1.Branch.find({ isDeleted: false }).select('name code').lean()
        ]);
        res.json((0, response_1.createResponse)({
            users: users.map((user) => ({ value: String(user._id), label: user.name, role: normalizeEmployeeRole(user.role), rawRole: user.role, branchId: user.branchId ? String(user.branchId) : null })),
            branches: branches.map((branch) => ({ value: String(branch._id), label: branch.name || branch.code }))
        }));
    }
    catch (error) {
        next(error);
    }
});
const employeeTaxRouter = (0, express_1.Router)();
exports.employeeTaxRouter = employeeTaxRouter;
employeeTaxRouter.use(auth_1.authenticate);
employeeTaxRouter.get('/', (0, auth_1.authorize)(['super_admin', 'admin', 'branch_manager', 'owner', 'teacher']), async (req, res, next) => {
    try {
        if (req.user?.canonicalRole === 'teacher')
            req.query.role = 'teacher';
        const report = await buildEmployeeTaxReport(req, false);
        res.json((0, response_1.createResponse)(report));
    }
    catch (error) {
        next(error);
    }
});
employeeTaxRouter.post('/recalculate', (0, auth_1.authorize)(['super_admin', 'admin', 'branch_manager', 'owner']), async (req, res, next) => {
    try {
        req.query = { ...req.query, ...req.body };
        const report = await buildEmployeeTaxReport(req, true);
        res.json((0, response_1.createResponse)(report, 'محاسبه مالیات کارمندان به‌روزرسانی شد'));
    }
    catch (error) {
        next(error);
    }
});
const salarySettingsRouter = (0, express_1.Router)();
exports.salarySettingsRouter = salarySettingsRouter;
salarySettingsRouter.use(auth_1.authenticate);
salarySettingsRouter.get('/', (0, auth_1.authorize)(['super_admin', 'admin', 'branch_manager', 'owner']), async (req, res, next) => {
    try {
        const filter = { isDeleted: false };
        if (req.user?.canonicalRole === 'branch_manager' && req.user?.branchId)
            filter.branchId = req.user.branchId;
        const settings = await SalarySetting_1.SalarySetting.find(filter)
            .populate('userId', 'name role email')
            .populate('branchId', 'name code')
            .sort({ updatedAt: -1 })
            .lean();
        res.json((0, response_1.createResponse)(settings.map((setting) => ({
            ...setting,
            employeeId: setting.userId?._id ? String(setting.userId._id) : String(setting.userId)
        }))));
    }
    catch (error) {
        next(error);
    }
});
salarySettingsRouter.post('/', (0, auth_1.authorize)(['super_admin', 'admin', 'branch_manager', 'owner']), (0, validate_1.validate)(settingSchema), async (req, res, next) => {
    try {
        const userId = req.body.userId || req.body.employeeId;
        if (req.body.salaryType !== 'fixed' && req.body.percentageScope === 'all_system' && !canEditTaxRules(req)) {
            return res.status(403).json((0, response_1.createError)('تنظیم فیصدی کل سیستم فقط برای سوپر ادمین مجاز است'));
        }
        if (req.body.percentageScope === 'branch' && !req.body.branchId) {
            return res.status(400).json((0, response_1.createError)('نماینده‌گی برای سطح نماینده‌گی ضروری است'));
        }
        const payload = {
            userId,
            role: req.body.role,
            branchId: req.body.branchId || null,
            salaryType: req.body.salaryType,
            fixedAmount: Number(req.body.fixedAmount || 0),
            percentage: Number(req.body.percentage || 0),
            percentageScope: req.body.percentageScope,
            isActive: req.body.isActive ?? true,
            createdBy: req.user?.userId ?? null,
            updatedBy: req.user?.userId ?? null
        };
        const setting = await SalarySetting_1.SalarySetting.findOneAndUpdate({ userId, role: req.body.role }, { $set: payload }, { upsert: true, new: true, setDefaultsOnInsert: true });
        res.status(201).json((0, response_1.createResponse)(setting, 'تنظیمات معاش ذخیره شد'));
    }
    catch (error) {
        next(error);
    }
});
salarySettingsRouter.put('/:id', (0, auth_1.authorize)(['super_admin', 'admin', 'branch_manager', 'owner']), (0, validate_1.validate)(settingSchema), async (req, res, next) => {
    try {
        const userId = req.body.userId || req.body.employeeId;
        if (req.body.salaryType !== 'fixed' && req.body.percentageScope === 'all_system' && !canEditTaxRules(req)) {
            return res.status(403).json((0, response_1.createError)('تنظیم فیصدی کل سیستم فقط برای سوپر ادمین مجاز است'));
        }
        const setting = await SalarySetting_1.SalarySetting.findOneAndUpdate({ _id: req.params.id, isDeleted: false }, {
            $set: {
                userId,
                role: req.body.role,
                branchId: req.body.branchId || null,
                salaryType: req.body.salaryType,
                fixedAmount: Number(req.body.fixedAmount || 0),
                percentage: Number(req.body.percentage || 0),
                percentageScope: req.body.percentageScope,
                isActive: req.body.isActive ?? true,
                updatedBy: req.user?.userId ?? null
            }
        }, { new: true });
        if (!setting)
            return res.status(404).json((0, response_1.createError)('تنظیمات معاش پیدا نشد'));
        res.json((0, response_1.createResponse)(setting, 'تنظیمات معاش به‌روزرسانی شد'));
    }
    catch (error) {
        next(error);
    }
});
exports.payrollRouter = router;

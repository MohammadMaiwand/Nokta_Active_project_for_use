"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.academyFinancialReportRouter = void 0;
const express_1 = require("express");
const joi_1 = __importDefault(require("joi"));
const auth_1 = require("../../middlewares/auth");
const validate_1 = require("../../middlewares/validate");
const response_1 = require("../../helpers/response");
const Student_1 = require("../../models/Student");
const Payment_1 = require("../../models/Payment");
const Expense_1 = require("../../models/Expense");
const Branch_1 = require("../../models/Branch");
const SalaryRecord_1 = require("../../models/SalaryRecord");
const User_1 = require("../../models/User");
const TaxPercentageSetting_1 = require("../../models/TaxPercentageSetting");
const afghanistanSalaryTaxService_1 = require("../../services/afghanistanSalaryTaxService");
const router = (0, express_1.Router)();
const querySchema = joi_1.default.object({
    query: joi_1.default.object({
        reportType: joi_1.default.string().valid('monthly', 'quarterly', 'yearly').required(),
        hijriYear: joi_1.default.number().required(),
        hijriMonth: joi_1.default.number().min(1).max(12).optional(),
        quarter: joi_1.default.number().min(1).max(4).optional(),
        branchId: joi_1.default.string().hex().length(24).optional(),
        role: joi_1.default.string().valid('all', 'teacher', 'manager').optional(),
        paymentType: joi_1.default.string().valid('all', 'student_fee', 'employee_salary', 'teacher_salary', 'manager_salary').optional(),
        status: joi_1.default.string().valid('all', 'paid', 'completed', 'pending', 'due', 'unpaid', 'cancelled', 'refunded').optional(),
        paymentStatus: joi_1.default.string().valid('all', 'paid', 'completed', 'pending', 'due', 'unpaid', 'cancelled', 'refunded').optional(),
        format: joi_1.default.string().valid('excel', 'pdf').optional()
    })
});
function quarterMonths(quarter) {
    if (quarter === 1)
        return [1, 2, 3];
    if (quarter === 2)
        return [4, 5, 6];
    if (quarter === 3)
        return [7, 8, 9];
    return [10, 11, 12];
}
function includeByPeriod(reportType, rowYear, rowMonth, targetYear, targetMonth, quarter) {
    if (reportType === 'yearly')
        return rowYear === targetYear;
    if (reportType === 'monthly')
        return rowYear === targetYear && rowMonth === Number(targetMonth);
    return rowYear === targetYear && quarterMonths(Number(quarter || 1)).includes(rowMonth);
}
function normalizeCategory(input) {
    return String(input || '').trim().toLowerCase();
}
function expenseKind(item) {
    const category = normalizeCategory(item.category);
    const title = normalizeCategory(item.title);
    if (['rent', 'کرایه', 'کرايه'].includes(category) || ['rent', 'کرایه', 'کرايه'].includes(title))
        return 'rent';
    if (['electricity', 'electricity_bill', 'برق', 'بل برق'].includes(category) || ['electricity', 'electricity_bill', 'برق', 'بل برق'].includes(title))
        return 'electricity';
    return 'other';
}
function isConfirmedStatus(status) {
    return ['paid', 'completed'].includes(String(status || '').toLowerCase());
}
function branchName(value) {
    if (!value || typeof value !== 'object')
        return '';
    return String(value.name ?? value.code ?? '');
}
function personName(value) {
    if (!value || typeof value !== 'object')
        return '';
    return String(value.name ?? [value.firstName, value.lastName].filter(Boolean).join(' ') ?? '').trim();
}
function studentName(value) {
    if (!value || typeof value !== 'object')
        return '';
    const display = value.studentDisplay ?? {};
    return String(display.fullName ?? [value.firstName, value.lastName].filter(Boolean).join(' ') ?? '').trim();
}
function className(value) {
    if (!value || typeof value !== 'object')
        return '';
    return String(value.className ?? value.name ?? value.title ?? '');
}
function paymentTypeMatches(paymentFor, paymentType) {
    if (paymentType === 'all')
        return true;
    if (paymentType === 'employee_salary')
        return paymentFor === 'teacher_salary' || paymentFor === 'manager_salary';
    return paymentFor === paymentType;
}
function salaryRoleMatches(role, filterRole) {
    if (filterRole === 'all')
        return true;
    if (filterRole === 'teacher')
        return role === 'teacher';
    return role === 'manager' || role === 'admin';
}
async function getActiveTaxSetting(branchId) {
    const now = new Date();
    const baseFilter = {
        isDeleted: false,
        isActive: true,
        effectiveFrom: { $lte: now },
        $or: [{ effectiveTo: null }, { effectiveTo: { $gte: now } }]
    };
    const branchFilter = branchId ? { ...baseFilter, branchId } : { ...baseFilter, branchId: null };
    let setting = await TaxPercentageSetting_1.TaxPercentageSetting.findOne(branchFilter).sort({ effectiveFrom: -1 }).lean();
    if (!setting && branchId) {
        setting = await TaxPercentageSetting_1.TaxPercentageSetting.findOne({ ...baseFilter, branchId: null }).sort({ effectiveFrom: -1 }).lean();
    }
    return setting;
}
async function buildReport(query, user) {
    const reportType = String(query.reportType);
    const hijriYear = Number(query.hijriYear);
    const hijriMonth = query.hijriMonth ? Number(query.hijriMonth) : undefined;
    const quarter = query.quarter ? Number(query.quarter) : undefined;
    const status = String(query.status || query.paymentStatus || 'all');
    const role = String(query.role || 'all');
    const paymentType = String(query.paymentType || 'all');
    const branchId = user?.canonicalRole === 'admin' || user?.canonicalRole === 'branch_manager'
        ? (user?.branchId ?? null)
        : (query.branchId ? String(query.branchId) : null);
    const paymentStatusFilter = status === 'all'
        ? { $nin: ['cancelled', 'refunded'] }
        : status === 'paid'
            ? { $in: ['paid', 'completed'] }
            : status === 'due'
                ? { $in: ['pending', 'unpaid'] }
                : status;
    const [students, studentAccounts, payments, salaryRecords, expenses, branch, taxSetting] = await Promise.all([
        Student_1.Student.find({ isDeleted: false, status: 'active', ...(branchId ? { branchId } : {}) })
            .select('_id branchId registrationDate studentId')
            .lean(),
        User_1.User.find({ isDeleted: false, role: 'student', active: { $ne: false }, status: { $nin: ['inactive', 'blocked', 'expired'] }, ...(branchId ? { branchId } : {}) })
            .select('_id studentId branchId createdAt')
            .lean(),
        Payment_1.Payment.find({ isDeleted: false, ...(branchId ? { branchId } : {}), status: paymentStatusFilter })
            .populate({ path: 'studentId', select: 'firstName lastName studentId rollNo branchId classId subjectId', populate: [
                { path: 'branchId', select: 'name code' },
                { path: 'classId', select: 'className name title' }
            ] })
            .populate('payeeUserId', 'name role branchId salaryType fixedSalary percentageRate customPercentage')
            .populate('branchId', 'name code')
            .select('paymentFor studentId payeeUserId payeeRole amount grossAmount taxAmount netAmount paymentDate status method invoiceNumber referenceNumber branchId notes')
            .lean(),
        SalaryRecord_1.SalaryRecord.find({ isDeleted: false, ...(branchId ? { branchId } : {}) })
            .populate('userId', 'name role branchId salaryType fixedSalary percentageRate customPercentage')
            .populate('branchId', 'name code')
            .lean(),
        Expense_1.Expense.find({ isDeleted: false, category: { $ne: 'income' }, ...(branchId ? { branchId } : {}) })
            .populate('branchId', 'name code')
            .select('amount date category title notes branchId')
            .lean(),
        branchId ? Branch_1.Branch.findById(branchId).select('name code').lean() : Promise.resolve(null),
        getActiveTaxSetting(branchId ?? undefined)
    ]);
    const filteredStudents = students.filter((student) => {
        const { year, month } = (0, afghanistanSalaryTaxService_1.getHijriYearMonth)(student.registrationDate);
        return includeByPeriod(reportType, year, month, hijriYear, hijriMonth, quarter);
    });
    const filteredPayments = payments.filter((payment) => {
        const { year, month } = (0, afghanistanSalaryTaxService_1.getHijriYearMonth)(payment.paymentDate);
        const paymentFor = String(payment.paymentFor || 'student_fee');
        return includeByPeriod(reportType, year, month, hijriYear, hijriMonth, quarter)
            && paymentTypeMatches(paymentFor, paymentType)
            && (paymentFor === 'student_fee' || role === 'all' || salaryRoleMatches(String(payment.payeeRole || ''), role));
    });
    const filteredSalaryRecords = salaryRecords.filter((record) => {
        const salaryPaymentFor = String(record.role) === 'teacher' ? 'teacher_salary' : 'manager_salary';
        return includeByPeriod(reportType, Number(record.hijriYear || 0), Number(record.hijriMonth || 0), hijriYear, hijriMonth, quarter)
            && salaryRoleMatches(String(record.role || ''), role)
            && paymentTypeMatches(salaryPaymentFor, paymentType)
            && (status === 'all' || (['paid', 'completed'].includes(status) ? record.paymentStatus === 'paid' : ['due', 'pending', 'unpaid'].includes(status) ? record.paymentStatus !== 'paid' : true));
    });
    const filteredExpenses = expenses.filter((expense) => {
        const { year, month } = (0, afghanistanSalaryTaxService_1.getHijriYearMonth)(expense.date);
        return includeByPeriod(reportType, year, month, hijriYear, hijriMonth, quarter);
    });
    const totalStudentKeys = new Set(studentAccounts.map((account) => String(account.studentId || account._id)));
    students.forEach((student) => totalStudentKeys.add(String(student.studentId || student._id)));
    const totalStudentsCount = totalStudentKeys.size;
    const studentPayments = filteredPayments.filter((payment) => String(payment.paymentFor || 'student_fee') === 'student_fee' && isConfirmedStatus(payment.status));
    const salaryPayments = filteredPayments.filter((payment) => ['teacher_salary', 'manager_salary'].includes(String(payment.paymentFor || '')));
    const payingStudentsCount = new Set(studentPayments.map((payment) => String(payment.studentId?._id ?? payment.studentId ?? '')).filter(Boolean)).size;
    const totalStudentPayments = studentPayments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0);
    const teacherRecords = filteredSalaryRecords.filter((record) => String(record.role) === 'teacher');
    const managerRecords = filteredSalaryRecords.filter((record) => ['manager', 'admin'].includes(String(record.role)));
    const teacherSalaryPayments = salaryPayments.filter((payment) => payment.paymentFor === 'teacher_salary' && isConfirmedStatus(payment.status));
    const managerSalaryPayments = salaryPayments.filter((payment) => payment.paymentFor === 'manager_salary' && isConfirmedStatus(payment.status));
    const totalTeacherGrossSalary = teacherRecords.reduce((sum, row) => sum + Number(row.grossSalary || 0), 0);
    const totalManagerGrossSalary = managerRecords.reduce((sum, row) => sum + Number(row.grossSalary || 0), 0);
    const totalTeacherTax = teacherSalaryPayments.length
        ? teacherSalaryPayments.reduce((sum, row) => sum + Number(row.taxAmount || 0), 0)
        : teacherRecords.filter((row) => row.paymentStatus === 'paid').reduce((sum, row) => sum + Number(row.taxAmount || 0), 0);
    const totalManagerTax = managerSalaryPayments.length
        ? managerSalaryPayments.reduce((sum, row) => sum + Number(row.taxAmount || 0), 0)
        : managerRecords.filter((row) => row.paymentStatus === 'paid').reduce((sum, row) => sum + Number(row.taxAmount || 0), 0);
    const totalTeacherNetSalary = teacherSalaryPayments.length
        ? teacherSalaryPayments.reduce((sum, row) => sum + Number(row.netAmount || row.amount || 0), 0)
        : teacherRecords.filter((row) => row.paymentStatus === 'paid').reduce((sum, row) => sum + Number(row.paidAmount || row.netSalary || 0), 0);
    const totalManagerNetSalary = managerSalaryPayments.length
        ? managerSalaryPayments.reduce((sum, row) => sum + Number(row.netAmount || row.amount || 0), 0)
        : managerRecords.filter((row) => row.paymentStatus === 'paid').reduce((sum, row) => sum + Number(row.paidAmount || row.netSalary || 0), 0);
    const totalSalaryTax = totalTeacherTax + totalManagerTax;
    const quarterlyRate = Number(taxSetting?.quarterlyRate ?? 0);
    const annualRate = Number(taxSetting?.annualRate ?? 0);
    const quarterlyTax = reportType === 'quarterly' || (reportType === 'monthly' && Boolean(taxSetting?.monthlyQuarterlyEnabled))
        ? (totalStudentPayments * quarterlyRate) / 100
        : 0;
    const annualTax = reportType === 'yearly' || ((reportType === 'monthly' || reportType === 'quarterly') && Boolean(taxSetting?.showAnnualEstimatedShare))
        ? (totalStudentPayments * annualRate) / 100
        : 0;
    const totalSmallStudentTaxes = quarterlyTax + annualTax;
    const rentTotal = filteredExpenses.filter((item) => expenseKind(item) === 'rent').reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const electricityTotal = filteredExpenses.filter((item) => expenseKind(item) === 'electricity').reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const otherExpensesTotal = filteredExpenses.filter((item) => expenseKind(item) === 'other').reduce((sum, item) => sum + Number(item.amount || 0), 0);
    const totalNetSalaryPaid = totalTeacherNetSalary + totalManagerNetSalary;
    const totalDeductions = totalNetSalaryPaid + totalSalaryTax + totalSmallStudentTaxes + rentTotal + electricityTotal + otherExpensesTotal;
    const netAcademyProfit = totalStudentPayments - totalDeductions;
    const studentPaymentRows = studentPayments.map((payment) => ({
        id: String(payment._id),
        studentName: studentName(payment.studentId),
        branchName: branchName(payment.branchId) || branchName(payment.studentId?.branchId),
        className: className(payment.studentId?.classId),
        amount: Number(payment.amount || 0),
        paymentDate: payment.paymentDate,
        paymentType: 'پرداخت فیس شاگرد',
        status: payment.status,
        invoiceNumber: payment.invoiceNumber || payment.referenceNumber || ''
    }));
    const teacherSalaries = teacherRecords.map((record) => ({
        id: String(record._id),
        teacherName: personName(record.userId),
        branchName: branchName(record.branchId),
        salaryType: record.userId?.salaryType ?? '',
        grossSalary: Number(record.grossSalary || 0),
        taxCategory: record.taxCategory,
        taxAmount: Number(record.taxAmount || 0),
        netSalary: Number(record.netSalary || 0),
        salaryPaymentStatus: record.paymentStatus,
        period: `${record.hijriMonth}/${record.hijriYear}`,
        taxExplanation: record.taxExplanation
    }));
    const managerSalaries = managerRecords.map((record) => ({
        id: String(record._id),
        managerName: personName(record.userId),
        branchName: branchName(record.branchId),
        salaryType: record.userId?.salaryType ?? '',
        fixedSalary: Number(record.fixedAmount || record.userId?.fixedSalary || 0),
        percentage: Number(record.percentageUsed || record.userId?.percentageRate || 0),
        totalStudentPaymentsForPercentage: Number(record.totalStudentPaymentsUsed || 0),
        calculatedCommission: Number(record.commissionAmount || 0),
        grossSalary: Number(record.grossSalary || 0),
        taxCategory: record.taxCategory,
        taxAmount: Number(record.taxAmount || 0),
        netSalary: Number(record.netSalary || 0),
        salaryPaymentStatus: record.paymentStatus,
        taxExplanation: record.taxExplanation
    }));
    const expenseRows = filteredExpenses.map((expense) => ({
        id: String(expense._id),
        expenseType: expenseKind(expense) === 'rent' ? 'کرایه' : expenseKind(expense) === 'electricity' ? 'بل برق' : (expense.category || expense.title || 'سایر مصارفات'),
        amount: Number(expense.amount || 0),
        branchName: branchName(expense.branchId),
        paymentDate: expense.date,
        status: 'paid',
        notes: expense.notes || expense.title || ''
    }));
    const summary = {
        totalStudentsCount,
        payingStudentsCount,
        totalStudentPayments,
        totalTeacherGrossSalary,
        totalTeacherTax,
        totalTeacherNetSalary,
        totalManagerGrossSalary,
        totalManagerTax,
        totalManagerNetSalary,
        totalSalaryTax,
        totalTeacherNetSalaryPaid: totalTeacherNetSalary,
        totalManagerNetSalaryPaid: totalManagerNetSalary,
        rentTotal,
        electricityTotal,
        otherExpensesTotal,
        totalSmallStudentTaxes,
        totalDeductions,
        netAcademyProfit
    };
    const finalRows = [
        { key: 'totalStudentPayments', label: 'مجموع عواید شاگردان', value: totalStudentPayments },
        { key: 'totalTeacherGrossSalary', label: 'مجموع معاش ناخالص استادان', value: totalTeacherGrossSalary },
        { key: 'totalManagerGrossSalary', label: 'مجموع معاش ناخالص مدیران', value: totalManagerGrossSalary },
        { key: 'totalSalaryTax', label: 'مجموع مالیات معاشات', value: totalSalaryTax },
        { key: 'totalNetSalaryPaid', label: 'مجموع معاش خالص پرداخت‌شده', value: totalNetSalaryPaid },
        { key: 'rentTotal', label: 'مجموع کرایه', value: rentTotal },
        { key: 'electricityTotal', label: 'مجموع بل برق', value: electricityTotal },
        { key: 'otherExpensesTotal', label: 'مجموع سایر مصارفات', value: otherExpensesTotal },
        { key: 'totalSmallStudentTaxes', label: 'مجموع مالیات کوچک شاگردان', value: totalSmallStudentTaxes },
        { key: 'totalDeductions', label: 'مجموع کسرات', value: totalDeductions },
        { key: 'netAcademyProfit', label: 'مفاد خالص اکادمی', value: netAcademyProfit }
    ];
    const explanations = [
        'فیلتر سال/ماه هجری شمسی روی تاریخ پرداخت‌ها، تاریخ مصارفات و ماه/سال رکورد معاش تطبیق شد.',
        'فقط پرداخت‌های شاگرد با وضعیت paid یا completed در عواید محاسبه می‌شود.',
        'معاش خالص پرداخت‌شده و مالیه دولتی معاشات جداگانه از مفاد کسر می‌شود.',
        `فیصدی مالیات ربع‌وار استفاده‌شده: ${quarterlyRate}%`,
        `فیصدی مالیات سالانه استفاده‌شده: ${annualRate}%`,
        !studentPayments.length ? 'هیچ پرداخت فیس شاگرد برای فیلتر انتخاب‌شده پیدا نشد؛ بنابراین عواید شاگردان 0 است.' : '',
        !filteredSalaryRecords.length ? 'هیچ رکورد معاش برای فیلتر انتخاب‌شده پیدا نشد؛ بنابراین جزئیات معاش 0 است.' : '',
        !filteredExpenses.length ? 'هیچ مصرف برای فیلتر انتخاب‌شده پیدا نشد؛ بنابراین مصارفات 0 است.' : '',
        !taxSetting ? 'فیصدی مالیات فعال پیدا نشد. لطفا از تنظیمات فیصدی مالیات آن را فعال کنید.' : ''
    ].filter(Boolean);
    return {
        filters: { reportType, hijriYear, hijriMonth: hijriMonth ?? null, quarter: quarter ?? null, branchId, role, paymentType, status, paymentStatus: status },
        period: { reportType, hijriYear, hijriMonth: hijriMonth ?? null, quarter: quarter ?? null },
        branch: branch ? { id: String(branch._id), name: branch.name ?? branch.code ?? '' } : null,
        summary,
        studentCounts: { totalActiveStudents: filteredStudents.length, totalStudentsAllScope: totalStudentsCount, payingStudents: payingStudentsCount },
        revenue: { totalConfirmedStudentPayments: totalStudentPayments },
        taxRates: {
            quarterlyRate,
            annualRate,
            monthlyQuarterlyEnabled: Boolean(taxSetting?.monthlyQuarterlyEnabled),
            showAnnualEstimatedShare: Boolean(taxSetting?.showAnnualEstimatedShare)
        },
        taxAmounts: { quarterlyTax, annualTax, warning: taxSetting ? '' : 'فیصدی مالیات فعال پیدا نشد.' },
        expenses: expenseRows,
        expenseTotals: { rent: rentTotal, electricity: electricityTotal, otherExpenses: otherExpensesTotal, totalExpenses: rentTotal + electricityTotal + otherExpensesTotal },
        deductions: { totalSmallTaxes: totalSmallStudentTaxes, totalDeductions },
        netProfit: netAcademyProfit,
        netAcademyProfit,
        studentPayments: studentPaymentRows,
        teacherSalaries,
        managerSalaries,
        finalRows,
        explanations,
        tableRows: finalRows.map((row) => ({ ...row, source: 'calculated' })),
        totalsFooter: {
            totalRevenue: totalStudentPayments,
            totalTaxes: totalSmallStudentTaxes + totalSalaryTax,
            totalExpenses: rentTotal + electricityTotal + otherExpensesTotal,
            netProfit: netAcademyProfit
        }
    };
}
router.get('/', (0, validate_1.validate)(querySchema), auth_1.authenticate, (0, auth_1.authorize)(['super_admin', 'admin', 'branch_manager', 'owner']), async (req, res, next) => {
    try {
        const report = await buildReport(req.query, req.user);
        res.json((0, response_1.createResponse)(report));
    }
    catch (error) {
        next(error);
    }
});
router.get('/export', (0, validate_1.validate)(querySchema), auth_1.authenticate, (0, auth_1.authorize)(['super_admin', 'admin', 'branch_manager', 'owner']), async (req, res, next) => {
    try {
        const report = await buildReport(req.query, req.user);
        const rows = [
            ['جدول خلاصه نهایی'],
            ['عنوان', 'مقدار'],
            ...report.finalRows.map((row) => [row.label, row.value]),
            [],
            ['جدول پرداخت‌های شاگردان'],
            ['نام شاگرد', 'نماینده‌گی', 'صنف', 'مقدار پرداخت', 'تاریخ پرداخت', 'نوع پرداخت', 'وضعیت پرداخت', 'نمبر رسید'],
            ...report.studentPayments.map((row) => [row.studentName, row.branchName, row.className, row.amount, row.paymentDate, row.paymentType, row.status, row.invoiceNumber]),
            [],
            ['جدول معاش استادان'],
            ['نام استاد', 'نماینده‌گی', 'نوع معاش', 'معاش ناخالص', 'کتگوری مالیاتی', 'مقدار مالیه', 'معاش خالص', 'وضعیت پرداخت معاش', 'ماه/ربع/سال', 'توضیح مالیاتی'],
            ...report.teacherSalaries.map((row) => [row.teacherName, row.branchName, row.salaryType, row.grossSalary, row.taxCategory, row.taxAmount, row.netSalary, row.salaryPaymentStatus, row.period, row.taxExplanation]),
            [],
            ['جدول معاش مدیران'],
            ['نام مدیر', 'نماینده‌گی', 'نوع معاش', 'معاش ثابت', 'فیصدی', 'مجموع پرداخت شاگردان برای فیصدی', 'کمیشن محاسبه‌شده', 'معاش ناخالص', 'کتگوری مالیاتی', 'مقدار مالیه', 'معاش خالص', 'وضعیت پرداخت معاش', 'توضیح مالیاتی'],
            ...report.managerSalaries.map((row) => [row.managerName, row.branchName, row.salaryType, row.fixedSalary, row.percentage, row.totalStudentPaymentsForPercentage, row.calculatedCommission, row.grossSalary, row.taxCategory, row.taxAmount, row.netSalary, row.salaryPaymentStatus, row.taxExplanation]),
            [],
            ['جدول مصارفات'],
            ['نوع مصرف', 'مقدار', 'نماینده‌گی', 'تاریخ پرداخت', 'وضعیت', 'توضیحات'],
            ...report.expenses.map((row) => [row.expenseType, row.amount, row.branchName, row.paymentDate, row.status, row.notes])
        ];
        const csv = rows.map((row) => row.map((col) => `"${String(col ?? '').replace(/"/g, '""')}"`).join(',')).join('\n');
        res.setHeader('Content-Type', 'text/csv; charset=utf-8');
        res.setHeader('Content-Disposition', 'attachment; filename="academy-financial-report.csv"');
        res.send(`\uFEFF${csv}`);
    }
    catch (error) {
        next(error);
    }
});
exports.academyFinancialReportRouter = router;

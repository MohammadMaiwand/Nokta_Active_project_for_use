"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.dashboardRouter = void 0;
const express_1 = require("express");
const mongoose_1 = __importDefault(require("mongoose"));
const auth_1 = require("../../middlewares/auth");
const response_1 = require("../../helpers/response");
const AuditLog_1 = require("../../models/AuditLog");
const Book_1 = require("../../models/Book");
const Branch_1 = require("../../models/Branch");
const Class_1 = require("../../models/Class");
const Attendance_1 = require("../../models/Attendance");
const Expense_1 = require("../../models/Expense");
const Family_1 = require("../../models/Family");
const FinanceEntry_1 = require("../../models/FinanceEntry");
const Notification_1 = require("../../models/Notification");
const Payment_1 = require("../../models/Payment");
const Report_1 = require("../../models/Report");
const Result_1 = require("../../models/Result");
const Role_1 = require("../../models/Role");
const Subject_1 = require("../../models/Subject");
const Student_1 = require("../../models/Student");
const User_1 = require("../../models/User");
const Exam_1 = require("../../models/Exam");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate, (0, auth_1.authorize)(['super_admin', 'admin', 'branch_manager', 'teacher', 'accountant', 'librarian', 'student', 'family_student', 'parent', 'owner']));
function buildTrendMonths(start, count) {
    return Array.from({ length: count }, (_, index) => {
        const monthDate = new Date(start.getFullYear(), start.getMonth() + index, 1);
        return {
            year: monthDate.getFullYear(),
            month: monthDate.getMonth() + 1
        };
    });
}
router.get('/summary', async (req, res, next) => {
    try {
        const now = new Date();
        const startDate = new Date(now.getFullYear(), now.getMonth() - 5, 1, 0, 0, 0, 0);
        const months = buildTrendMonths(startDate, 6);
        const role = req.user?.canonicalRole ?? req.user?.role;
        const userId = req.user?.userId;
        const branchId = req.user?.branchId;
        const isTeacher = role === 'teacher';
        const isStudent = role === 'student';
        const isFamily = role === 'parent' || role === 'family_student' || role === 'family';
        const isBranchScoped = role === 'branch_manager' && branchId;
        const canViewFinance = ['super_admin', 'admin', 'owner', 'branch_manager', 'accountant'].includes(String(role));
        const branchObjectId = branchId && mongoose_1.default.Types.ObjectId.isValid(branchId)
            ? new mongoose_1.default.Types.ObjectId(branchId)
            : null;
        const branchFilter = isBranchScoped && branchObjectId ? { branchId: branchObjectId } : {};
        const studentFilter = { isDeleted: false, ...branchFilter };
        const teacherFilter = { role: 'teacher', isDeleted: false, ...branchFilter };
        const classFilter = { isDeleted: false, ...branchFilter };
        const subjectFilter = { isDeleted: false, ...branchFilter };
        const notificationFilter = { isDeleted: false, ...branchFilter };
        const paymentFilter = { isDeleted: false, ...branchFilter };
        const financeEntryFilter = { isDeleted: false, ...branchFilter };
        const expenseFilter = { isDeleted: false, category: { $ne: 'income' }, ...branchFilter };
        const resultFilter = { isDeleted: false };
        const bookFilter = { isDeleted: false, ...branchFilter };
        if (isTeacher && userId) {
            studentFilter.teacherId = userId;
            teacherFilter._id = userId;
            classFilter.assignedTeachers = userId;
            subjectFilter.teacher = userId;
            resultFilter.gradedBy = userId;
            notificationFilter.recipientRoles = { $in: ['teacher', 'all'] };
            const teacherProfile = await User_1.User.findById(userId).select('branchId').lean();
            if (teacherProfile?.branchId) {
                bookFilter.branchId = teacherProfile.branchId;
            }
        }
        if (isStudent && userId) {
            const currentUser = await User_1.User.findById(userId).select('studentId classId subjectId assignedTeacherId').lean();
            const studentRecord = currentUser?.studentId
                ? await Student_1.Student.findOne({ studentId: currentUser.studentId, isDeleted: false }).select('_id classId subjectId teacherId remainingBalance').lean()
                : null;
            studentFilter._id = studentRecord?._id ? studentRecord._id : { $in: [] };
            classFilter._id = studentRecord?.classId ?? currentUser?.classId ?? { $in: [] };
            subjectFilter._id = studentRecord?.subjectId ?? currentUser?.subjectId ?? { $in: [] };
            teacherFilter._id = studentRecord?.teacherId ?? currentUser?.assignedTeacherId ?? { $in: [] };
            resultFilter.student = userId;
            paymentFilter.studentId = studentRecord?._id ? studentRecord._id : { $in: [] };
        }
        if (isFamily && userId) {
            const familyUser = await User_1.User.findById(userId).select('familyId parentProfileId').lean();
            const familyStudents = await Student_1.Student.find({
                isDeleted: false,
                ...(familyUser?.familyId ? { familyId: familyUser.familyId } : {}),
                ...(!familyUser?.familyId && familyUser?.parentProfileId ? { parentProfileId: familyUser.parentProfileId } : {})
            }).select('_id studentId classId subjectId teacherId').lean();
            const studentIds = familyStudents.map((student) => student._id);
            studentFilter._id = { $in: studentIds };
            classFilter._id = { $in: familyStudents.map((student) => student.classId).filter(Boolean) };
            subjectFilter._id = { $in: familyStudents.map((student) => student.subjectId).filter(Boolean) };
            teacherFilter._id = { $in: familyStudents.map((student) => student.teacherId).filter(Boolean) };
            const studentUsers = await User_1.User.find({
                role: 'student',
                isDeleted: false,
                studentId: { $in: familyStudents.map((student) => student.studentId).filter(Boolean) }
            }).select('_id').lean();
            resultFilter.student = { $in: studentUsers.map((student) => student._id) };
            paymentFilter.studentId = { $in: studentIds };
        }
        const [totalStudents, totalTeachers, totalClasses, totalSubjects, totalBranches, totalBooks, totalNotifications, totalUsers, totalFamilies, paymentTotals, manualIncomeTotals, expenseTotals, studentBalance, totalAuditLogs, studentTrend, teacherTrend, monthlyPayments, monthlyManualIncome, monthlyExpenses, expenseCategoryBreakdown] = await Promise.all([
            Student_1.Student.countDocuments(studentFilter),
            User_1.User.countDocuments(teacherFilter),
            Class_1.ClassModel.countDocuments(classFilter),
            Subject_1.Subject.countDocuments(subjectFilter),
            isBranchScoped && branchObjectId ? Branch_1.Branch.countDocuments({ _id: branchObjectId, isDeleted: false }) : Branch_1.Branch.countDocuments({ isDeleted: false }),
            isTeacher ? Promise.resolve(0) : Book_1.Book.countDocuments(bookFilter),
            Notification_1.Notification.countDocuments(notificationFilter),
            isTeacher || isStudent || isFamily ? 1 : User_1.User.countDocuments({ isDeleted: false, ...branchFilter }),
            Family_1.Family.countDocuments({ isDeleted: false }),
            canViewFinance ? Payment_1.Payment.aggregate([{ $match: paymentFilter }, { $group: { _id: null, total: { $sum: '$amount' } } }]) : Promise.resolve([]),
            canViewFinance ? FinanceEntry_1.FinanceEntry.aggregate([{ $match: financeEntryFilter }, { $group: { _id: null, total: { $sum: '$amount' } } }]) : Promise.resolve([]),
            canViewFinance ? Expense_1.Expense.aggregate([{ $match: expenseFilter }, { $group: { _id: null, total: { $sum: '$amount' } } }]) : Promise.resolve([]),
            Student_1.Student.aggregate([
                { $match: studentFilter },
                { $group: { _id: null, total: { $sum: '$remainingBalance' }, totalFees: { $sum: '$feeAmount' } } }
            ]),
            isTeacher || isStudent || isFamily ? Promise.resolve(0) : AuditLog_1.AuditLog.countDocuments({ isDeleted: false, ...branchFilter }),
            Student_1.Student.aggregate([
                { $match: { ...studentFilter, createdAt: { $gte: startDate } } },
                { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, total: { $sum: 1 } } },
                { $sort: { '_id.year': 1, '_id.month': 1 } }
            ]),
            User_1.User.aggregate([
                { $match: { ...teacherFilter, createdAt: { $gte: startDate } } },
                { $group: { _id: { year: { $year: '$createdAt' }, month: { $month: '$createdAt' } }, total: { $sum: 1 } } },
                { $sort: { '_id.year': 1, '_id.month': 1 } }
            ]),
            canViewFinance ? Payment_1.Payment.aggregate([
                { $match: { ...paymentFilter, paymentDate: { $gte: startDate } } },
                { $group: { _id: { year: { $year: '$paymentDate' }, month: { $month: '$paymentDate' } }, total: { $sum: '$amount' } } },
                { $sort: { '_id.year': 1, '_id.month': 1 } }
            ]) : Promise.resolve([]),
            canViewFinance ? FinanceEntry_1.FinanceEntry.aggregate([
                { $match: { ...financeEntryFilter, date: { $gte: startDate } } },
                { $group: { _id: { year: { $year: '$date' }, month: { $month: '$date' } }, total: { $sum: '$amount' } } },
                { $sort: { '_id.year': 1, '_id.month': 1 } }
            ]) : Promise.resolve([]),
            canViewFinance ? Expense_1.Expense.aggregate([
                { $match: { ...expenseFilter, date: { $gte: startDate } } },
                { $group: { _id: { year: { $year: '$date' }, month: { $month: '$date' } }, total: { $sum: '$amount' } } },
                { $sort: { '_id.year': 1, '_id.month': 1 } }
            ]) : Promise.resolve([]),
            canViewFinance ? Expense_1.Expense.aggregate([
                { $match: expenseFilter },
                { $group: { _id: '$category', total: { $sum: '$amount' } } },
                { $sort: { total: -1 } },
                { $limit: 6 }
            ]) : Promise.resolve([])
        ]);
        const enrollmentTrend = months.map((month) => ({
            year: month.year,
            month: month.month,
            students: studentTrend.find((entry) => entry._id.year === month.year && entry._id.month === month.month)?.total ?? 0,
            teachers: teacherTrend.find((entry) => entry._id.year === month.year && entry._id.month === month.month)?.total ?? 0
        }));
        const monthlyFinances = months.map((month) => ({
            year: month.year,
            month: month.month,
            income: (monthlyPayments.find((entry) => entry._id.year === month.year && entry._id.month === month.month)?.total ?? 0) +
                (monthlyManualIncome.find((entry) => entry._id.year === month.year && entry._id.month === month.month)?.total ?? 0),
            expenses: monthlyExpenses.find((entry) => entry._id.year === month.year && entry._id.month === month.month)?.total ?? 0
        }));
        res.json((0, response_1.createResponse)({
            totalStudents,
            totalTeachers,
            totalClasses,
            totalSubjects,
            totalBranches,
            totalBooks,
            totalNotifications,
            totalUsers,
            totalFamilies,
            incomeTotal: (paymentTotals[0]?.total ?? 0) + (manualIncomeTotals[0]?.total ?? 0),
            expenseTotal: expenseTotals[0]?.total ?? 0,
            outstandingBalance: studentBalance[0]?.total ?? 0,
            totalStudentFees: studentBalance[0]?.totalFees ?? 0,
            totalAuditLogs,
            enrollmentTrend,
            monthlyFinances,
            expenseCategoryBreakdown: expenseCategoryBreakdown.map((entry) => ({
                category: entry._id,
                total: entry.total
            }))
        }));
    }
    catch (error) {
        next(error);
    }
});
router.get('/master-summary', (0, auth_1.authorize)(['super_admin']), async (_req, res, next) => {
    try {
        const [users, students, teachers, classes, subjects, attendance, exams, results, payments, financeEntries, expenses, reports, branches, notifications, auditLogs, roles] = await Promise.all([
            User_1.User.countDocuments({ isDeleted: false }),
            Student_1.Student.countDocuments({ isDeleted: false }),
            User_1.User.countDocuments({ role: 'teacher', isDeleted: false }),
            Class_1.ClassModel.countDocuments({ isDeleted: false }),
            Subject_1.Subject.countDocuments({ isDeleted: false }),
            Attendance_1.Attendance.countDocuments({ isDeleted: false }),
            Exam_1.Exam.countDocuments({ isDeleted: false }),
            Result_1.Result.countDocuments({ isDeleted: false }),
            Payment_1.Payment.countDocuments({ isDeleted: false }),
            FinanceEntry_1.FinanceEntry.countDocuments({ isDeleted: false }),
            Expense_1.Expense.countDocuments({ isDeleted: false, category: { $ne: 'income' } }),
            Report_1.Report.countDocuments({ isDeleted: false }),
            Branch_1.Branch.countDocuments({ isDeleted: false }),
            Notification_1.Notification.countDocuments({ isDeleted: false }),
            AuditLog_1.AuditLog.countDocuments({ isDeleted: false }),
            Role_1.Role.countDocuments({ isDeleted: false })
        ]);
        res.json((0, response_1.createResponse)({
            users,
            students,
            teachers,
            classes,
            subjects,
            attendance,
            exams,
            results,
            payments,
            finance: financeEntries,
            expenses,
            reports,
            branches,
            notifications,
            audit: auditLogs,
            roles
        }));
    }
    catch (error) {
        next(error);
    }
});
exports.dashboardRouter = router;

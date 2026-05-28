"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PublicRegistrationService = void 0;
const Class_1 = require("../models/Class");
const Subject_1 = require("../models/Subject");
const Student_1 = require("../models/Student");
const User_1 = require("../models/User");
const Family_1 = require("../models/Family");
const Enrollment_1 = require("../models/Enrollment");
const Payment_1 = require("../models/Payment");
const teacherCompensationService_1 = require("./teacherCompensationService");
const Notification_1 = require("../models/Notification");
const password_1 = require("../utils/password");
const businessRuleService_1 = require("./businessRuleService");
const registrationCheckoutService_1 = require("./registrationCheckoutService");
const paymentProviderService_1 = require("./paymentProviderService");
const inputSecurity_1 = require("../utils/inputSecurity");
const timetableValidationService_1 = require("./timetableValidationService");
const businessRuleService = new businessRuleService_1.BusinessRuleService();
function generateStudentId() {
    return `S${Date.now().toString().slice(-6)}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
}
async function generateStudentRollNo() {
    const count = await Student_1.Student.countDocuments();
    return `STD-${count + 1}`;
}
class PublicRegistrationService {
    async quote(input) {
        const [klass, subject, teacher] = await Promise.all([
            Class_1.ClassModel.findOne({ _id: input.classId, active: true, isDeleted: false, registrationOpen: { $ne: false } }).lean(),
            Subject_1.Subject.findOne({ _id: input.subjectId, activeStatus: true, isDeleted: false }).lean(),
            User_1.User.findOne({ _id: input.teacherId, role: 'teacher', isDeleted: false }).lean()
        ]);
        if (!klass)
            throw new Error('Selected class is not open for registration');
        if (!subject)
            throw new Error('Selected subject is not available');
        if (!teacher)
            throw new Error('Selected teacher is not available');
        if (!(0, timetableValidationService_1.subjectBelongsToClass)(subject, klass)) {
            throw new Error('Selected subject does not belong to the chosen class');
        }
        if (!(0, timetableValidationService_1.teacherCanTeachClassSubject)(teacher, klass, subject)) {
            throw new Error('Selected teacher is not assigned to the chosen class and subject');
        }
        const pricing = (0, registrationCheckoutService_1.buildFeeBreakdown)(klass, subject);
        return {
            className: klass.className ?? klass.name,
            subjectName: subject.title,
            teacherName: teacher.name,
            pricing
        };
    }
    async createCheckout(input) {
        const pricing = (await this.quote(input)).pricing;
        const checkoutToken = (0, registrationCheckoutService_1.createRegistrationCheckoutToken)({
            email: input.email.toLowerCase(),
            classId: input.classId,
            subjectId: input.subjectId,
            teacherId: input.teacherId,
            ...pricing
        });
        const paymentConfig = paymentProviderService_1.paymentProviderService.getStatus();
        return {
            checkoutToken,
            pricing,
            paymentRequired: pricing.totalFee > 0,
            paymentProvider: paymentConfig.provider,
            paymentMode: paymentConfig.mode,
            liveReady: paymentConfig.liveReady
        };
    }
    async confirmCheckoutPayment(input) {
        const selection = await this.quote({
            classId: input.classId,
            subjectId: input.subjectId,
            teacherId: input.teacherId
        });
        const fee = selection.pricing;
        (0, registrationCheckoutService_1.verifyRegistrationCheckoutToken)(input.checkoutToken, {
            email: input.email.toLowerCase(),
            classId: input.classId,
            subjectId: input.subjectId,
            teacherId: input.teacherId,
            totalFee: fee.totalFee
        });
        const verification = await paymentProviderService_1.paymentProviderService.verifyRegistrationPayment({
            paymentReference: input.paymentReference,
            paymentMethod: input.paymentMethod,
            amount: fee.totalFee,
            currency: 'AFN',
            email: input.email.toLowerCase(),
            checkoutToken: input.checkoutToken
        });
        if (!verification.verified) {
            throw new Error(verification.message || 'Payment could not be verified');
        }
        const boundToken = (0, registrationCheckoutService_1.bindPaymentReferenceToCheckoutToken)(input.checkoutToken, input.paymentReference);
        return {
            checkoutToken: boundToken,
            verification,
            pricing: fee
        };
    }
    async registerStudent(input) {
        const email = input.email.toLowerCase();
        const [existingEmail, klass, subject, teacher] = await Promise.all([
            User_1.User.findOne({ email, isDeleted: false }).lean(),
            Class_1.ClassModel.findOne({ _id: input.classId, active: true, isDeleted: false, registrationOpen: { $ne: false } }).lean(),
            Subject_1.Subject.findOne({ _id: input.subjectId, activeStatus: true, isDeleted: false }).lean(),
            User_1.User.findOne({ _id: input.teacherId, role: 'teacher', isDeleted: false }).lean()
        ]);
        if (existingEmail)
            throw new Error('Email already exists');
        if (!klass)
            throw new Error('Selected class does not exist');
        if (!subject)
            throw new Error('Selected subject does not exist');
        if (!teacher)
            throw new Error('Selected teacher does not exist');
        if (!(0, timetableValidationService_1.subjectBelongsToClass)(subject, klass)) {
            throw new Error('Selected subject does not belong to the chosen class');
        }
        if (!(0, timetableValidationService_1.teacherCanTeachClassSubject)(teacher, klass, subject)) {
            throw new Error('Selected teacher is not assigned to the chosen class and subject');
        }
        await businessRuleService.assertStudentGenderMatchesClass(input.gender, input.classId);
        await businessRuleService.assertTeacherGenderMatchesClass(input.teacherId, input.classId);
        const pricing = (0, registrationCheckoutService_1.buildFeeBreakdown)(klass, subject);
        if (pricing.totalFee > 0) {
            if (!input.checkoutToken) {
                throw new Error('Payment confirmation is required before account activation');
            }
            const paymentReference = (0, inputSecurity_1.sanitizePlainText)(input.paymentReference, 120);
            if (!paymentReference) {
                throw new Error('Payment reference is required');
            }
            (0, registrationCheckoutService_1.verifyRegistrationCheckoutToken)(input.checkoutToken, {
                email,
                classId: input.classId,
                subjectId: input.subjectId,
                teacherId: input.teacherId,
                totalFee: pricing.totalFee,
                paymentReference
            });
            const verification = await paymentProviderService_1.paymentProviderService.verifyRegistrationPayment({
                paymentReference,
                paymentMethod: input.paymentMethod,
                amount: pricing.totalFee,
                currency: 'AFN',
                email,
                checkoutToken: input.checkoutToken
            });
            if (!verification.verified) {
                throw new Error(verification.message || 'Payment could not be verified');
            }
        }
        const family = await Family_1.Family.create({
            guardianName: `${input.firstName} ${input.lastName}`.trim(),
            guardianEmail: email,
            guardianPhone: input.phone,
            students: []
        });
        const studentId = generateStudentId();
        const paidAmount = pricing.totalFee > 0 ? pricing.totalFee : 0;
        const student = await Student_1.Student.create({
            rollNo: await generateStudentRollNo(),
            studentId,
            branchId: klass.branchId ?? subject.branchId ?? teacher.branchId ?? null,
            firstName: (0, inputSecurity_1.sanitizePlainText)(input.firstName, 80),
            lastName: (0, inputSecurity_1.sanitizePlainText)(input.lastName, 80),
            fatherName: `${input.firstName} ${input.lastName}`.trim(),
            familyPhone: input.phone,
            familyEmail: email,
            gender: input.gender,
            classId: input.classId,
            subjectId: input.subjectId,
            teacherId: input.teacherId,
            profileImage: (0, inputSecurity_1.sanitizePlainText)(input.profileImage, 500),
            feeAmount: pricing.totalFee,
            paidAmount,
            remainingBalance: Math.max(0, pricing.totalFee - paidAmount),
            accountStatus: pricing.totalFee > 0 ? 'active' : 'active',
            familyId: family._id
        });
        family.students = [student._id];
        await family.save();
        const user = await User_1.User.create({
            name: `${input.firstName} ${input.lastName}`.trim(),
            firstName: input.firstName,
            lastName: input.lastName,
            email,
            phone: input.phone,
            whatsapp: input.whatsapp || input.phone,
            password: await (0, password_1.hashPassword)(input.password),
            role: 'student',
            studentId,
            profileImage: (0, inputSecurity_1.sanitizePlainText)(input.profileImage, 500),
            classId: input.classId,
            subjectId: input.subjectId,
            assignedTeacherId: input.teacherId,
            branchId: klass.branchId ?? subject.branchId ?? teacher.branchId ?? null,
            familyId: family._id,
            feeAmount: pricing.totalFee,
            paidAmount,
            remainingBalance: Math.max(0, pricing.totalFee - paidAmount),
            fatherName: `${input.firstName} ${input.lastName}`.trim(),
            gender: input.gender,
            mustChangePassword: false,
            status: 'active',
            active: true
        });
        const registrationDate = new Date();
        const enrollment = await Enrollment_1.Enrollment.create({
            studentId: student._id,
            classId: input.classId,
            subjectId: input.subjectId,
            teacherId: input.teacherId,
            branchId: klass.branchId ?? null,
            academicYear: `${registrationDate.getFullYear()}`,
            status: 'active',
            enrolledAt: registrationDate
        });
        if (paidAmount > 0) {
            const registrationPayment = await Payment_1.Payment.create({
                studentId: student._id,
                branchId: klass.branchId ?? null,
                enrollmentId: enrollment._id,
                amount: paidAmount,
                status: 'completed',
                currency: 'AFN',
                method: input.paymentMethod || 'mobile_money',
                referenceNumber: (0, inputSecurity_1.sanitizePlainText)(input.paymentReference, 120),
                notes: 'Public online registration payment',
                collectedBy: null,
                paymentDate: registrationDate
            });
            await teacherCompensationService_1.teacherCompensationService.recordPaymentCommission({
                payment: registrationPayment,
                student,
                teacher,
                createdBy: null
            });
            await User_1.User.findByIdAndUpdate(input.teacherId, {
                $inc: { totalStudents: 1 }
            });
        }
        await Notification_1.Notification.create({
            title: 'Student registration completed',
            description: `${user.name} registered for ${klass.className ?? klass.name}`,
            message: `${user.name} completed online registration.`,
            recipientRoles: ['super_admin', 'admin', 'branch_manager'],
            publishDate: new Date(),
            active: true
        });
        return {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            studentId,
            pricing
        };
    }
}
exports.PublicRegistrationService = PublicRegistrationService;

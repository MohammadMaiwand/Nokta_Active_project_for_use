import { config } from '../../config/env';
import { Attendance } from '../../models/Attendance';
import { AIClassExamInsight } from '../../models/AIClassExamInsight';
import { AIResultInsight } from '../../models/AIResultInsight';
import { Exam } from '../../models/Exam';
import { Result } from '../../models/Result';
import { NotificationDispatchService } from '../../services/notificationDispatchService';
import { logger } from '../../utils/logger';

type AnalyzePayload = {
  result: any;
  exam: any;
  student: any;
  previousResults: any[];
  attendanceRate?: number | null;
};

export type InsightAnalysis = {
  overallScore: number;
  grade: string;
  trendStatus: 'improving' | 'stable' | 'declining' | 'unknown';
  riskLevel: 'low' | 'medium' | 'high';
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  teacherNotesSuggestion: string;
  parentSummary: string;
  studentSummary: string;
  classComparison: string;
  generatedBy: 'rule_based' | 'ai_provider';
  confidenceScore: number;
};

const notificationDispatch = new NotificationDispatchService();

function calculateTrend(currentScore: number, previousScore: number | null): InsightAnalysis['trendStatus'] {
  if (previousScore === null || Number.isNaN(previousScore)) return 'unknown';
  const delta = currentScore - previousScore;
  if (delta > 10) return 'improving';
  if (delta < -10) return 'declining';
  return 'stable';
}

function classifyRisk(score: number, attendanceRate: number | null, trendStatus: InsightAnalysis['trendStatus']): InsightAnalysis['riskLevel'] {
  if (score < 60 && (attendanceRate === null || attendanceRate < 75 || trendStatus === 'declining')) return 'high';
  if (score < 60 || trendStatus === 'declining') return 'medium';
  return 'low';
}

async function maybeEnhanceWithProvider(analysis: InsightAnalysis, payload: AnalyzePayload): Promise<InsightAnalysis> {
  if (!config.aiProviderEnabled || !config.aiProviderApiKey) {
    return analysis;
  }

  const safePayload = {
    score: analysis.overallScore,
    trend: analysis.trendStatus,
    risk: analysis.riskLevel,
    subject: payload.exam?.subject?.title ?? 'subject'
  };

  if (config.aiAllowSensitiveExternal) {
    logger.info('AI provider enabled with sensitive external flag; using rule-based output only unless provider client is integrated.');
    return analysis;
  }

  logger.info('AI provider enabled; external call not configured, rule-based insight used.', safePayload);
  return analysis;
}

export function analyzeResultWithRules(payload: AnalyzePayload): InsightAnalysis {
  const score = Number(payload.result?.score ?? 0);
  const grade = String(payload.result?.grade ?? '');
  const previousScore = payload.previousResults.length ? Number(payload.previousResults[0]?.score ?? NaN) : null;
  const trendStatus = calculateTrend(score, previousScore);
  const attendanceRate = payload.attendanceRate ?? null;
  const riskLevel = classifyRisk(score, attendanceRate, trendStatus);
  const subjectName = payload.exam?.subject?.title ?? 'subject';

  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const recommendations: string[] = [];

  if (score >= 85) {
    strengths.push(`Strong performance in ${subjectName}`);
    recommendations.push('Continue advanced practice and mentoring peers.');
  } else if (score >= 60) {
    strengths.push(`Moderate understanding in ${subjectName}`);
    weaknesses.push('Inconsistent mastery across topics');
    recommendations.push('Increase weekly revision and targeted practice questions.');
  } else {
    weaknesses.push(`Weak performance in ${subjectName}`);
    recommendations.push('Schedule a focused intervention plan with teacher support.');
  }

  if (trendStatus === 'declining') {
    weaknesses.push('Performance trend is declining');
    recommendations.push('Review mistakes from previous exams and set a 2-week recovery plan.');
  }
  if (trendStatus === 'improving') {
    strengths.push('Performance trend is improving');
    recommendations.push('Maintain the current study routine and set next exam target.');
  }

  if (attendanceRate !== null) {
    if (attendanceRate < 75) {
      weaknesses.push('Low attendance may be affecting academic progress');
      recommendations.push('Improve attendance consistency to stabilize learning outcomes.');
    } else {
      strengths.push('Attendance is supportive of progress');
    }
  }

  const teacherNotesSuggestion = riskLevel === 'high'
    ? 'Prioritize direct intervention, assign remedial tasks, and coordinate with guardians.'
    : riskLevel === 'medium'
      ? 'Monitor weekly progress and provide structured feedback.'
      : 'Encourage continued growth with stretch goals.';

  const parentSummary = riskLevel === 'high'
    ? 'Your student needs extra support this period. Regular study time and teacher follow-up are recommended.'
    : 'Your student is progressing. Consistent study habits and attendance will help maintain growth.';

  const studentSummary = riskLevel === 'high'
    ? 'You can improve with daily short practice and support from your teacher. You are not behind permanently.'
    : 'Keep going. Your effort is moving in the right direction.';

  return {
    overallScore: score,
    grade,
    trendStatus,
    riskLevel,
    strengths: Array.from(new Set(strengths)).slice(0, 6),
    weaknesses: Array.from(new Set(weaknesses)).slice(0, 6),
    recommendations: Array.from(new Set(recommendations)).slice(0, 8),
    teacherNotesSuggestion,
    parentSummary,
    studentSummary,
    classComparison: '',
    generatedBy: 'rule_based',
    confidenceScore: 0.78
  };
}

export async function upsertAIResultInsight(params: { resultId: string; actorId?: string | null }) {
  const result = await Result.findById(params.resultId)
    .populate({
      path: 'exam',
      select: 'subject class teacherId branchId totalMarks passingMarks',
      populate: [
        { path: 'subject', select: 'title code' },
        { path: 'class', select: 'className name classCode' }
      ]
    })
    .populate('student', 'branchId')
    .lean<any>();
  if (!result) throw new Error('Result not found');

  const exam = result.exam;
  const student = result.student;
  const studentId = result.student?._id ?? result.student;
  const examId = result.exam?._id ?? result.exam;
  const classId = result.classId ?? exam?.class?._id ?? exam?.class ?? null;

  const previousResults = await Result.find({
    student: studentId,
    _id: { $ne: result._id },
    isDeleted: false
  })
    .sort({ createdAt: -1 })
    .limit(5)
    .lean<any[]>();

  const attendance = await Attendance.aggregate([
    { $match: { userId: studentId, isDeleted: { $ne: true } } },
    { $group: { _id: null, total: { $sum: 1 }, present: { $sum: { $cond: [{ $in: ['$status', ['present', 'late', 'excused']] }, 1, 0] } } } }
  ]);
  const attendanceRate = attendance.length && attendance[0].total > 0
    ? Math.round((attendance[0].present / attendance[0].total) * 100)
    : null;

  const analysis = await maybeEnhanceWithProvider(
    analyzeResultWithRules({
      result,
      exam,
      student,
      previousResults,
      attendanceRate
    }),
    {
      result,
      exam,
      student,
      previousResults,
      attendanceRate
    }
  );

  const classAvg = await Result.aggregate([
    { $match: { exam: examId, isDeleted: { $ne: true } } },
    { $group: { _id: null, avg: { $avg: '$score' } } }
  ]);
  const average = classAvg[0]?.avg ? Number(classAvg[0].avg) : 0;
  analysis.classComparison = average
    ? `Score ${analysis.overallScore} vs class average ${Math.round(average)}`
    : '';

  const insight = await AIResultInsight.findOneAndUpdate(
    { studentId, examId },
    {
      $set: {
        studentId,
        examId,
        classId,
        branchId: student?.branchId ?? exam?.branchId ?? null,
        subjectId: result.subjectId ?? exam?.subject?._id ?? exam?.subject ?? null,
        resultId: result._id,
        ...analysis
      }
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).lean<any>();

  if (analysis.riskLevel === 'high') {
    await notificationDispatch.send({
      title: 'Academic support recommended',
      message: 'High academic risk detected. Please review the latest AI insight.',
      recipientIds: [String(studentId)],
      recipientRoles: ['student']
    });
  }

  return insight;
}

export async function generateExamInsights(examId: string) {
  const exam = await Exam.findById(examId).lean<any>();
  if (!exam) throw new Error('Exam not found');

  const results = await Result.find({ exam: exam._id, isDeleted: false }).select('_id student score').lean<any[]>();
  for (const result of results) {
    await upsertAIResultInsight({ resultId: String(result._id) });
  }

  const insights = await AIResultInsight.find({ examId: exam._id, isDeleted: { $ne: true } }).lean<any[]>();
  const scores = insights.map((item) => Number(item.overallScore || 0));
  const averageScore = scores.length ? Number((scores.reduce((sum, value) => sum + value, 0) / scores.length).toFixed(2)) : 0;
  const passMark = Number(exam.passingMarks ?? 40);
  const passCount = scores.filter((score) => score >= passMark).length;
  const failCount = scores.length - passCount;
  const passRate = scores.length ? Number(((passCount / scores.length) * 100).toFixed(2)) : 0;
  const failRate = scores.length ? Number(((failCount / scores.length) * 100).toFixed(2)) : 0;
  const atRiskStudentCount = insights.filter((item) => item.riskLevel === 'high').length;

  const recommendations = [
    failRate > 40 ? 'Plan a focused revision cycle for weak topics.' : 'Maintain the current teaching pace with periodic checks.',
    atRiskStudentCount > 0 ? 'Schedule targeted intervention sessions for high-risk students.' : 'Continue regular formative assessments.'
  ];

  const unusualScoreDistribution = scores.length >= 5 && Math.max(...scores) - Math.min(...scores) > 60
    ? 'High variance in score distribution detected.'
    : '';

  const classInsight = await AIClassExamInsight.findOneAndUpdate(
    { examId: exam._id, classId: exam.class },
    {
      $set: {
        examId: exam._id,
        classId: exam.class,
        branchId: exam.branchId ?? null,
        averageScore,
        passRate,
        failRate,
        topStrengths: ['Exam participation completed'],
        commonWeaknesses: failRate > 30 ? ['Weak performance cluster detected'] : [],
        atRiskStudentCount,
        recommendations,
        unusualScoreDistribution,
        generatedBy: 'rule_based'
      }
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  ).lean<any>();

  return classInsight;
}

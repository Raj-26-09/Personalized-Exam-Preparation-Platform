import React, { useState, useEffect } from 'react';
import { analyticsService } from '../services/api';
import { mockAnalyticsData } from '../data/mockAnalytics';
import { 
  ChartNoAxesCombined, 
  Award, 
  AlertTriangle, 
  Zap, 
  Sparkles, 
  Target, 
  TrendingUp, 
  PieChart as PieIcon,
  Loader2
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { DonutChart, LineChart } from '../components/ui/Charts';

export default function Analytics() {
  const [data, setData] = useState({
    studyConsistencyScore: mockAnalyticsData.studyConsistencyScore,
    averageAccuracy: mockAnalyticsData.averageAccuracy,
    totalPracticeAttempted: mockAnalyticsData.totalPracticeAttempted,
    correctAttempts: 145,
    difficultyDistribution: mockAnalyticsData.difficultyDistribution,
    monthlyTrend: mockAnalyticsData.monthlyTrend,
    aiInsights: mockAnalyticsData.aiInsights
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAnalytics() {
      setLoading(true);
      try {
        const res = await analyticsService.getOverview();
        if (res) {
          setData({
            studyConsistencyScore: res.study_consistency_score || 92,
            averageAccuracy: res.average_accuracy || 78,
            totalPracticeAttempted: res.total_practice_attempted || 186,
            correctAttempts: res.correct_attempts || 145,
            difficultyDistribution: res.difficulty_distribution || mockAnalyticsData.difficultyDistribution,
            monthlyTrend: res.monthly_trend || mockAnalyticsData.monthlyTrend,
            aiInsights: res.ai_insights || mockAnalyticsData.aiInsights
          });
        }
      } catch (err) {
        console.warn("Using fallback analytics data:", err.message);
      } finally {
        setLoading(false);
      }
    }
    loadAnalytics();
  }, []);

  return (
    <div className="space-y-8 pb-8">
      {/* Header */}
      <div>
        <Badge variant="blue" icon={ChartNoAxesCombined}>PERFORMANCE ANALYTICS</Badge>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
          Preparation Insights & Accuracy
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Data-driven metrics on your study throughput, topic difficulty performance, and score forecast.
        </p>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-blue-600">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : (
        <>
          {/* Top Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card className="p-6 space-y-2 border-l-4 border-l-blue-600">
              <span className="text-xs font-semibold text-slate-500">Study Consistency Score</span>
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white">{data.studyConsistencyScore} / 100</p>
              <span className="text-[10px] text-emerald-600 font-bold">Top 5% Aspirant Pace</span>
            </Card>

            <Card className="p-6 space-y-2 border-l-4 border-l-emerald-600">
              <span className="text-xs font-semibold text-slate-500">Average Practice Accuracy</span>
              <p className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">{data.averageAccuracy}%</p>
              <span className="text-[10px] text-slate-400">{data.correctAttempts} / {data.totalPracticeAttempted} Questions Correct</span>
            </Card>

            <Card className="p-6 space-y-2 border-l-4 border-l-amber-600">
              <span className="text-xs font-semibold text-slate-500">Total Practice Solved</span>
              <p className="text-3xl font-extrabold text-slate-900 dark:text-white">{data.totalPracticeAttempted}</p>
              <span className="text-[10px] text-amber-600 font-bold">GATE CSE Previous Years</span>
            </Card>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <Card className="lg:col-span-5 p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Question Difficulty Breakdown</h3>
                <PieIcon className="w-4 h-4 text-slate-400" />
              </div>
              <div className="h-64 flex items-center justify-center">
                <DonutChart data={data.difficultyDistribution} />
              </div>
            </Card>

            <Card className="lg:col-span-7 p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">Weekly Completion Trend</h3>
                <TrendingUp className="w-4 h-4 text-slate-400" />
              </div>
              <div className="h-64 flex items-center justify-center">
                <LineChart data={data.monthlyTrend} />
              </div>
            </Card>
          </div>

          {/* AI Insights Section */}
          <Card className="p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-blue-500" /> AI Performance Insights
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {data.aiInsights.map((insight, idx) => (
                <div key={insight.id || idx} className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-2 text-xs">
                  <Badge variant={insight.type === 'STRENGTH' ? 'green' : insight.type === 'FOCUS' ? 'amber' : 'blue'}>
                    {insight.type}
                  </Badge>
                  <h4 className="font-bold text-slate-900 dark:text-white">{insight.title}</h4>
                  <p className="text-slate-500 dark:text-slate-400 leading-relaxed">{insight.description}</p>
                </div>
              ))}
            </div>
          </Card>
        </>
      )}
    </div>
  );
}

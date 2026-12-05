import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { adminService } from '../../services/api';
import { 
  ArrowLeft, 
  Users, 
  Mail, 
  GraduationCap, 
  Calendar, 
  Clock, 
  CheckCircle2, 
  Sparkles, 
  BookOpen, 
  Pencil, 
  ShieldCheck, 
  Activity,
  Layers,
  Award
} from 'lucide-react';

export default function AdminStudentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    async function loadStudent() {
      setLoading(true);
      setError(null);
      try {
        const res = await adminService.getStudent(id);
        setData(res);
      } catch (err) {
        console.error("Failed to load student profile:", err);
        setError(err.message || 'Unable to load student profile details.');
      } finally {
        setLoading(false);
      }
    }
    loadStudent();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-3">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#3892ad]"></div>
        <p className="text-xs text-[#869ab8]">Loading student telemetry and learning history...</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="p-8 rounded-3xl bg-[#0e1921] border border-[#1d3a47] text-center max-w-md mx-auto my-12 space-y-4">
        <p className="text-sm text-rose-400 font-semibold">{error || "Student not found."}</p>
        <button
          onClick={() => navigate('/admin/students')}
          className="px-4 py-2 bg-[#245F73] text-[#F2F0EF] text-xs font-bold rounded-xl"
        >
          Return to Students
        </button>
      </div>
    );
  }

  const { profile, learning, practice } = data;

  const formatDate = (isoString) => {
    if (!isoString) return 'Not available';
    return new Date(isoString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const categoryColor = 
    profile.category === 'Beginner' ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' :
    profile.category === 'Intermediate' ? 'bg-blue-500/15 text-blue-400 border-blue-500/30' :
    profile.category === 'Advanced' ? 'bg-amber-500/15 text-amber-400 border-amber-500/30' :
    'bg-slate-500/15 text-slate-400 border-slate-500/30';

  return (
    <div className="space-y-6 animate-fade-in">
      {/* 1. Back Button & Title */}
      <div className="flex items-center justify-between pb-2 border-b border-[#1d3a47]/60">
        <Link
          to="/admin/students"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#BBBDBC] hover:text-[#F2F0EF] bg-[#0e1921] px-3.5 py-1.5 rounded-xl border border-[#1d3a47] hover:bg-[#142936] transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Students List</span>
        </Link>
        <span className="text-[11px] text-[#869ab8] font-mono">
          ID: {profile.id}
        </span>
      </div>

      {/* 2. Top Profile Hero Card */}
      <div className="p-6 rounded-3xl bg-[#0e1921] border border-[#1d3a47] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#245F73] to-[#143947] text-[#F2F0EF] font-extrabold flex items-center justify-center text-xl border border-[#3892ad]/50 shadow-lg shrink-0">
            {profile.full_name.charAt(0).toUpperCase()}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-[#F2F0EF]">{profile.full_name}</h2>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${categoryColor}`}>
                {profile.category}
              </span>
            </div>
            <p className="text-xs text-[#869ab8] flex items-center gap-2">
              <Mail className="w-3.5 h-3.5 text-[#64c4e3]" />
              <span>{profile.email}</span>
            </p>
            <p className="text-xs text-[#BBBDBC] flex items-center gap-2">
              <GraduationCap className="w-3.5 h-3.5 text-amber-400" />
              <span>{profile.college_name || 'Individual Student'} • {profile.degree || 'B.Tech CSE'} ({profile.graduation_year || 2026})</span>
            </p>
          </div>
        </div>

        {/* Quick Highlights */}
        <div className="flex flex-wrap md:flex-col gap-2 shrink-0 text-xs text-[#869ab8] bg-[#080d12]/70 p-4 rounded-2xl border border-[#1d3a47]">
          <div className="flex justify-between gap-4">
            <span>Target Exam:</span>
            <strong className="text-[#F2F0EF]">{profile.selected_exam || 'GATE CSE 2026'}</strong>
          </div>
          <div className="flex justify-between gap-4">
            <span>Registered:</span>
            <strong className="text-[#F2F0EF]">{formatDate(profile.created_at)}</strong>
          </div>
          <div className="flex justify-between gap-4">
            <span>Last Active:</span>
            <strong className="text-[#64c4e3]">{formatDate(profile.last_active)}</strong>
          </div>
        </div>
      </div>

      {/* 3. Navigation Tabs */}
      <div className="flex gap-2 border-b border-[#1d3a47]">
        {[
          { id: 'overview', label: 'Learning History & Diagnostics', icon: Sparkles },
          { id: 'study_plan', label: `Study Plan (${learning.study_sessions_count})`, icon: BookOpen },
          { id: 'practice', label: `Practice Activity (${practice.total_attempts})`, icon: Pencil },
        ].map(tab => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 text-xs font-bold border-b-2 transition-all cursor-pointer ${
                activeTab === tab.id
                  ? 'border-[#3892ad] text-[#F2F0EF]'
                  : 'border-transparent text-[#869ab8] hover:text-[#BBBDBC]'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 4. Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-[#F2F0EF]">Diagnostic & Familiarity Sessions</h3>
          {learning.assessments && learning.assessments.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {learning.assessments.map(a => (
                <div key={a.id} className="p-4 rounded-2xl bg-[#0e1921] border border-[#1d3a47] space-y-2">
                  <div className="flex justify-between items-start">
                    <span className="font-bold text-xs text-[#F2F0EF]">{a.topic_name}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#14232e] text-[#64c4e3] border border-[#1d3a47]">
                      {a.predicted_level}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-[11px] text-[#869ab8] pt-2 border-t border-[#1d3a47]/70">
                    <span className="capitalize">Status: <strong className="text-[#F2F0EF]">{a.status}</strong></span>
                    <span>Completed: {formatDate(a.completed_at || a.created_at)}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-[#869ab8] bg-[#0e1921] rounded-2xl border border-[#1d3a47]">
              No diagnostic familiarity sessions completed yet.
            </div>
          )}
        </div>
      )}

      {activeTab === 'study_plan' && (
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-[#F2F0EF]">Personalized Study Plan Sessions</h3>
          {learning.study_sessions && learning.study_sessions.length > 0 ? (
            <div className="rounded-2xl bg-[#0e1921] border border-[#1d3a47] overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#1d3a47] bg-[#080d12]/50 text-[#869ab8] uppercase text-[10px] font-bold">
                    <th className="py-3 px-4">Subject</th>
                    <th className="py-3 px-4">Topic</th>
                    <th className="py-3 px-4">Estimated Time</th>
                    <th className="py-3 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1d3a47]/60">
                  {learning.study_sessions.map(s => (
                    <tr key={s.id} className="hover:bg-[#142936]/40">
                      <td className="py-2.5 px-4 font-semibold text-[#64c4e3]">{s.subject_name}</td>
                      <td className="py-2.5 px-4 text-[#F2F0EF]">{s.topic_name}</td>
                      <td className="py-2.5 px-4 text-[#869ab8]">{s.estimated_hours} hrs</td>
                      <td className="py-2.5 px-4 text-right font-medium">
                        <span className="text-[10px] bg-[#14232e] text-[#BBBDBC] px-2 py-0.5 rounded-full border border-[#1d3a47]">
                          {s.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-[#869ab8] bg-[#0e1921] rounded-2xl border border-[#1d3a47]">
              No study plan generated yet for this student.
            </div>
          )}
        </div>
      )}

      {activeTab === 'practice' && (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="p-4 rounded-2xl bg-[#0e1921] border border-[#1d3a47] text-center">
              <span className="text-[10px] text-[#869ab8] uppercase font-bold block">Attempts</span>
              <span className="text-xl font-bold text-[#F2F0EF]">{practice.total_attempts}</span>
            </div>
            <div className="p-4 rounded-2xl bg-[#0e1921] border border-[#1d3a47] text-center">
              <span className="text-[10px] text-[#869ab8] uppercase font-bold block">Correct</span>
              <span className="text-xl font-bold text-emerald-400">{practice.correct_attempts}</span>
            </div>
            <div className="p-4 rounded-2xl bg-[#0e1921] border border-[#1d3a47] text-center">
              <span className="text-[10px] text-[#869ab8] uppercase font-bold block">Accuracy</span>
              <span className="text-xl font-bold text-[#64c4e3]">{practice.accuracy}%</span>
            </div>
          </div>

          <h3 className="text-sm font-bold text-[#F2F0EF] pt-2">Recent Practice Questions</h3>
          {practice.recent_attempts && practice.recent_attempts.length > 0 ? (
            <div className="space-y-2">
              {practice.recent_attempts.map(at => (
                <div key={at.id} className="p-3 rounded-2xl bg-[#0e1921] border border-[#1d3a47] flex items-center justify-between text-xs">
                  <div className="min-w-0 pr-3">
                    <p className="font-medium text-[#F2F0EF] truncate">{at.question_summary}</p>
                    <span className="text-[10px] text-[#869ab8]">Difficulty: {at.difficulty}</span>
                  </div>
                  <div className="shrink-0 text-right">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                      at.is_correct 
                        ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30' 
                        : 'bg-rose-500/15 text-rose-400 border-rose-500/30'
                    }`}>
                      {at.is_correct ? 'Correct' : 'Incorrect'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-[#869ab8] bg-[#0e1921] rounded-2xl border border-[#1d3a47]">
              No practice questions attempted yet.
            </div>
          )}
        </div>
      )}
    </div>
  );
}

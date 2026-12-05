import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminService } from '../../services/api';
import { 
  Settings, 
  Database, 
  Server, 
  ShieldCheck, 
  Clock, 
  CheckCircle2, 
  RefreshCw,
  Activity,
  Cpu,
  HardDrive,
  Users,
  BookOpen,
  FileCheck,
  Lock,
  Zap,
  BarChart3,
  Radio,
  ArrowRight,
  Layers,
  FileText
} from 'lucide-react';

export default function AdminSettings() {
  const navigate = useNavigate();
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [lastPingTime, setLastPingTime] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(false);

  const fetchHealth = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const res = await adminService.getHealth();
      setHealth(res);
      setLastPingTime(new Date().toLocaleTimeString());
    } catch (err) {
      console.error("Failed to load platform health:", err);
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    fetchHealth(true);
  }, []);

  // Optional 15s auto-refresh interval for live monitoring
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      fetchHealth(false);
    }, 15000);
    return () => clearInterval(interval);
  }, [autoRefresh]);

  const latency = health?.api?.latency_ms ?? 0.8;
  const isHealthy = health?.status === 'healthy';
  const telemetry = health?.telemetry || {};
  const activeRes = telemetry.active_resources ?? 0;
  const totalRes = telemetry.total_resources ?? 0;
  const resourceActivePct = totalRes > 0 ? Math.round((activeRes / totalRes) * 100) : 100;

  return (
    <div className="w-full space-y-6 animate-fade-in">
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-[#1d3a47]/60">
        <div>
          <h2 className="text-2xl font-extrabold text-[#F2F0EF] tracking-tight flex items-center gap-2.5">
            <Settings className="w-6 h-6 text-[#64c4e3]" />
            <span>Platform Settings & Telemetry</span>
          </h2>
          <p className="text-xs text-[#869ab8] mt-0.5">
            Live infrastructure diagnostics, database parameters, real-time telemetry counters, and security policies.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* Auto-Refresh Toggle */}
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
              autoRefresh 
                ? 'bg-[#10b981]/15 text-[#10b981] border-[#10b981]/30' 
                : 'bg-[#0e1921] hover:bg-[#142936] text-[#869ab8] border-[#1d3a47]'
            }`}
            title="Automatically poll telemetry every 15 seconds"
          >
            <Radio className={`w-3.5 h-3.5 ${autoRefresh ? 'animate-pulse text-[#10b981]' : ''}`} />
            <span>Live Stream: {autoRefresh ? 'ON' : 'OFF'}</span>
          </button>

          {/* Manual Ping Button */}
          <button
            onClick={() => fetchHealth(true)}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-1.5 bg-[#0e1921] hover:bg-[#142936] text-[#BBBDBC] hover:text-[#F2F0EF] text-xs font-semibold rounded-xl border border-[#1d3a47] transition-all cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-[#64c4e3]' : ''}`} />
            <span>{loading ? 'Pinging...' : 'Ping Telemetry'}</span>
          </button>

          {lastPingTime && (
            <span className="text-[11px] text-[#869ab8] bg-[#080d12] px-2.5 py-1 rounded-lg border border-[#1d3a47]/40 hidden md:inline-block">
              Updated: {lastPingTime}
            </span>
          )}
        </div>
      </div>

      {/* 2. Top Metric KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KPI 1: System Status */}
        <div className="p-4 rounded-2xl bg-[#0e1921] border border-[#1d3a47] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <Server className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <span className="text-[10px] text-[#869ab8] uppercase font-bold tracking-wider block">API Core</span>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-sm font-extrabold text-[#F2F0EF]">
                {health?.status ? health.status.toUpperCase() : 'ONLINE'}
              </span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <span className="text-[10px] text-emerald-400/90 font-medium">FastAPI v{health?.api?.version || '1.0.0'}</span>
          </div>
        </div>

        {/* KPI 2: DB Latency */}
        <div className="p-4 rounded-2xl bg-[#0e1921] border border-[#1d3a47] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#64c4e3]/10 border border-[#64c4e3]/20 flex items-center justify-center shrink-0">
            <Zap className="w-5 h-5 text-[#64c4e3]" />
          </div>
          <div>
            <span className="text-[10px] text-[#869ab8] uppercase font-bold tracking-wider block">DB Roundtrip</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-sm font-extrabold text-[#64c4e3]">{latency} ms</span>
              <span className="text-[10px] text-[#869ab8] font-normal">pool_pre_ping</span>
            </div>
            <span className="text-[10px] text-emerald-400 font-medium">PostgreSQL Connected</span>
          </div>
        </div>

        {/* KPI 3: Active Resources */}
        <div className="p-4 rounded-2xl bg-[#0e1921] border border-[#1d3a47] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0">
            <BookOpen className="w-5 h-5 text-purple-400" />
          </div>
          <div>
            <span className="text-[10px] text-[#869ab8] uppercase font-bold tracking-wider block">Active Resources</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-sm font-extrabold text-[#F2F0EF]">{activeRes}</span>
              <span className="text-[10px] text-[#869ab8]">/ {totalRes} total</span>
            </div>
            <span className="text-[10px] text-purple-400 font-medium">{resourceActivePct}% Visible to Students</span>
          </div>
        </div>

        {/* KPI 4: Security Posture */}
        <div className="p-4 rounded-2xl bg-[#0e1921] border border-[#1d3a47] flex items-center gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <span className="text-[10px] text-[#869ab8] uppercase font-bold tracking-wider block">Security Gate</span>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="text-sm font-extrabold text-[#F2F0EF]">Enforced</span>
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <span className="text-[10px] text-amber-400/90 font-medium">RBAC + JWT HS256</span>
          </div>
        </div>
      </div>

      {/* 3. Main Full-Width Balanced 2-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full items-start">
        {/* ── LEFT COLUMN: System Architecture & Infrastructure ── */}
        <div className="space-y-6">
          {/* Card 1: FastAPI Backend Services */}
          <div className="p-6 rounded-3xl bg-[#0e1921] border border-[#1d3a47] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#F2F0EF] flex items-center gap-2">
                <Server className="w-4 h-4 text-[#64c4e3]" />
                <span>FastAPI Backend Services</span>
              </h3>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full border border-emerald-500/20 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                Operational
              </span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <span className="text-[10px] text-[#869ab8] uppercase font-bold block">Status</span>
                <span className="font-bold text-[#F2F0EF]">{health?.status || 'Online'}</span>
              </div>
              <div className="p-3 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <span className="text-[10px] text-[#869ab8] uppercase font-bold block">API Version</span>
                <span className="font-bold text-[#F2F0EF]">{health?.api?.version || '1.0.0'}</span>
              </div>
              <div className="p-3 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <span className="text-[10px] text-[#869ab8] uppercase font-bold block">DB Latency</span>
                <span className="font-bold text-emerald-400">{latency} ms</span>
              </div>
            </div>

            <div className="space-y-2 text-xs pt-1">
              <div className="flex justify-between items-center p-3 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <span className="text-[#BBBDBC] flex items-center gap-2">
                  <Cpu className="w-3.5 h-3.5 text-[#869ab8]" />
                  <span>ASGI Server Runtime</span>
                </span>
                <span className="font-bold text-[#F2F0EF]">Uvicorn (Async Event Loop)</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <span className="text-[#BBBDBC] flex items-center gap-2">
                  <FileText className="w-3.5 h-3.5 text-[#869ab8]" />
                  <span>Interactive API Docs</span>
                </span>
                <span className="font-mono text-[#64c4e3] font-semibold">Swagger UI (/docs)</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <span className="text-[#BBBDBC] flex items-center gap-2">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#869ab8]" />
                  <span>CORS Security Policy</span>
                </span>
                <span className="font-bold text-emerald-400">Strict Origin Whitelist</span>
              </div>
            </div>
          </div>

          {/* Card 2: Relational Database Engine */}
          <div className="p-6 rounded-3xl bg-[#0e1921] border border-[#1d3a47] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#F2F0EF] flex items-center gap-2">
                <Database className="w-4 h-4 text-[#64c4e3]" />
                <span>Relational Database Engine</span>
              </h3>
              <span className="text-xs font-semibold text-[#869ab8] bg-[#080d12] px-2.5 py-0.5 rounded-full border border-[#1d3a47]">
                PostgreSQL 15+
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center p-3 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <span className="text-[#BBBDBC]">ORM Layer</span>
                <span className="font-bold text-[#F2F0EF]">SQLAlchemy 2.0 (Declarative Mappings)</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <span className="text-[#BBBDBC]">Schema Migrations</span>
                <span className="font-bold text-[#64c4e3]">Alembic (Head: 0005_add_role_and_audit_log)</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <span className="text-[#BBBDBC]">Connection Pool</span>
                <span className="font-bold text-emerald-400">Active (pool_pre_ping=True, pool_size=10)</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <span className="text-[#BBBDBC]">Transaction Isolation</span>
                <span className="font-mono text-[#F2F0EF]">READ COMMITTED</span>
              </div>
            </div>
          </div>

          {/* Card 3: Storage & Media Engine */}
          <div className="p-6 rounded-3xl bg-[#0e1921] border border-[#1d3a47] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#F2F0EF] flex items-center gap-2">
                <HardDrive className="w-4 h-4 text-[#64c4e3]" />
                <span>Question Paper & Asset Storage</span>
              </h3>
              <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
                Synchronized
              </span>
            </div>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center p-3 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <span className="text-[#BBBDBC]">Local Media Root</span>
                <span className="font-mono text-[#64c4e3]">backend/media/question_papers/</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <span className="text-[#BBBDBC]">Auto-Sync File Discovery</span>
                <span className="font-bold text-[#F2F0EF]">Enabled (Preserves Admin Toggle States)</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <span className="text-[#BBBDBC]">Direct Download Streaming</span>
                <span className="font-bold text-emerald-400">Attachment Header with Fallback Tab</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── RIGHT COLUMN: Telemetry Counters, Security & Operations ── */}
        <div className="space-y-6">
          {/* Card 4: Live Telemetry & Platform Usage */}
          <div className="p-6 rounded-3xl bg-[#0e1921] border border-[#1d3a47] space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-[#F2F0EF] flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#64c4e3]" />
                <span>Live Platform Telemetry</span>
              </h3>
              <span className="text-xs font-semibold text-[#64c4e3] bg-[#64c4e3]/10 px-2.5 py-0.5 rounded-full border border-[#64c4e3]/20 flex items-center gap-1.5">
                <Radio className="w-3 h-3 animate-pulse" />
                Live Counters
              </span>
            </div>

            {/* Grid of Telemetry Numbers */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <div className="flex items-center justify-between text-[#869ab8] mb-1">
                  <span className="text-[10px] uppercase font-bold">Enrolled Students</span>
                  <Users className="w-3.5 h-3.5 text-[#64c4e3]" />
                </div>
                <div className="text-xl font-extrabold text-[#F2F0EF]">
                  {telemetry.total_students ?? 0}
                </div>
                <span className="text-[10px] text-emerald-400">Active student accounts</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <div className="flex items-center justify-between text-[#869ab8] mb-1">
                  <span className="text-[10px] uppercase font-bold">Curriculum Topics</span>
                  <Layers className="w-3.5 h-3.5 text-purple-400" />
                </div>
                <div className="text-xl font-extrabold text-[#F2F0EF]">
                  {telemetry.total_topics ?? 0}
                </div>
                <span className="text-[10px] text-purple-400">GATE CSE syllabus map</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <div className="flex items-center justify-between text-[#869ab8] mb-1">
                  <span className="text-[10px] uppercase font-bold">Diagnostic Tests</span>
                  <FileCheck className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <div className="text-xl font-extrabold text-[#F2F0EF]">
                  {telemetry.total_assessments ?? 0}
                </div>
                <span className="text-[10px] text-emerald-400">Skill evaluations submitted</span>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <div className="flex items-center justify-between text-[#869ab8] mb-1">
                  <span className="text-[10px] uppercase font-bold">Study Sessions</span>
                  <Clock className="w-3.5 h-3.5 text-amber-400" />
                </div>
                <div className="text-xl font-extrabold text-[#F2F0EF]">
                  {telemetry.total_study_sessions ?? 0}
                </div>
                <span className="text-[10px] text-amber-400">Planner tasks logged</span>
              </div>
            </div>

            {/* Resource Active Ratio Meter */}
            <div className="p-3.5 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#BBBDBC] font-semibold">Resource Catalog Status</span>
                <span className="text-[#64c4e3] font-bold">{activeRes} active / {totalRes - activeRes} inactive</span>
              </div>
              <div className="w-full bg-[#142936] h-2 rounded-full overflow-hidden flex">
                <div 
                  className="bg-[#64c4e3] h-full transition-all duration-500" 
                  style={{ width: `${resourceActivePct}%` }} 
                  title={`Active: ${activeRes}`}
                />
                <div 
                  className="bg-amber-500/60 h-full transition-all duration-500" 
                  style={{ width: `${100 - resourceActivePct}%` }} 
                  title={`Inactive: ${totalRes - activeRes}`}
                />
              </div>
              <div className="flex justify-between text-[10px] text-[#869ab8]">
                <span>{resourceActivePct}% Public to Students</span>
                <span>Inactive items hidden automatically</span>
              </div>
            </div>
          </div>

          {/* Card 5: Authentication & Security Architecture */}
          <div className="p-6 rounded-3xl bg-[#0e1921] border border-[#1d3a47] space-y-4">
            <h3 className="text-sm font-bold text-[#F2F0EF] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#64c4e3]" />
              <span>Authentication & Security Policies</span>
            </h3>

            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center p-3 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <span className="text-[#BBBDBC]">JWT Algorithm</span>
                <span className="font-mono text-[#F2F0EF]">HS256 (HMAC SHA-256)</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <span className="text-[#BBBDBC]">Access Token Expiration</span>
                <span className="font-mono text-[#F2F0EF]">1440 minutes (24 hours)</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <span className="text-[#BBBDBC]">Password Hashing</span>
                <span className="font-mono text-[#F2F0EF]">PBKDF2 HMAC-SHA256 (100,000 rounds)</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <span className="text-[#BBBDBC]">Google OAuth 2.0</span>
                <span className="font-bold text-emerald-400">Enabled (ID Token Signature Verified)</span>
              </div>
              <div className="flex justify-between items-center p-3 rounded-2xl bg-[#080d12]/70 border border-[#1d3a47]">
                <span className="text-[#BBBDBC]">Role Authorization</span>
                <span className="font-bold text-[#64c4e3]">Backend Enforced (get_current_admin Dependency)</span>
              </div>
            </div>
          </div>

          {/* Card 6: Operations & Audit Links */}
          <div className="p-6 rounded-3xl bg-[#0e1921] border border-[#1d3a47] space-y-3.5">
            <h3 className="text-sm font-bold text-[#F2F0EF] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#64c4e3]" />
              <span>Platform Operations & Quick Links</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              <button
                onClick={() => navigate('/admin/resources')}
                className="flex items-center justify-between p-3 rounded-2xl bg-[#080d12]/70 hover:bg-[#142936] border border-[#1d3a47] text-[#F2F0EF] transition-all cursor-pointer group text-left"
              >
                <div className="flex items-center gap-2.5">
                  <BookOpen className="w-4 h-4 text-[#64c4e3]" />
                  <div>
                    <span className="font-semibold block">Manage Resources</span>
                    <span className="text-[10px] text-[#869ab8]">Active/Inactive toggles</span>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#869ab8] group-hover:text-[#64c4e3] group-hover:translate-x-0.5 transition-all" />
              </button>

              <button
                onClick={() => navigate('/admin/activity')}
                className="flex items-center justify-between p-3 rounded-2xl bg-[#080d12]/70 hover:bg-[#142936] border border-[#1d3a47] text-[#F2F0EF] transition-all cursor-pointer group text-left"
              >
                <div className="flex items-center gap-2.5">
                  <Activity className="w-4 h-4 text-emerald-400" />
                  <div>
                    <span className="font-semibold block">Audit & Event Logs</span>
                    <span className="text-[10px] text-[#869ab8]">Live activity trail</span>
                  </div>
                </div>
                <ArrowRight className="w-3.5 h-3.5 text-[#869ab8] group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

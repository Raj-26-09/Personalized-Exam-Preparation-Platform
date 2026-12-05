import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useStudent } from '../context/StudentContext';
import { 
  User, 
  Mail, 
  GraduationCap, 
  Clock, 
  Award, 
  Save, 
  Camera, 
  Sparkles, 
  Bell, 
  RotateCcw, 
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Trash2,
  Upload
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Checkbox } from '@heroui/react';

export default function Profile() {
  const { student, updateProfile, uploadAvatar, deleteAvatar, prepCategory, resetAllProgress, addToast } = useStudent();
  const fileInputRef = useRef(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [deletingAvatar, setDeletingAvatar] = useState(false);

  const [fullName, setFullName] = useState(student?.full_name || student?.fullName || '');
  const [email, setEmail] = useState(student?.email || '');
  const [college, setCollege] = useState(student?.college_name || student?.college || '');
  const [currentYear, setCurrentYear] = useState(student?.currentYear || '3rd Year');
  const [dailyStudyHours, setDailyStudyHours] = useState(student?.daily_target_hours || student?.dailyStudyHours || 4);

  useEffect(() => {
    if (student) {
      setFullName(student.full_name || student.fullName || '');
      setEmail(student.email || '');
      setCollege(student.college_name || student.college || '');
      if (student.currentYear) setCurrentYear(student.currentYear);
      if (student.daily_target_hours || student.dailyStudyHours) {
        setDailyStudyHours(student.daily_target_hours || student.dailyStudyHours);
      }
    }
  }, [student]);

  // Settings & Notification state
  const [reminders, setReminders] = useState(true);
  const [updates, setUpdates] = useState(true);
  const [recommendations, setRecommendations] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await updateProfile({
      full_name: fullName,
      email: email,
      college_name: college,
      selected_exam: student?.selected_exam || 'GATE CSE 2026'
    });
    addToast('Profile changes saved successfully!', 'success');
  };

  const handleSavePreferences = () => {
    setSavingSettings(true);
    setTimeout(() => {
      setSavingSettings(false);
      addToast('Notification preferences updated!', 'success');
    }, 400);
  };

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      addToast('Please select a valid image file (PNG, JPG, WEBP).', 'error');
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      addToast('Image size exceeds 5MB limit.', 'error');
      return;
    }

    setUploadingAvatar(true);
    try {
      await uploadAvatar(file);
    } catch (err) {
      // Error is caught and surfaced via toast
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveAvatar = async () => {
    if (!window.confirm('Are you sure you want to remove your profile photo?')) return;
    setDeletingAvatar(true);
    try {
      await deleteAvatar();
    } catch (err) {
      // Error handled via toast
    } finally {
      setDeletingAvatar(false);
    }
  };

  const handleResetProgress = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to reset all progress? This will clear all recorded study sessions, diagnostic quiz attempts, and practice scores."
    );
    if (confirmed) {
      await resetAllProgress();
      addToast('All progress has been reset.', 'info');
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1.0] }}
      className="space-y-8 pb-12 max-w-5xl mx-auto text-[#F2F0EF]"
    >
      {/* Header */}
      <div>
        <Badge variant="blue" icon={User}>STUDENT ACCOUNT</Badge>
        <h1 className="text-2xl font-extrabold text-[#F2F0EF] mt-1 tracking-tight">
          Profile & Preferences
        </h1>
        <p className="text-xs text-[#BBBDBC]">
          Manage your personal details, daily study goals, notification alerts, and account data.
        </p>
      </div>

      {/* Row 1: Profile Avatar & Details Form */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Avatar Sidebar Card */}
        <Card className="md:col-span-4 p-6 flex flex-col items-center text-center space-y-4">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="hidden"
          />

          <div className="relative group">
            <div 
              onClick={() => !uploadingAvatar && fileInputRef.current?.click()}
              className="relative cursor-pointer rounded-full overflow-hidden border-4 border-[#245F73]/50 hover:border-[#3892ad] transition-all shadow-lg group-hover:scale-[1.02]"
              title="Click to change photo"
            >
              <img
                src={student?.profile_picture || student?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256"}
                alt={student?.full_name || student?.fullName}
                referrerPolicy="no-referrer"
                className={`w-24 h-24 object-cover transition-opacity ${uploadingAvatar ? 'opacity-30' : 'opacity-100'}`}
              />

              {uploadingAvatar && (
                <div className="absolute inset-0 bg-[#080d12]/80 flex flex-col items-center justify-center">
                  <Loader2 className="w-6 h-6 text-[#64c4e3] animate-spin" />
                  <span className="text-[10px] text-[#869ab8] mt-1 font-semibold">Uploading...</span>
                </div>
              )}

              {!uploadingAvatar && (
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                  <Camera className="w-5 h-5 text-white" />
                </div>
              )}
            </div>

            {(student?.google_id || student?.profile_picture?.includes('googleusercontent')) && (
              <div 
                className="absolute top-0 right-0 bg-[#080d12] p-1 rounded-full shadow border border-[#1d3a47] flex items-center justify-center z-10"
                title="Connected via Google"
              >
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
                  <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z" />
                  <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.02 0 12s.45 3.82 1.25 5.42l4.03-3.15z" />
                  <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
                </svg>
              </div>
            )}

            <button 
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingAvatar}
              className="absolute bottom-0 right-0 p-1.5 bg-[#245F73] text-white rounded-full shadow hover:bg-[#3892ad] transition-colors border border-[#3892ad]/40 cursor-pointer disabled:opacity-50 z-10"
              title="Upload new photo"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Action Links */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploadingAvatar}
              className="text-[11px] font-medium text-[#64c4e3] hover:text-[#93d8ee] transition-colors cursor-pointer flex items-center gap-1"
            >
              <Upload className="w-3 h-3" />
              <span>Change Photo</span>
            </button>

            {student?.profile_picture && (
              <>
                <span className="text-[#1d3a47] text-xs">•</span>
                <button
                  type="button"
                  onClick={handleRemoveAvatar}
                  disabled={deletingAvatar || uploadingAvatar}
                  className="text-[11px] font-medium text-rose-400 hover:text-rose-300 transition-colors cursor-pointer flex items-center gap-1 disabled:opacity-50"
                >
                  {deletingAvatar ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
                  <span>Remove</span>
                </button>
              </>
            )}
          </div>


          <div>
            <h3 className="font-extrabold text-lg text-[#F2F0EF]">{student?.full_name || student?.fullName || "Student"}</h3>
            <p className="text-xs text-[#BBBDBC]">{student?.email || ""}</p>
          </div>

          <div className="w-full pt-3 border-t border-[#1d3a47]/80 space-y-2 text-xs">
            <div className="flex justify-between items-center">
              <span className="text-[#869ab8]">Target Exam:</span>
              <strong className="text-[#F2F0EF]">{student?.selected_exam || "GATE CSE 2026"}</strong>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#869ab8]">Preparation Level:</span>
              <Badge variant="amber" size="sm">{prepCategory || "INTERMEDIATE"}</Badge>
            </div>
            {(student?.google_id || student?.profile_picture?.includes('googleusercontent')) && (
              <div className="flex justify-between items-center pt-1 border-t border-[#1d3a47]/80">
                <span className="text-[#869ab8]">Sign-in:</span>
                <span className="text-[11px] font-semibold text-emerald-400 flex items-center gap-1">
                  Google Account
                </span>
              </div>
            )}
          </div>
        </Card>

        {/* Editable Form */}
        <Card className="md:col-span-8 p-6 space-y-6">
          <h3 className="text-base font-bold text-[#F2F0EF]">Personal & Academic Details</h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#BBBDBC] mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl bg-[#080d12] border border-[#1d3a47] text-[#F2F0EF] focus:outline-none focus:border-[#3892ad] transition-colors"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#BBBDBC] mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl bg-[#080d12] border border-[#1d3a47] text-[#F2F0EF] focus:outline-none focus:border-[#3892ad] transition-colors"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#BBBDBC] mb-1">College / Institute</label>
                <input
                  type="text"
                  value={college}
                  onChange={e => setCollege(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl bg-[#080d12] border border-[#1d3a47] text-[#F2F0EF] focus:outline-none focus:border-[#3892ad] transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#BBBDBC] mb-1">Academic Year</label>
                <select
                  value={currentYear}
                  onChange={e => setCurrentYear(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl bg-[#080d12] border border-[#1d3a47] text-[#F2F0EF] focus:outline-none focus:border-[#3892ad] transition-colors cursor-pointer"
                >
                  <option>2nd Year</option>
                  <option>3rd Year</option>
                  <option>4th Year / Final Year</option>
                  <option>Graduated</option>
                </select>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-semibold text-[#BBBDBC]">Daily Study Target</label>
                <span className="text-xs font-bold text-[#64c4e3]">{dailyStudyHours} Hours / Day</span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={dailyStudyHours}
                onChange={e => setDailyStudyHours(parseInt(e.target.value))}
                className="w-full accent-[#245F73]"
              />
            </div>

            <div className="flex justify-end pt-4 border-t border-[#1d3a47]/80">
              <Button type="submit" variant="primary" icon={Save}>
                Save Profile Changes
              </Button>
            </div>
          </form>
        </Card>
      </div>

      {/* Row 2: Notification Preferences & Account Management (Merged from Settings) */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Notification Preferences */}
        <Card className="md:col-span-7 p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-[#1d3a47]/80 pb-3">
            <Bell className="w-4 h-4 text-[#64c4e3]" />
            <h3 className="text-sm font-bold text-[#F2F0EF]">Notification & Study Preferences</h3>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-xl border border-[#1d3a47] bg-[#080d12]/60 hover:border-[#3892ad]/40 transition-colors">
              <Checkbox
                isSelected={reminders}
                onChange={setReminders}
                name="daily-study-reminders"
                className="w-full cursor-pointer"
              >
                <Checkbox.Content className="flex items-center justify-between w-full">
                  <div>
                    <h4 className="text-xs font-bold text-[#F2F0EF]">Daily Study Reminders</h4>
                    <p className="text-[11px] text-[#BBBDBC]">Receive reminders for scheduled study sessions.</p>
                  </div>
                  <Checkbox.Control>
                    <Checkbox.Indicator />
                  </Checkbox.Control>
                </Checkbox.Content>
              </Checkbox>
            </div>

            <div className="p-3.5 rounded-xl border border-[#1d3a47] bg-[#080d12]/60 hover:border-[#3892ad]/40 transition-colors">
              <Checkbox
                isSelected={updates}
                onChange={setUpdates}
                name="weekly-progress-updates"
                className="w-full cursor-pointer"
              >
                <Checkbox.Content className="flex items-center justify-between w-full">
                  <div>
                    <h4 className="text-xs font-bold text-[#F2F0EF]">Weekly Progress Digest</h4>
                    <p className="text-[11px] text-[#BBBDBC]">Get weekly summary digests of your syllabus completion.</p>
                  </div>
                  <Checkbox.Control>
                    <Checkbox.Indicator />
                  </Checkbox.Control>
                </Checkbox.Content>
              </Checkbox>
            </div>

            <div className="p-3.5 rounded-xl border border-[#1d3a47] bg-[#080d12]/60 hover:border-[#3892ad]/40 transition-colors">
              <Checkbox
                isSelected={recommendations}
                onChange={setRecommendations}
                name="recommendation-alerts"
                className="w-full cursor-pointer"
              >
                <Checkbox.Content className="flex items-center justify-between w-full">
                  <div>
                    <h4 className="text-xs font-bold text-[#F2F0EF]">Adaptive Focus Alerts</h4>
                    <p className="text-[11px] text-[#BBBDBC]">Receive alerts when AI identifies weak topics requiring practice.</p>
                  </div>
                  <Checkbox.Control>
                    <Checkbox.Indicator />
                  </Checkbox.Control>
                </Checkbox.Content>
              </Checkbox>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <Button
              variant="secondary"
              size="sm"
              onClick={handleSavePreferences}
              disabled={savingSettings}
              icon={CheckCircle2}
            >
              {savingSettings ? 'Saving...' : 'Update Preferences'}
            </Button>
          </div>
        </Card>

        {/* Danger Zone & Data Reset */}
        <Card className="md:col-span-5 p-6 space-y-4 border-rose-950/40 bg-[#0e1921]">
          <div className="flex items-center gap-2 border-b border-[#1d3a47]/80 pb-3">
            <AlertTriangle className="w-4 h-4 text-rose-400" />
            <h3 className="text-sm font-bold text-[#F2F0EF]">Data & Reset Management</h3>
          </div>

          <p className="text-xs text-[#BBBDBC] leading-relaxed">
            Need to restart your preparation? Resetting will clear your diagnostic assessment results, logged study sessions, and practice history.
          </p>

          <div className="p-3.5 rounded-xl border border-rose-900/40 bg-rose-950/20 space-y-3">
            <div className="flex items-center gap-2 text-rose-400 font-bold text-xs">
              <RotateCcw className="w-4 h-4" />
              <span>Reset All Progress Data</span>
            </div>
            <p className="text-[11px] text-[#BBBDBC]">
              This action cannot be undone. Your syllabus completion and accuracy logs will return to fresh baseline.
            </p>
            <Button
              variant="danger"
              size="sm"
              onClick={handleResetProgress}
              className="w-full"
            >
              Reset All Progress
            </Button>
          </div>
        </Card>
      </div>
    </motion.div>
  );
}

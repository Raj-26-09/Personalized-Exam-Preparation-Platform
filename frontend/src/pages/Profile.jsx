import React, { useState } from 'react';
import { useStudent } from '../context/StudentContext';
import { User, Mail, GraduationCap, Clock, Award, Save, Camera, Sparkles } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export default function Profile() {
  const { student, updateProfile, prepCategory } = useStudent();

  const [fullName, setFullName] = useState(student?.full_name || student?.fullName || 'Alex Sharma');
  const [email, setEmail] = useState(student?.email || 'alex.sharma@example.com');
  const [college, setCollege] = useState(student?.college_name || student?.college || 'IIT Bombay');
  const [currentYear, setCurrentYear] = useState(student?.currentYear || '3rd Year');
  const [dailyStudyHours, setDailyStudyHours] = useState(student?.dailyStudyHours || 4);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await updateProfile({
      full_name: fullName,
      email: email,
      college_name: college,
      selected_exam: student?.selected_exam || 'GATE CSE 2026'
    });
  };

  return (
    <div className="space-y-8 pb-8 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <Badge variant="blue" icon={User}>STUDENT PROFILE</Badge>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
          Profile Management
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Manage your personal details, academic information, and preparation parameters.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Avatar Sidebar Card */}
        <Card className="md:col-span-4 p-6 flex flex-col items-center text-center space-y-4">
          <div className="relative">
            <img
              src={student?.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=256"}
              alt={student?.full_name || student?.fullName}
              className="w-24 h-24 rounded-full object-cover border-4 border-blue-500/30 shadow-lg"
            />
            <button className="absolute bottom-0 right-0 p-1.5 bg-blue-600 text-white rounded-full shadow hover:bg-blue-700">
              <Camera className="w-4 h-4" />
            </button>
          </div>

          <div>
            <h3 className="font-extrabold text-lg text-slate-900 dark:text-white">{student?.full_name || student?.fullName || "Alex Sharma"}</h3>
            <p className="text-xs text-slate-500">{student?.email || "alex.sharma@example.com"}</p>
          </div>

          <div className="w-full pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Target Exam:</span>
              <strong className="text-slate-900 dark:text-white">{student?.selected_exam || "GATE CSE 2026"}</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Category:</span>
              <Badge variant="amber" size="sm">{prepCategory}</Badge>
            </div>
          </div>
        </Card>

        {/* Editable Form */}
        <Card className="md:col-span-8 p-6 space-y-6">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">Personal & Academic Details</h3>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Full Name</label>
              <input
                type="text"
                value={fullName}
                onChange={e => setFullName(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full p-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">College / Institute</label>
                <input
                  type="text"
                  value={college}
                  onChange={e => setCollege(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Academic Year</label>
                <select
                  value={currentYear}
                  onChange={e => setCurrentYear(e.target.value)}
                  className="w-full p-2.5 text-xs rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                >
                  <option>2nd Year</option>
                  <option>3rd Year</option>
                  <option>4th Year / Final Year</option>
                  <option>Graduated</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">Daily Study Target: {dailyStudyHours} Hours</label>
              <input
                type="range"
                min="1"
                max="10"
                value={dailyStudyHours}
                onChange={e => setDailyStudyHours(parseInt(e.target.value))}
                className="w-full accent-blue-600"
              />
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button type="submit" variant="primary" icon={Save}>
                Save Profile Changes
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  );
}

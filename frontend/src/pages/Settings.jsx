import React, { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import { useStudent } from '../context/StudentContext';
import { 
  Settings as SettingsIcon, 
  Sun, 
  Moon, 
  Bell, 
  ShieldCheck, 
  RotateCcw, 
  Sliders, 
  CheckCircle2 
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export default function Settings() {
  const { isDark, toggleTheme } = useTheme();
  const { resetAllProgress, addToast } = useStudent();

  const [reminders, setReminders] = useState(true);
  const [updates, setUpdates] = useState(true);
  const [recommendations, setRecommendations] = useState(true);

  const handleSaveSettings = () => {
    addToast('Preferences saved successfully!', 'success');
  };

  return (
    <div className="space-y-8 pb-8 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <Badge variant="blue" icon={SettingsIcon}>SETTINGS</Badge>
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
          Application Settings
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Configure appearance, notification alerts, study preferences, and account data.
        </p>
      </div>

      <div className="space-y-6">
        {/* Appearance Settings */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            {isDark ? <Moon className="w-5 h-5 text-amber-400" /> : <Sun className="w-5 h-5 text-blue-600" />}
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Appearance & Theme</h3>
          </div>

          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">Dark Mode</h4>
              <p className="text-[11px] text-slate-500">Switch between sleek dark mode and clean light theme.</p>
            </div>
            <button
              onClick={toggleTheme}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${
                isDark ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              {isDark ? 'Dark Theme Active' : 'Light Theme Active'}
            </button>
          </div>
        </Card>

        {/* Notifications Settings */}
        <Card className="p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Bell className="w-5 h-5 text-blue-600" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Notification Preferences</h3>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800">
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Daily Study Reminders</h4>
                <p className="text-[11px] text-slate-500">Receive alerts for your scheduled study sessions.</p>
              </div>
              <input
                type="checkbox"
                checked={reminders}
                onChange={e => setReminders(e.target.checked)}
                className="w-4 h-4 text-blue-600 accent-blue-600"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800">
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Weekly Progress Updates</h4>
                <p className="text-[11px] text-slate-500">Get weekly digest reports on your syllabus completion.</p>
              </div>
              <input
                type="checkbox"
                checked={updates}
                onChange={e => setUpdates(e.target.checked)}
                className="w-4 h-4 text-blue-600 accent-blue-600"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl border border-slate-200 dark:border-slate-800">
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white">Recommendation Alerts</h4>
                <p className="text-[11px] text-slate-500">Receive real-time topic shift alerts based on quiz performance.</p>
              </div>
              <input
                type="checkbox"
                checked={recommendations}
                onChange={e => setRecommendations(e.target.checked)}
                className="w-4 h-4 text-blue-600 accent-blue-600"
              />
            </div>
          </div>
        </Card>

        {/* Account & Reset Data */}
        <Card className="p-6 space-y-4 border-l-4 border-l-rose-500">
          <div className="flex items-center gap-2">
            <RotateCcw className="w-5 h-5 text-rose-500" />
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Reset Local State</h3>
          </div>

          <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-200 dark:border-rose-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h4 className="text-xs font-bold text-rose-900 dark:text-rose-300">Reset All Preparation Progress</h4>
              <p className="text-[11px] text-slate-600 dark:text-slate-400">Clear local storage and restore default GATE CSE mock data state.</p>
            </div>
            <Button variant="danger" size="sm" onClick={resetAllProgress}>
              Reset Progress Data
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

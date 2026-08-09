import React, { useState, useEffect } from 'react';
import { useStudent } from '../context/StudentContext';
import { plannerService } from '../services/api';
import { mockStudyTasks } from '../data/mockPlanner';
import { 
  CalendarDays, 
  Plus, 
  CheckCircle2, 
  Clock, 
  Tag, 
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Filter,
  Loader2
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';

export default function StudyPlan() {
  const { addToast } = useStudent();
  const [tasks, setTasks] = useState(mockStudyTasks);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('today');
  const [modalOpen, setModalOpen] = useState(false);

  // New task form state
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskSubject, setNewTaskSubject] = useState('Operating Systems');
  const [newTaskSlot, setNewTaskSlot] = useState('02:00 PM - 03:30 PM');
  const [newTaskPriority, setNewTaskPriority] = useState('HIGH');

  const fetchPlanner = async () => {
    setLoading(true);
    try {
      const data = await plannerService.getStudyPlan();
      if (data && data.daily_sessions) {
        const mapped = data.daily_sessions.map((s, idx) => ({
          id: s.session_id || s.id || `sess_${idx}`,
          title: s.topic_name || s.title || "Core Concepts Study",
          subject: s.subject_name || "Computer Science",
          timeSlot: s.time_slot || "10:00 AM",
          durationMinutes: s.duration_minutes || 60,
          priority: s.priority || "HIGH",
          completed: s.status === 'Completed' || s.completed || false,
          tab: idx % 2 === 0 ? 'today' : 'this_week'
        }));
        setTasks(mapped);
      }
    } catch (err) {
      console.warn("Using fallback planner sessions:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPlanner();
  }, []);

  const handleToggleTask = async (task) => {
    try {
      await plannerService.completeSession(task.id);
      addToast('Session completion status updated!', 'info');
      setTasks(prev => prev.map(t => t.id === task.id ? { ...t, completed: !t.completed } : t));
    } catch (err) {
      addToast(err.message || 'Failed to update session', 'error');
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) {
      addToast('Please enter a session title', 'warning');
      return;
    }
    try {
      await plannerService.createSession({
        topic_id: "49d347cd-bad2-4356-a097-e0dd55cefffe",
        estimated_hours: 1.5
      });
      addToast('New study session added to planner', 'success');
      setModalOpen(false);
      setNewTaskTitle('');
      fetchPlanner();
    } catch (err) {
      addToast(err.message || 'Failed to create session', 'error');
    }
  };

  const filteredTasks = tasks.filter(t => {
    if (activeTab === 'today') return t.tab === 'today';
    if (activeTab === 'this_week') return t.tab === 'today' || t.tab === 'this_week';
    return true;
  });

  return (
    <div className="space-y-8 pb-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Badge variant="blue" icon={CalendarDays}>STUDY PLANNER</Badge>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            Dynamic Schedule & Tasks
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Time-blocked daily tasks automatically scheduled from your weakest topic areas.
          </p>
        </div>

        <Button
          variant="primary"
          icon={Plus}
          onClick={() => setModalOpen(true)}
        >
          Add Study Session
        </Button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('today')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'today'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          Today's Plan
        </button>
        <button
          onClick={() => setActiveTab('this_week')}
          className={`pb-3 px-4 border-b-2 transition-colors ${
            activeTab === 'this_week'
              ? 'border-blue-600 text-blue-600 dark:text-blue-400'
              : 'border-transparent text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
          }`}
        >
          This Week
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20 text-blue-600">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : (
        /* Task List */
        <div className="space-y-3">
          {filteredTasks.length === 0 ? (
            <Card className="p-12 text-center text-slate-500 text-xs">
              <CalendarIcon className="w-8 h-8 mx-auto mb-2 text-slate-400" />
              No study sessions scheduled for this period. Click "Add Study Session" to create one.
            </Card>
          ) : (
            filteredTasks.map((task) => (
              <Card
                key={task.id}
                className={`p-4 flex items-center justify-between gap-4 border transition-all duration-200 ${
                  task.completed
                    ? 'bg-slate-50/50 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-75'
                    : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500'
                }`}
              >
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => handleToggleTask(task)}
                    className={`w-6 h-6 rounded-full flex items-center justify-center border transition-colors ${
                      task.completed
                        ? 'bg-emerald-500 border-emerald-500 text-white'
                        : 'border-slate-300 dark:border-slate-600 hover:border-blue-500'
                    }`}
                  >
                    {task.completed && <CheckCircle2 className="w-4 h-4" />}
                  </button>

                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className={`text-sm font-bold ${
                        task.completed ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-900 dark:text-white'
                      }`}>
                        {task.title}
                      </h4>
                      <Badge variant={task.priority === 'HIGH' ? 'rose' : 'blue'} size="sm">
                        {task.priority}
                      </Badge>
                    </div>

                    <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {task.timeSlot} ({task.durationMinutes} mins)
                      </span>
                      <span>•</span>
                      <span className="font-semibold text-slate-700 dark:text-slate-300">{task.subject}</span>
                    </div>
                  </div>
                </div>

                <Badge variant={task.completed ? 'green' : 'amber'}>
                  {task.completed ? 'Completed' : 'Pending'}
                </Badge>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Add Task Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule Study Session"
      >
        <form onSubmit={handleCreateTask} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Session / Topic Title</label>
            <input
              type="text"
              required
              placeholder="e.g., DBMS Normalization & BCNF Practice"
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">Subject</label>
            <select
              value={newTaskSubject}
              onChange={(e) => setNewTaskSubject(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
            >
              <option>Operating Systems</option>
              <option>DBMS</option>
              <option>Computer Networks</option>
              <option>Programming & Data Structures</option>
              <option>Algorithms</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Schedule Session
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

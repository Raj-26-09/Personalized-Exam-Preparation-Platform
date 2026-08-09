import React, { useState, useEffect } from 'react';
import { useStudent } from '../context/StudentContext';
import { roadmapService } from '../services/api';
import { mockRoadmapPhases } from '../data/mockRoadmap';
import { 
  CheckCircle2, 
  PlayCircle, 
  Clock, 
  Lock, 
  Sparkles, 
  Filter, 
  Search, 
  BookOpen, 
  CheckSquare, 
  Layers, 
  ChevronRight,
  Info,
  Zap,
  Loader2
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Drawer } from '../components/ui/Drawer';

export default function Roadmap() {
  const { addToast } = useStudent();
  const [phases, setPhases] = useState(mockRoadmapPhases);
  const [loading, setLoading] = useState(true);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [filterSubject, setFilterSubject] = useState('ALL');
  const [filterDifficulty, setFilterDifficulty] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchRoadmap = async () => {
    setLoading(true);
    try {
      const data = await roadmapService.getRoadmap();
      if (data && data.phases) {
        setPhases(data.phases);
      }
    } catch (err) {
      console.warn("Using fallback roadmap payload:", err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const handleNodeClick = (topic) => {
    setSelectedTopic(topic);
    setDrawerOpen(true);
  };

  const handleToggleComplete = async (topic) => {
    try {
      const targetState = topic.status !== 'Completed';
      await roadmapService.completeRoadmapItem(topic.id, targetState);
      addToast(targetState ? '🎉 Topic marked as complete!' : 'Topic marked as pending', targetState ? 'success' : 'info');
      fetchRoadmap();
      if (selectedTopic && selectedTopic.id === topic.id) {
        setSelectedTopic({ ...selectedTopic, status: targetState ? 'Completed' : 'In Progress' });
      }
    } catch (err) {
      addToast(err.message || 'Failed to update topic status', 'error');
    }
  };

  const getStatusBadge = (statusVal) => {
    if (statusVal === 'Completed') {
      return { label: 'Completed', variant: 'green', icon: CheckCircle2 };
    }
    if (statusVal === 'Recommended') {
      return { label: 'Recommended', variant: 'blue', icon: Sparkles };
    }
    if (statusVal === 'In Progress') {
      return { label: 'In Progress', variant: 'amber', icon: PlayCircle };
    }
    if (statusVal === 'Locked') {
      return { label: 'Locked', variant: 'slate', icon: Lock };
    }
    return { label: 'Upcoming', variant: 'slate', icon: Clock };
  };

  return (
    <div className="space-y-8 pb-8">
      {/* Page Title & Filter Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Badge variant="blue" icon={Sparkles}>PERSONALIZED ROADMAP</Badge>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            GATE CSE Learning Path
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Phase-by-phase structured preparation graph calculated from your diagnostic assessment.
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-3 py-1.5 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 w-44"
            />
          </div>

          <select
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="ALL">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24 text-blue-600">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : (
        /* Phases Graph */
        <div className="space-y-8">
          {phases.map((phase) => (
            <Card key={phase.phase_id || phase.id} className="p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">{phase.title}</h2>
                    <Badge variant="indigo" size="sm">{phase.badge}</Badge>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">{phase.description || "Master essential GATE CS topics"}</p>
                </div>
                <Badge variant={phase.status === 'In Progress' ? 'amber' : 'slate'}>{phase.status}</Badge>
              </div>

              {/* Topics Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {phase.topics
                  .filter((t) => {
                    const matchesSearch = (t.title || t.name).toLowerCase().includes(searchQuery.toLowerCase());
                    const matchesDiff = filterDifficulty === 'ALL' || t.difficulty === filterDifficulty;
                    return matchesSearch && matchesDiff;
                  })
                  .map((t) => {
                    const badge = getStatusBadge(t.status);
                    const StatusIcon = badge.icon;
                    return (
                      <div
                        key={t.id}
                        onClick={() => handleNodeClick(t)}
                        className="group relative cursor-pointer p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 hover:border-blue-500 dark:hover:border-blue-500 transition-all duration-200 shadow-sm hover:shadow-md"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <Badge variant={badge.variant} icon={StatusIcon} size="sm">
                            {badge.label}
                          </Badge>
                          <span className="text-[10px] font-semibold text-slate-400">{t.estimated_hours || 4}h</span>
                        </div>

                        <div className="mt-3">
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-1">
                            {t.title || t.name}
                          </h4>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 block">
                            {t.subject || "Operating Systems"}
                          </span>
                        </div>

                        <div className="mt-4 flex items-center justify-between pt-3 border-t border-slate-200/60 dark:border-slate-700/60 text-xs">
                          <span className={`font-semibold ${
                            t.difficulty === 'Hard' ? 'text-amber-500' : t.difficulty === 'Medium' ? 'text-blue-500' : 'text-emerald-500'
                          }`}>
                            {t.difficulty || "Medium"}
                          </span>
                          <span className="text-blue-600 dark:text-blue-400 font-bold flex items-center gap-1">
                            View Details <ChevronRight className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Topic Details Drawer */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={selectedTopic?.title || selectedTopic?.name || "Topic Details"}
      >
        {selectedTopic && (
          <div className="space-y-6">
            <div className="space-y-2">
              <Badge variant="blue">{selectedTopic.subject || "Operating Systems"}</Badge>
              <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                {selectedTopic.title || selectedTopic.name}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                {selectedTopic.description || "Master core theoretical principles and solve numerical problem variations for maximum GATE score."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs">
              <div>
                <span className="text-slate-400 block">Difficulty</span>
                <strong className="text-slate-900 dark:text-white font-bold">{selectedTopic.difficulty || "Medium"}</strong>
              </div>
              <div>
                <span className="text-slate-400 block">Est. Time</span>
                <strong className="text-slate-900 dark:text-white font-bold">{selectedTopic.estimated_hours || 4} Hours</strong>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-200 dark:border-slate-800">
              <Button
                variant={selectedTopic.status === 'Completed' ? 'secondary' : 'primary'}
                className="w-full"
                onClick={() => handleToggleComplete(selectedTopic)}
              >
                {selectedTopic.status === 'Completed' ? 'Mark as Pending' : 'Mark as Complete 🎉'}
              </Button>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useStudent } from '../context/StudentContext';
import { roadmapService } from '../services/api';
import { 
  CheckCircle2, 
  PlayCircle, 
  Clock, 
  Lock, 
  Sparkles, 
  Search, 
  ChevronRight,
  X
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Drawer } from '../components/ui/Drawer';
import { Button } from '../components/ui/Button';

export default function Roadmap() {
  const navigate = useNavigate();
  const { addToast } = useStudent();
  const [phases, setPhases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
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
      console.error("Failed to load real roadmap:", err.message);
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
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.25, 0.1, 0.25, 1.0] }}
      className="space-y-8 pb-8 text-[#F2F0EF]"
    >
      {/* Page Title & Filter Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <Badge variant="blue" icon={Sparkles}>PERSONALIZED ROADMAP</Badge>
          <h1 className="text-2xl font-extrabold text-[#F2F0EF] mt-1 tracking-tight">
            GATE CSE Learning Path
          </h1>
          <p className="text-xs text-[#BBBDBC]">
            Phase-by-phase structured preparation graph calculated from your diagnostic assessment.
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#869ab8] absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Search topics..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-8 py-1.5 text-xs rounded-xl bg-[#0e1921] border border-[#1d3a47] text-[#F2F0EF] placeholder-[#869ab8] focus:outline-none focus:border-[#3892ad] w-48 sm:w-56 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2 text-[#869ab8] hover:text-[#F2F0EF] p-0.5 rounded-full hover:bg-[#1d3a47]/60 transition-colors"
                title="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            value={filterDifficulty}
            onChange={(e) => setFilterDifficulty(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-xl bg-[#0e1921] border border-[#1d3a47] text-[#F2F0EF] focus:outline-none focus:border-[#3892ad] transition-colors cursor-pointer"
          >
            <option value="ALL">All Difficulties</option>
            <option value="Easy">Easy</option>
            <option value="Medium">Medium</option>
            <option value="Hard">Hard</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="space-y-6 animate-pulse">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-44 rounded-2xl bg-[#0e1921] border border-[#1d3a47]/60 p-6" />
          ))}
        </div>
      ) : (
        /* Phases Graph */
        <div className="space-y-8">
          {phases.map((phase) => (
            <Card key={phase.phase_id || phase.id} className="p-6 space-y-6">
              <div className="flex items-center justify-between border-b border-[#1d3a47]/80 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-[#F2F0EF]">{phase.title}</h2>
                    <Badge variant="indigo" size="sm">{phase.badge}</Badge>
                  </div>
                  <p className="text-xs text-[#BBBDBC] mt-1">{phase.description || "Master essential GATE CS topics"}</p>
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
                        className="group relative cursor-pointer p-4 rounded-2xl bg-[#080d12]/80 border border-[#1d3a47]/80 hover:border-[#3892ad]/60 hover:bg-[#112330]/50 transition-all duration-200 shadow-sm hover:shadow-md hover:shadow-[#245F73]/10 transform-gpu overflow-hidden"
                      >
                        {/* Pure CSS GPU hover spotlight */}
                        <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-[radial-gradient(ellipse_at_top_right,rgba(36,95,115,0.22),transparent_70%)]" />

                        <div className="relative z-10 flex items-start justify-between gap-2">
                          <Badge variant={badge.variant} icon={StatusIcon} size="sm">
                            {badge.label}
                          </Badge>
                          <span className="text-[10px] font-semibold text-[#869ab8]">{t.estimated_hours || 4}h</span>
                        </div>

                        <div className="relative z-10 mt-3">
                          <h4 className="text-sm font-bold text-[#F2F0EF] group-hover:text-[#64c4e3] transition-colors line-clamp-1">
                            {t.title || t.name}
                          </h4>
                          <span className="text-[11px] text-[#BBBDBC] mt-0.5 block">
                            {t.subject || "Operating Systems"}
                          </span>
                        </div>

                        <div className="relative z-10 mt-4 flex items-center justify-between pt-3 border-t border-[#1d3a47]/80 text-xs">
                          <span className={`font-semibold ${
                            t.difficulty === 'Hard' ? 'text-amber-400' : t.difficulty === 'Medium' ? 'text-[#64c4e3]' : 'text-emerald-400'
                          }`}>
                            {t.difficulty || "Medium"}
                          </span>
                          <span className="text-[#64c4e3] font-bold flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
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
              <h3 className="text-xl font-extrabold text-[#F2F0EF]">
                {selectedTopic.title || selectedTopic.name}
              </h3>
              <p className="text-xs text-[#BBBDBC] leading-relaxed">
                {selectedTopic.description || "Master core theoretical principles and solve numerical problem variations for maximum GATE score."}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 p-3 rounded-xl bg-[#0e1921] border border-[#1d3a47] text-xs">
              <div>
                <span className="text-[#869ab8] block">Difficulty</span>
                <strong className="text-[#F2F0EF] font-bold">{selectedTopic.difficulty || "Medium"}</strong>
              </div>
              <div>
                <span className="text-[#869ab8] block">Est. Time</span>
                <strong className="text-[#F2F0EF] font-bold">{selectedTopic.estimated_hours || 4} Hours</strong>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#1d3a47]">
              <Button
                variant={selectedTopic.status === 'Completed' ? 'secondary' : 'primary'}
                className="w-full"
                onClick={() => handleToggleComplete(selectedTopic)}
              >
                {selectedTopic.status === 'Completed' ? 'Mark as Pending' : 'Mark as Complete 🎉'}
              </Button>
              <Button
                variant="secondary"
                className="w-full flex items-center justify-center gap-2 border border-[#3892ad]/40 hover:border-[#64c4e3] hover:bg-[#142936]"
                onClick={() => {
                  navigate(`/practice?topic=${encodeURIComponent(selectedTopic.title || selectedTopic.name)}&topic_id=${encodeURIComponent(selectedTopic.id || '')}`);
                }}
              >
                <Sparkles className="w-4 h-4 text-[#64c4e3]" />
                Practice Topic Questions ⚡
              </Button>
            </div>
          </div>
        )}
      </Drawer>
    </motion.div>
  );
}

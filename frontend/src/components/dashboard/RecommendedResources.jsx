import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Library, Video, FileText, CheckSquare, ArrowRight, ExternalLink, Sparkles } from 'lucide-react';

export default function RecommendedResources({
  resources = []
}) {
  const navigate = useNavigate();
  const displayResources = resources || [];

  const getTypeIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'video':
        return <Video className="w-4 h-4 text-[#64c4e3]" />;
      case 'pdf':
      case 'notes':
        return <FileText className="w-4 h-4 text-amber-300" />;
      case 'practice':
      case 'quiz':
        return <CheckSquare className="w-4 h-4 text-emerald-400" />;
      default:
        return <Library className="w-4 h-4 text-[#64c4e3]" />;
    }
  };

  const getTypeBadge = (type) => {
    switch (type?.toLowerCase()) {
      case 'video':
        return 'bg-[#245F73]/30 text-[#64c4e3] border-[#3892ad]/40';
      case 'pdf':
      case 'notes':
        return 'bg-amber-500/10 text-amber-300 border-amber-500/25';
      case 'practice':
      case 'quiz':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25';
      default:
        return 'bg-[#080d12] text-[#BBBDBC] border-[#1d3a47]';
    }
  };

  return (
    <section aria-label="Recommended Resources" className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Library className="w-4 h-4 text-[#64c4e3]" />
          <h3 className="text-xs font-bold text-[#869ab8] uppercase tracking-wider">
            Recommended for you
          </h3>
        </div>

        <button
          onClick={() => navigate('/resources')}
          className="text-xs font-semibold text-[#64c4e3] hover:text-[#F2F0EF] flex items-center gap-1 transition-colors cursor-pointer group"
        >
          <span>View All Resources</span>
          <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>

      {displayResources.length === 0 ? (
        <div className="p-6 rounded-2xl bg-[#0e1921] border border-[#1d3a47] text-center text-xs text-[#869ab8]">
          <span>No recommendations yet. Complete a study session or diagnostic assessment to view personalized resources.</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {displayResources.slice(0, 4).map((item, idx) => (
          <div
            key={item.id || idx}
            onClick={() => {
              if (item.url?.startsWith('http')) {
                window.open(item.url, '_blank', 'noopener,noreferrer');
              } else if (item.url?.startsWith('/')) {
                navigate(item.url);
              } else {
                navigate('/resources');
              }
            }}
            className="p-4 rounded-2xl bg-[#0e1921] border border-[#1d3a47]/90 hover:border-[#3892ad]/60 hover:bg-[#112330]/50 transition-all duration-200 space-y-3 cursor-pointer shadow-md flex flex-col justify-between group transform-gpu"
          >
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold border ${getTypeBadge(item.type)}`}>
                  {getTypeIcon(item.type)}
                  <span>{item.type}</span>
                </span>
                <span className="text-[10px] text-[#869ab8]">
                  {item.duration}
                </span>
              </div>

              <h4 className="text-xs font-bold text-[#F2F0EF] group-hover:text-[#64c4e3] transition-colors line-clamp-2">
                {item.title}
              </h4>
            </div>

            <div className="pt-2 border-t border-[#1d3a47]/60 flex items-center justify-between text-[10px] text-[#869ab8]">
              <span className="truncate max-w-[150px] font-medium">{item.topic}</span>
              <ExternalLink className="w-3 h-3 text-[#64c4e3] opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
          </div>
        ))}
      </div>
      )}
    </section>
  );
}

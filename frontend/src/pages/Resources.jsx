import React, { useState, useEffect } from 'react';
import { useStudent } from '../context/StudentContext';
import { curriculumService } from '../services/api';
import { 
  Library, 
  Search, 
  Bookmark, 
  Star, 
  Clock, 
  ExternalLink,
  Loader2
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export default function Resources() {
  const { resources: fallbackResources, toggleResourceBookmark, addToast } = useStudent();
  const [resourcesList, setResourcesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = ['ALL', 'Notes', 'Videos', 'PYQs', 'Books', 'Courses'];

  useEffect(() => {
    async function loadApiResources() {
      setLoading(true);
      try {
        const data = await curriculumService.getAllResources(100);
        if (data && data.length > 0) {
          const mapped = data.map(r => ({
            id: r.id,
            title: r.title,
            type: r.type || 'Notes',
            platform: r.platform || 'GATE CS',
            subject: r.subject_name || 'Operating Systems',
            difficulty: r.difficulty || 'Medium',
            duration: r.duration || '30 mins',
            rating: r.rating || 4.8,
            bookmarked: false,
            description: r.description || `Excel-curated GATE CSE preparation resource from ${r.platform || 'official archives'}.`,
            url: r.url || '#'
          }));
          setResourcesList(mapped);
        } else {
          setResourcesList(fallbackResources || []);
        }
      } catch (err) {
        console.warn("Using fallback local resources:", err.message);
        setResourcesList(fallbackResources || []);
      } finally {
        setLoading(false);
      }
    }
    loadApiResources();
  }, [fallbackResources]);

  const filteredResources = resourcesList.filter(res => {
    const matchesCategory = activeCategory === 'ALL' || (res.type && res.type.toLowerCase() === activeCategory.toLowerCase());
    const matchesSearch = (res.title || '').toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (res.subject || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
                          (res.platform || '').toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleOpenLink = (res) => {
    if (res.url && res.url !== '#') {
      window.open(res.url, '_blank', 'noopener,noreferrer');
    } else {
      addToast(`Opening resource: "${res.title}"`, 'info');
    }
  };

  return (
    <div className="space-y-8 pb-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Badge variant="blue" icon={Library}>RESOURCE LIBRARY</Badge>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
            Curated GATE CSE Study Resources
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            546+ Excel-seeded notes, masterclass videos, solved PYQs, and cheat sheets.
          </p>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search 546+ resources..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="pl-9 pr-4 py-1.5 text-xs rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white w-64"
          />
        </div>
      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 text-xs font-semibold">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-xl transition-all whitespace-nowrap ${
              activeCategory === cat
                ? 'bg-blue-600 text-white font-bold shadow-md shadow-blue-500/20'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24 text-blue-600">
          <Loader2 className="w-8 h-8 animate-spin" />
        </div>
      ) : (
        /* Resources Cards Grid */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredResources.map(res => (
            <Card key={res.id} hoverEffect className="p-6 space-y-4 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Badge variant="blue">{res.type}</Badge>
                    <Badge variant="slate">{res.platform}</Badge>
                  </div>
                  <button
                    onClick={() => toggleResourceBookmark(res.id)}
                    className={`p-1.5 rounded-lg transition-colors ${
                      res.bookmarked
                        ? 'text-amber-500 bg-amber-50 dark:bg-amber-950/40'
                        : 'text-slate-400 hover:text-slate-600 dark:hover:text-slate-200'
                    }`}
                    title={res.bookmarked ? 'Remove Bookmark' : 'Save Bookmark'}
                  >
                    <Bookmark className={`w-4 h-4 ${res.bookmarked ? 'fill-amber-500' : ''}`} />
                  </button>
                </div>

                <div>
                  <h4 className="font-bold text-base text-slate-900 dark:text-white leading-snug">{res.title}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed">
                    {res.description}
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {res.duration}</span>
                  <span className="flex items-center gap-1 text-amber-500 font-bold"><Star className="w-3.5 h-3.5 fill-amber-500" /> {res.rating}</span>
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  icon={ExternalLink}
                  iconPosition="right"
                  onClick={() => handleOpenLink(res)}
                >
                  Open Resource
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

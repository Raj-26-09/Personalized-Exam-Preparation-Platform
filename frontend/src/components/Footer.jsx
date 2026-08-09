import React from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, ArrowUpRight, CheckCircle2 } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-black text-slate-400 py-12 border-t border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-white rounded-xl text-black shadow-md">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-white text-lg tracking-tight">Exam Preparation Platform</span>
          </div>
          <p className="text-xs text-slate-400 leading-relaxed">
            Your personalized preparation roadmap for competitive exam success. Ditch random study habits and follow a path tailored strictly to you.
          </p>
          <div className="flex items-center gap-2 text-xs text-slate-400 font-medium pt-1">
            <CheckCircle2 className="w-4 h-4 text-slate-300" />
            <span>Personalized Exam Prep Platform</span>
          </div>
        </div>

        <div>
          <h4 className="text-xs font-bold text-white mb-3 uppercase tracking-wider">Quick Links</h4>
          <ul className="space-y-2.5 text-xs">
            <li><Link to="/" className="hover:text-white transition-colors">Home</Link></li>
            <li><a href="#about" className="hover:text-white transition-colors">About Platform</a></li>
            <li><Link to="/exams" className="hover:text-white transition-colors">Choose Exam</Link></li>
            <li><Link to="/onboarding" className="hover:text-white transition-colors">Diagnostic Assessment</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold text-white mb-3 uppercase tracking-wider">Platform Capabilities</h4>
          <ul className="space-y-2.5 text-xs">
            <li><a href="#features" className="hover:text-white transition-colors">Personalized Roadmap</a></li>
            <li><a href="#how-it-works" className="hover:text-white transition-colors">4-Step Preparation Flow</a></li>
            <li><a href="#features" className="hover:text-white transition-colors">Topic Recommendations</a></li>
            <li><a href="#features" className="hover:text-white transition-colors">Progress Analytics</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold text-white mb-3 uppercase tracking-wider">Student Portal</h4>
          <p className="text-xs leading-relaxed text-slate-400 mb-3">
            Already preparing? Jump back into your diagnostic assessment or active preparation roadmap.
          </p>
          <Link 
            to="/login" 
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
          >
            <span>Log In to Account</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
          <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-500">
            © 2026 Exam Preparation Platform. All rights reserved.
          </div>
        </div>
      </div>
    </footer>
  );
}


import React, { useState, useEffect } from 'react';
import { SchoolData } from '../types';
import { CLASS_LIST } from '../constants';

interface AcademicsViewProps {
  schoolData: SchoolData;
}

const FileTypeIcon: React.FC<{ url?: string }> = ({ url }) => {
  if (!url) return <span className="opacity-20 text-xl">📄</span>;
  const ext = url.split(/[#?]/)[0].split('.').pop()?.toLowerCase();
  const isDrive = url.includes('drive.google.com') || url.includes('docs.google.com') || url.includes('sheets.google.com');

  if (isDrive) return <span title="Google Drive Link" className="text-blue-500 text-3xl">📊</span>;
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext || '')) return <span title="Image File" className="text-emerald-500 text-3xl">🖼️</span>;
  if (ext === 'pdf') return <span title="PDF Document" className="text-red-500 text-3xl">📕</span>;
  return <span className="text-slate-400 text-3xl">🔗</span>;
};

const AcademicsView: React.FC<AcademicsViewProps> = ({ schoolData }) => {
  const [selectedClass, setSelectedClass] = useState('All');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 800);
    return () => clearTimeout(timer);
  }, [selectedClass]);

  const handleOpen = (url?: string) => {
    if (!url) return;
    window.open(url, '_blank');
  };

  const filteredSyllabuses = (schoolData.syllabuses || []).filter(s => 
    (selectedClass === 'All' || s.targetClass === selectedClass)
  );

  const filteredRoutines = (schoolData.classRoutines || []).filter(r => 
    (selectedClass === 'All' || r.targetClass === selectedClass)
  );

  return (
    <div className="max-w-7xl mx-auto py-16 px-4 space-y-20 animate-in fade-in duration-700">
      {/* Header & Description */}
      <div className="space-y-12">
        <div className="text-center md:text-left space-y-4">
           <h1 className="text-5xl md:text-7xl font-black text-heading uppercase tracking-tighter">Academics</h1>
           <p className="text-accent font-black text-lg uppercase tracking-[0.3em]">Curriculum & Schedules</p>
        </div>
        
        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl p-10 md:p-14 rounded-[60px] shadow-2xl border border-slate-200 dark:border-slate-800">
           <p className="text-slate-900 dark:text-slate-200 text-xl leading-relaxed whitespace-pre-wrap font-medium border-l-8 border-accent pl-10">
             {schoolData.academicsContent}
           </p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-slate-900/90 backdrop-blur-3xl p-8 rounded-[40px] shadow-2xl flex flex-col md:flex-row items-center justify-between gap-8 border border-white/10">
         <div className="flex items-center gap-6">
            <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center text-3xl">🔍</div>
            <div>
               <h3 className="text-white font-black uppercase text-xl tracking-tighter">Academic Portal</h3>
               <p className="text-slate-400 font-bold uppercase text-[10px] tracking-widest">Filter documents by level</p>
            </div>
         </div>
         <div className="w-full md:w-72">
            <select 
              value={selectedClass} 
              onChange={(e) => { setSelectedClass(e.target.value); setIsLoading(true); }}
              className="w-full bg-white/10 text-white p-5 rounded-3xl font-black outline-none border border-white/20 focus:bg-white/20 transition-all appearance-none cursor-pointer text-center"
            >
              {CLASS_LIST.map(c => <option key={c} value={c} className="text-slate-900">{c}</option>)}
            </select>
         </div>
      </div>

      {/* Syllabuses Section */}
      <section className="space-y-12">
        <h2 className="text-4xl font-black text-heading px-6 flex items-center gap-6 uppercase tracking-tighter">
          <span className="w-16 h-16 bg-sky-500 rounded-3xl flex items-center justify-center text-white text-3xl shadow-xl">📚</span>
          Institutional Syllabuses
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           {isLoading ? (
             [...Array(3)].map((_, i) => <div key={i} className="h-48 bg-slate-100 dark:bg-slate-800 rounded-[50px] animate-pulse"></div>)
           ) : filteredSyllabuses.length > 0 ? filteredSyllabuses.map(item => (
             <div key={item.id} className="bg-white/95 dark:bg-slate-900/95 p-10 rounded-[50px] border border-slate-200 dark:border-slate-800 shadow-xl flex flex-col justify-between group hover:scale-[1.03] transition-all">
                <div className="space-y-6">
                   <div className="flex justify-between items-start">
                      <FileTypeIcon url={item.url} />
                      <span className="bg-sky-100 dark:bg-sky-900/30 text-sky-600 px-4 py-2 rounded-full font-black text-[10px] uppercase tracking-widest">{item.targetClass}</span>
                   </div>
                   <h4 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-tight group-hover:text-sky-500 transition-colors">{item.title}</h4>
                </div>
                <button onClick={() => handleOpen(item.url)} className="mt-10 w-full py-4 bg-slate-900 text-white rounded-3xl font-black uppercase text-xs tracking-widest shadow-xl hover:bg-sky-600 transition-all">
                   View Document ↗
                </button>
             </div>
           )) : (
             <div className="col-span-full py-20 text-center bg-slate-50 dark:bg-slate-900/30 rounded-[60px] border-4 border-dashed border-slate-200 dark:border-slate-800">
                <p className="text-slate-400 font-black uppercase tracking-widest opacity-50">No syllabuses found for {selectedClass}</p>
             </div>
           )}
        </div>
      </section>

      {/* Routines Section */}
      <section className="space-y-12 pb-20">
        <h2 className="text-4xl font-black text-heading px-6 flex items-center gap-6 uppercase tracking-tighter">
          <span className="w-16 h-16 bg-emerald-500 rounded-3xl flex items-center justify-center text-white text-3xl shadow-xl">🗓️</span>
          Class Routines
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
           {isLoading ? (
             [...Array(3)].map((_, i) => <div key={i} className="h-48 bg-slate-100 dark:bg-slate-800 rounded-[50px] animate-pulse"></div>)
           ) : filteredRoutines.length > 0 ? filteredRoutines.map(item => (
             <div key={item.id} className="bg-white/95 dark:bg-slate-900/95 p-10 rounded-[50px] border border-slate-200 dark:border-slate-800 shadow-xl flex flex-col justify-between group hover:scale-[1.03] transition-all">
                <div className="space-y-6">
                   <div className="flex justify-between items-start">
                      <FileTypeIcon url={item.url} />
                      <span className="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 px-4 py-2 rounded-full font-black text-[10px] uppercase tracking-widest">{item.targetClass}</span>
                   </div>
                   <h4 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-tight group-hover:text-emerald-500 transition-colors">{item.title}</h4>
                </div>
                <button onClick={() => handleOpen(item.url)} className="mt-10 w-full py-4 bg-slate-900 text-white rounded-3xl font-black uppercase text-xs tracking-widest shadow-xl hover:bg-emerald-500 transition-all">
                   Open Routine ↗
                </button>
             </div>
           )) : (
             <div className="col-span-full py-20 text-center bg-slate-50 dark:bg-slate-900/30 rounded-[60px] border-4 border-dashed border-slate-200 dark:border-slate-800">
                <p className="text-slate-400 font-black uppercase tracking-widest opacity-50">No routines found for {selectedClass}</p>
             </div>
           )}
        </div>
      </section>
    </div>
  );
};

export default AcademicsView;

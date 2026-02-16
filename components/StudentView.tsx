
import React, { useState, useEffect } from 'react';
import { SchoolData, Notice, Exam, Result, GalleryItem, NewsEvent } from '../types';
import { Link } from 'react-router-dom';
import { CLASS_LIST, SECTION_LIST } from '../constants';

interface StudentViewProps {
  schoolData: SchoolData;
}

const NewsTicker: React.FC<{ data: SchoolData }> = ({ data }) => {
  if (!data.marqueeText) return null;
  const config = data.tickerConfig;
  return (
    <div 
      className="overflow-hidden whitespace-nowrap py-4 flex items-center relative z-20 border-y border-black/5 dark:border-white/5"
      style={{ 
        backgroundColor: config.backgroundColor, 
        color: config.textColor,
        fontSize: config.fontSize,
        fontWeight: config.fontWeight
      }}
    >
      <div className="absolute left-0 z-30 h-full flex items-center px-8 font-black uppercase tracking-[0.2em] text-[10px] bg-red-600 text-white shadow-2xl">
        Notice
      </div>
      <div 
        className="inline-block pl-[100%] animate-marquee"
        style={{ animationDuration: `${config.speed}s` }}
      >
        {data.marqueeText}
      </div>
    </div>
  );
};

const SkeletonCard = () => (
  <div className="bg-slate-100 dark:bg-slate-900/50 p-12 rounded-[60px] border border-slate-200 dark:border-slate-800 animate-pulse space-y-8">
    <div className="flex justify-between items-start">
      <div className="space-y-3">
        <div className="h-6 w-20 bg-slate-200 dark:bg-slate-800 rounded-full"></div>
        <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
      </div>
      <div className="h-12 w-12 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
    </div>
    <div className="h-24 bg-slate-200/50 dark:bg-slate-800/50 rounded-[35px]"></div>
    <div className="flex gap-4">
      <div className="h-12 flex-grow bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
      <div className="h-12 flex-grow bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
    </div>
  </div>
);

const FileTypeIcon: React.FC<{ url?: string }> = ({ url }) => {
  if (!url) return <span className="opacity-20 text-xl">📄</span>;
  const ext = url.split(/[#?]/)[0].split('.').pop()?.toLowerCase();
  const isDrive = url.includes('drive.google.com') || url.includes('docs.google.com') || url.includes('sheets.google.com');

  if (isDrive) return <span title="Google Drive Link" className="text-blue-500 text-2xl">📊</span>;
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext || '')) return <span title="Image File" className="text-emerald-500 text-2xl">🖼️</span>;
  if (ext === 'pdf') return <span title="PDF Document" className="text-red-500 text-2xl">📕</span>;
  return <span className="text-slate-400 text-2xl">🔗</span>;
};

const StudentView: React.FC<StudentViewProps> = ({ schoolData }) => {
  const [selectedClass, setSelectedClass] = useState('All');
  const [selectedSection, setSelectedSection] = useState('All');
  const [searchRoll, setSearchRoll] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState<{ title: string; date: string; content: string; attachmentUrl?: string; fileName?: string } | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 1200);
    return () => clearTimeout(timer);
  }, [selectedClass, selectedSection, searchRoll]);

  const handleDownload = (url?: string, name?: string) => {
    if (!url) return;
    const link = document.createElement('a');
    link.href = url;
    link.download = name || 'csc-resource';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleOpen = (url?: string) => {
    if (!url) return;
    window.open(url, '_blank');
  };

  const getGPAColor = (gpa: string) => {
    const val = parseFloat(gpa);
    if (val >= 5.0) return 'text-emerald-500 bg-emerald-500';
    if (val >= 4.0) return 'text-sky-500 bg-sky-500';
    if (val >= 3.0) return 'text-amber-500 bg-amber-500';
    if (val >= 2.0) return 'text-orange-500 bg-orange-500';
    return 'text-red-500 bg-red-500';
  };

  const getGPAGrade = (gpa: string) => {
    const val = parseFloat(gpa);
    if (val >= 5.0) return 'A+';
    if (val >= 4.0) return 'A';
    if (val >= 3.5) return 'A-';
    if (val >= 3.0) return 'B';
    if (val >= 2.0) return 'C';
    if (val >= 1.0) return 'D';
    return 'F';
  };

  const filteredNotices = (schoolData.notices || []).filter(n => 
    (selectedClass === 'All' || n.targetClass === selectedClass || !n.targetClass || n.targetClass === 'All')
  );

  const filteredExams = (schoolData.exams || []).filter(e => 
    (selectedClass === 'All' || e.targetClass === selectedClass) &&
    (selectedSection === 'All' || e.targetSection === selectedSection)
  );

  const studentResults = (schoolData.results || []).filter(r => 
    (selectedClass === 'All' || r.targetClass === selectedClass) &&
    (selectedSection === 'All' || r.targetSection === selectedSection) &&
    (searchRoll === '' || r.studentRoll.toLowerCase().includes(searchRoll.toLowerCase()))
  );

  const filteredSyllabuses = (schoolData.syllabuses || []).filter(s => 
    (selectedClass === 'All' || s.targetClass === selectedClass)
  );

  const filteredRoutines = (schoolData.classRoutines || []).filter(r => 
    (selectedClass === 'All' || r.targetClass === selectedClass)
  );

  const filteredTeachers = (schoolData.classTeachers || []).filter(t => 
    (selectedClass === 'All' || t.targetClass === selectedClass) &&
    (selectedSection === 'All' || t.section === selectedSection)
  );

  const filteredSheets = (schoolData.classInfoLinks || []).filter(l => 
    (selectedClass === 'All' || l.targetClass === selectedClass)
  );

  return (
    <div className="space-y-0 overflow-x-hidden">
      <NewsTicker data={schoolData} />
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-16 animate-in fade-in duration-500 overflow-x-hidden">
        {/* Digital Hub Header */}
        <div className="bg-heading/95 dark:bg-slate-900/95 backdrop-blur-3xl rounded-[60px] p-12 md:p-24 text-white shadow-2xl relative overflow-hidden border border-white/20 dark:border-slate-800">
          <div className="absolute top-0 right-0 p-12 opacity-5 hidden lg:block text-white">
             <svg className="w-[500px] h-[500px]" fill="currentColor" viewBox="0 0 20 20"><path d="M10.394 2.827a1 1 0 00-.788 0l-7 3a1 1 0 000 1.848l.394.169V11a1 1 0 00.553.894l4 2a1 1 0 00.894 0l4-2a1 1 0 00.553-.894V7.844l.394-.169a1 1 0 000-1.848l-7-3zM10 13.59L11.5 13.5l-4-2L6 11.5l4 2.09z" /></svg>
          </div>
          
          <div className="relative z-10 max-w-4xl">
            <h1 className="text-5xl md:text-9xl font-black mb-8 uppercase tracking-tighter text-white drop-shadow-2xl">Digital Hub 🏫</h1>
            <p className="text-accent font-black text-xl mb-16 uppercase tracking-[0.3em] opacity-90 drop-shadow-lg">{schoolData.schoolName}</p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 bg-black/20 dark:bg-white/5 backdrop-blur-3xl p-10 rounded-[50px] border border-white/20 shadow-2xl">
               <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-[0.4em] text-white px-4 opacity-70">Class Level</label>
                  <select value={selectedClass} onChange={(e) => { setSelectedClass(e.target.value); setIsLoading(true); }} className="w-full bg-white/10 dark:bg-slate-900/30 backdrop-blur-2xl text-white p-6 rounded-3xl font-black outline-none border border-white/20 shadow-xl focus:bg-white/20 transition-all appearance-none cursor-pointer">
                    {CLASS_LIST.map(c => <option key={c} value={c} className="text-slate-900">{c}</option>)}
                  </select>
               </div>
               <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-[0.4em] text-white px-4 opacity-70">Shift/Section</label>
                  <select value={selectedSection} onChange={(e) => { setSelectedSection(e.target.value); setIsLoading(true); }} className="w-full bg-white/10 dark:bg-slate-900/30 backdrop-blur-2xl text-white p-6 rounded-3xl font-black outline-none border border-white/20 shadow-xl focus:bg-white/20 transition-all appearance-none cursor-pointer">
                    {SECTION_LIST.map(s => <option key={s} value={s} className="text-slate-900">{s}</option>)}
                  </select>
               </div>
               <div className="space-y-4">
                  <label className="text-[10px] font-black uppercase tracking-[0.4em] text-white px-4 opacity-70">ID Verification</label>
                  <input 
                    type="text" 
                    placeholder="Student Roll/ID..." 
                    className="w-full bg-white/10 dark:bg-slate-900/30 backdrop-blur-2xl text-white p-6 rounded-3xl font-black outline-none border border-white/20 shadow-xl placeholder:text-white/40 focus:bg-white/20 transition-all"
                    value={searchRoll}
                    onChange={(e) => { setSearchRoll(e.target.value); setIsLoading(true); }}
                  />
               </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
          <div className="lg:col-span-8 space-y-20">
            {/* Syllabus & Routine Section - MOVED HIGHER FOR VISIBILITY */}
            <section id="academic-files" className="space-y-12">
              <h2 className="text-5xl font-black text-heading px-6 flex items-center gap-6 uppercase tracking-tighter">
                <span className="w-20 h-20 bg-sky-500 rounded-[35px] flex items-center justify-center text-white text-4xl shadow-2xl">📚</span>
                Curriculum & Routines
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                 <div className="space-y-6">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-6">Syllabuses</h4>
                    {isLoading ? <SkeletonCard /> : filteredSyllabuses.map(item => (
                      <div key={item.id} className="bg-white/95 dark:bg-slate-900/95 p-8 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-xl flex items-center justify-between group">
                         <div className="flex items-center gap-4">
                            <FileTypeIcon url={item.url} />
                            <div>
                               <h5 className="font-black text-slate-900 dark:text-white text-lg leading-none">{item.title}</h5>
                               <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.targetClass}</span>
                            </div>
                         </div>
                         <button onClick={() => handleOpen(item.url)} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl hover:bg-sky-500 hover:text-white transition-all">↗</button>
                      </div>
                    ))}
                    {!isLoading && filteredSyllabuses.length === 0 && <p className="text-center py-10 opacity-30 font-black uppercase text-xs">No Syllabuses Found for {selectedClass}</p>}
                 </div>
                 <div className="space-y-6">
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 px-6">Class Routines</h4>
                    {isLoading ? <SkeletonCard /> : filteredRoutines.map(item => (
                      <div key={item.id} className="bg-white/95 dark:bg-slate-900/95 p-8 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-xl flex items-center justify-between group">
                         <div className="flex items-center gap-4">
                            <FileTypeIcon url={item.url} />
                            <div>
                               <h5 className="font-black text-slate-900 dark:text-white text-lg leading-none">{item.title}</h5>
                               <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{item.targetClass}</span>
                            </div>
                         </div>
                         <button onClick={() => handleOpen(item.url)} className="p-4 bg-slate-50 dark:bg-slate-800 rounded-2xl hover:bg-emerald-500 hover:text-white transition-all">↗</button>
                      </div>
                    ))}
                    {!isLoading && filteredRoutines.length === 0 && <p className="text-center py-10 opacity-30 font-black uppercase text-xs">No Routines Found for {selectedClass}</p>}
                 </div>
              </div>
            </section>

            {/* Official Notices Section */}
            <section id="official-notices" className="space-y-12">
              <h2 className="text-5xl font-black text-heading px-6 flex items-center gap-6 uppercase tracking-tighter">
                <span className="w-20 h-20 bg-amber-500 rounded-[35px] flex items-center justify-center text-white text-4xl shadow-2xl">📢</span>
                Official Notices
              </h2>
              <div className="space-y-8">
                 {isLoading ? <SkeletonCard /> : filteredNotices.length > 0 ? filteredNotices.map(notice => (
                   <div key={notice.id} className="bg-white/95 dark:bg-slate-900/95 p-10 rounded-[50px] border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col md:flex-row justify-between items-start md:items-center group gap-8">
                      <div className="space-y-4 flex-grow">
                         <div className="flex items-center gap-4">
                            <span className="text-[10px] font-black text-emerald-500 uppercase tracking-widest">{notice.date}</span>
                            {notice.important && <span className="bg-red-500 text-white text-[8px] font-black uppercase tracking-widest px-3 py-1 rounded-full animate-pulse">Urgent</span>}
                         </div>
                         <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-tight group-hover:text-blue-600 transition-colors">{notice.title}</h3>
                         <p className="text-slate-500 dark:text-slate-400 font-bold italic line-clamp-2">{notice.content}</p>
                      </div>
                      <div className="flex gap-4 shrink-0 w-full md:w-auto">
                         <button 
                            onClick={() => setSelectedItem({ title: notice.title, date: notice.date, content: notice.content, attachmentUrl: notice.attachmentUrl, fileName: notice.fileName })}
                            className="flex-grow md:flex-none px-8 py-4 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-200 rounded-[25px] font-black uppercase text-[10px] tracking-widest hover:bg-slate-200 transition-all"
                         >
                            Read Full
                         </button>
                      </div>
                   </div>
                 )) : (
                   <div className="py-20 text-center bg-slate-50 dark:bg-slate-900/30 rounded-[60px] border-4 border-dashed border-slate-200 dark:border-slate-800">
                      <p className="text-slate-400 font-black uppercase tracking-widest opacity-50">No notices for the selected class</p>
                   </div>
                 )}
              </div>
            </section>

            {/* Results Section */}
            <section id="results" className="space-y-12">
              <h2 className="text-5xl font-black text-heading px-6 flex items-center gap-6 uppercase tracking-tighter">
                <span className="w-20 h-20 bg-accent rounded-[35px] flex items-center justify-center text-white text-4xl shadow-2xl">🏆</span>
                Exam Results
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                 {isLoading ? (
                   [...Array(2)].map((_, i) => <SkeletonCard key={i} />)
                 ) : studentResults.length > 0 ? studentResults.map(res => {
                   const gpaColor = getGPAColor(res.gpa);
                   const gpaGrade = getGPAGrade(res.gpa);
                   const gpaValue = parseFloat(res.gpa);
                   const progressWidth = `${Math.min((gpaValue / 5.0) * 100, 100)}%`;
                   const baseColor = gpaColor.split(' ')[0]; // text-xxx
                   const bgColor = gpaColor.split(' ')[1]; // bg-xxx

                   return (
                   <div key={res.id} className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-3xl p-10 md:p-14 rounded-[70px] shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col h-full hover:scale-105 transition-all group overflow-hidden relative">
                      <div className={`absolute top-0 right-0 p-8 pt-10 pr-10 rounded-bl-[60px] ${bgColor} text-white shadow-2xl flex flex-col items-center justify-center z-20 transition-transform group-hover:scale-110`}>
                         <span className="text-xs font-black uppercase tracking-widest opacity-60 leading-none mb-1">Grade</span>
                         <span className="text-4xl font-black leading-none drop-shadow-lg">{gpaGrade}</span>
                      </div>

                      <div className="flex-grow">
                         <div className="mb-10 pr-24">
                            <span className="text-[11px] font-black text-heading dark:text-accent uppercase tracking-[0.3em] bg-slate-100 dark:bg-white/5 px-5 py-2 rounded-full mb-4 inline-block">{res.targetClass} • {res.targetSection}</span>
                            <h3 className="text-4xl font-black text-slate-900 dark:text-white leading-tight uppercase tracking-tighter">{res.studentName}</h3>
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-2">Roll ID: {res.studentRoll}</p>
                         </div>

                         <div className="bg-slate-50 dark:bg-slate-950 p-10 rounded-[50px] border border-slate-100 dark:border-slate-800 mb-12 shadow-inner relative overflow-hidden">
                            <div className="flex justify-between items-end mb-6">
                               <div>
                                  <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-1 block">GPA Score</span>
                                  <span className={`text-6xl font-black leading-none tracking-tighter ${baseColor}`}>{res.gpa}</span>
                                  <span className="text-lg font-bold text-slate-300 ml-2">/ 5.00</span>
                               </div>
                            </div>
                         </div>
                      </div>
                      
                      {res.attachmentUrl ? (
                        <div className="grid grid-cols-2 gap-4">
                          <button onClick={() => handleOpen(res.attachmentUrl)} className="py-6 bg-heading text-white rounded-[30px] font-black text-[11px] uppercase tracking-widest shadow-2xl hover:bg-slate-800 transition-all border-b-4 border-black/20">
                            View Sheet
                          </button>
                        </div>
                      ) : (
                        <div className="text-center py-6 bg-slate-100/50 dark:bg-slate-950/50 rounded-[35px] border-2 border-dashed border-slate-200 dark:border-slate-800">
                          <p className="text-[10px] font-black text-secondary-text uppercase tracking-widest opacity-40 italic">Digital Record Unavailable</p>
                        </div>
                      )}
                   </div>
                 )}) : (
                   <div className="col-span-full py-32 text-center bg-white/40 dark:bg-slate-900/20 backdrop-blur-3xl rounded-[70px] border-4 border-dashed border-white/20">
                      <div className="text-8xl mb-8 opacity-40">📊</div>
                      <p className="text-secondary-text font-black text-2xl uppercase tracking-tighter opacity-70">No matching student records found.</p>
                   </div>
                 )}
              </div>
            </section>
          </div>

          {/* Sidebar Content */}
          <div className="lg:col-span-4 space-y-12">
             {/* Exam Routines Section */}
             <section className="bg-heading dark:bg-slate-800 text-white p-12 rounded-[70px] shadow-2xl border border-white/20 space-y-12 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-bl-[70px]"></div>
                <div className="space-y-4 relative z-10">
                  <h3 className="text-4xl font-black uppercase tracking-tighter text-white">Exam Routines 📝</h3>
                  <p className="text-[11px] text-accent font-black leading-relaxed uppercase tracking-[0.3em] opacity-80">Official Portal</p>
                </div>
                
                <div className="space-y-8 relative z-10">
                   {isLoading ? (
                     [...Array(2)].map((_, i) => (
                       <div key={i} className="bg-white/10 p-10 rounded-[50px] border border-white/10 animate-pulse space-y-4">
                          <div className="flex justify-between">
                             <div className="h-6 w-32 bg-white/20 rounded-lg"></div>
                          </div>
                       </div>
                     ))
                   ) : filteredExams.length > 0 ? filteredExams.map(exam => (
                     <div key={exam.id} className="bg-white/10 backdrop-blur-3xl p-10 rounded-[50px] border border-white/10 hover:bg-white/20 transition-all group shadow-2xl">
                        <div className="flex justify-between items-start mb-6">
                           <h4 className="font-black text-2xl uppercase leading-none text-white tracking-tighter">{exam.title}</h4>
                           <span className="text-[10px] font-black bg-accent px-4 py-2 rounded-full text-white uppercase tracking-widest">{exam.date}</span>
                        </div>
                        <p className="text-xs font-black text-sky-200 mb-10 uppercase tracking-[0.3em]">{exam.subject || 'Full Syllabus'}</p>
                        {exam.attachmentUrl && (
                          <button onClick={() => handleOpen(exam.attachmentUrl)} className="w-full py-4 bg-white text-heading rounded-[20px] font-black text-[9px] uppercase tracking-widest shadow-2xl hover:translate-y-[-5px] transition-all">Launch Document ↗</button>
                        )}
                     </div>
                   )) : (
                     <div className="text-center py-24 px-10 bg-white/5 rounded-[50px] border border-white/5 backdrop-blur-3xl">
                        <p className="text-[11px] text-white/40 font-black uppercase tracking-[0.5em]">No Pending Exams</p>
                     </div>
                   )}
                </div>
             </section>

             {/* Class Teacher Section */}
             <section className="bg-white dark:bg-slate-900 p-10 rounded-[60px] shadow-2xl border border-slate-200 dark:border-slate-800 space-y-8">
                <div className="flex items-center gap-4">
                   <div className="w-16 h-16 bg-amber-500 rounded-[25px] flex items-center justify-center text-white text-3xl">👨‍🏫</div>
                   <div>
                      <h3 className="text-2xl font-black uppercase tracking-tighter text-slate-900 dark:text-white">Class Teachers</h3>
                   </div>
                </div>
                <div className="space-y-4">
                   {isLoading ? <div className="h-20 bg-slate-100 dark:bg-slate-800 rounded-3xl animate-pulse"></div> : filteredTeachers.length > 0 ? filteredTeachers.map(t => (
                     <div key={t.id} className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-[35px] border border-slate-100 dark:border-slate-800 flex items-center gap-4">
                        <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center font-black text-heading border border-slate-200">
                           {t.targetClass.slice(-1)}
                        </div>
                        <div>
                           <h5 className="font-black text-slate-900 dark:text-white leading-none mb-1">{t.teacherName}</h5>
                           <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.section} Shift</span>
                        </div>
                     </div>
                   )) : <p className="text-center py-8 opacity-30 font-black uppercase text-[10px]">No Assignments Listed</p>}
                </div>
             </section>
          </div>
        </div>

        {/* Details Modal */}
        {selectedItem && (
          <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-xl animate-in fade-in duration-300">
             <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-[60px] p-10 md:p-16 shadow-2xl border border-slate-200 dark:border-slate-800 relative animate-in zoom-in duration-300">
                <button onClick={() => setSelectedItem(null)} className="absolute top-8 right-8 w-12 h-12 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 transition-all font-black">✕</button>
                <div className="space-y-8">
                   <div className="space-y-2">
                      <span className="text-[11px] font-black text-emerald-500 uppercase tracking-widest">{selectedItem.date}</span>
                      <h3 className="text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none">{selectedItem.title}</h3>
                   </div>
                   <div className="p-8 bg-slate-50 dark:bg-slate-950 rounded-[40px] border border-slate-100 dark:border-slate-800">
                      <p className="text-xl font-medium text-slate-700 dark:text-slate-300 leading-relaxed italic border-l-4 border-accent pl-6 whitespace-pre-wrap">{selectedItem.content}</p>
                   </div>
                   <div className="flex flex-wrap gap-4 pt-4">
                      {selectedItem.attachmentUrl && (
                        <button onClick={() => handleOpen(selectedItem.attachmentUrl)} className="flex-grow py-5 bg-accent text-white rounded-3xl font-black text-xs uppercase tracking-widest shadow-xl hover:scale-[1.02] transition-all">Launch Digital Record ↗</button>
                      )}
                      <button onClick={() => setSelectedItem(null)} className="w-full py-4 bg-slate-800 text-white rounded-3xl font-black text-xs uppercase tracking-widest opacity-50 hover:opacity-100 transition-all">Close Details</button>
                   </div>
                </div>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentView;

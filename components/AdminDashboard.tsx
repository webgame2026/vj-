
import React, { useState, useEffect } from 'react';
import { SchoolData, Notice, Faculty, Banner, NewsEvent, ThemeConfig, AdmissionApplication, AcademicFile, ClassTeacherAssignment, ClassInfoLink, Result, Exam } from '../types';
import { supabase } from '../supabase';
import { CLASS_LIST, SECTION_LIST } from '../constants';

interface AdminDashboardProps {
  schoolData: SchoolData;
  updateSchoolData: (newData: Partial<SchoolData>) => Promise<void>;
}

// Reusable Professional UI Components
const SectionHeader: React.FC<{ title: string; subtitle?: string; icon: string; colorClass: string }> = ({ title, subtitle, icon, colorClass }) => (
  <div className="mb-8 flex items-center gap-5 px-2">
    <div className={`w-12 h-12 ${colorClass} rounded-2xl flex items-center justify-center text-white text-xl shadow-lg`}>
      {icon}
    </div>
    <div>
      <h3 className="text-2xl font-black text-slate-900 dark:text-white leading-tight uppercase tracking-tighter">
        {title}
      </h3>
      {subtitle && <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">{subtitle}</p>}
    </div>
  </div>
);

const ControlCard: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className = "" }) => (
  <div className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-[35px] p-8 shadow-xl ${className}`}>
    {children}
  </div>
);

const FieldGroup: React.FC<{ label: string; children: React.ReactNode; className?: string }> = ({ label, children, className = "" }) => (
  <div className={`space-y-2 ${className}`}>
    <label className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-500 dark:text-slate-400 ml-2">{label}</label>
    {children}
  </div>
);

const FileTypeIcon: React.FC<{ url?: string }> = ({ url }) => {
  if (!url) return <span className="opacity-20 text-lg">📄</span>;
  const ext = url.split(/[#?]/)[0].split('.').pop()?.toLowerCase();
  const isDrive = url.includes('drive.google.com') || url.includes('docs.google.com') || url.includes('sheets.google.com');

  if (isDrive) return <span title="Google Drive Link" className="text-blue-500 text-xl">📊</span>;
  if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg'].includes(ext || '')) return <span title="Image File" className="text-emerald-500 text-xl">🖼️</span>;
  if (ext === 'pdf') return <span title="PDF Document" className="text-red-500 text-xl">📕</span>;
  if (['doc', 'docx', 'txt', 'rtf'].includes(ext || '')) return <span title="Document" className="text-blue-600 text-xl">📄</span>;
  if (['mp4', 'mov', 'avi'].includes(ext || '')) return <span title="Video File" className="text-purple-500 text-xl">🎬</span>;
  return <span className="text-slate-400 text-xl">🔗</span>;
};

const AdminDashboard: React.FC<AdminDashboardProps> = ({ schoolData, updateSchoolData }) => {
  const [localData, setLocalData] = useState<SchoolData>(schoolData);
  const [activeTab, setActiveTab] = useState('home');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'success' | 'error'>('idle');
  const [uploading, setUploading] = useState<string | null>(null);

  useEffect(() => {
    setLocalData(schoolData);
  }, [schoolData]);

  const handleSave = async () => {
    setSaveStatus('saving');
    try {
      await updateSchoolData(localData);
      setSaveStatus('success');
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (e) {
      console.error(e);
      setSaveStatus('error');
      setTimeout(() => setSaveStatus('idle'), 3000);
    }
  };

  const uploadFile = async (file: File, path: string): Promise<string | null> => {
    try {
      setUploading(path);
      const fileExt = file.name.split('.').pop();
      const fileName = `${Math.random().toString(36).substring(2)}_${Date.now()}.${fileExt}`;
      const filePath = `${path}/${fileName}`;

      const { error } = await supabase.storage
        .from('school-assets')
        .upload(filePath, file);

      if (error) throw error;

      const { data: { publicUrl } } = supabase.storage
        .from('school-assets')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Upload Error:', error);
      alert('Upload failed! Ensure the bucket "school-assets" is public.');
      return null;
    } finally {
      setUploading(null);
    }
  };

  const updateField = (field: keyof SchoolData, value: any) => {
    setLocalData(prev => ({ ...prev, [field]: value }));
  };

  const addListItem = (field: keyof SchoolData, newItem: any) => {
    const list = (localData[field] as any[]) || [];
    updateField(field, [...list, { ...newItem, id: Date.now().toString() }]);
  };

  const removeListItem = (field: keyof SchoolData, id: string) => {
    const list = (localData[field] as any[]) || [];
    updateField(field, list.filter(item => item.id !== id));
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, callback: (url: string, name: string) => void, path: string) => {
    if (!e.target.files || e.target.files.length === 0) return;
    const file = e.target.files[0];
    const url = await uploadFile(file, path);
    if (url) callback(url, file.name);
  };

  const AttachmentManager: React.FC<{ 
    url?: string, 
    onUpdate: (url: string, name?: string) => void, 
    path: string,
    id: string 
  }> = ({ url, onUpdate, path, id }) => (
    <div className="space-y-4 bg-slate-50 dark:bg-slate-800/30 p-6 rounded-[30px] border border-slate-200 dark:border-slate-800">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white dark:bg-slate-800 rounded-full flex items-center justify-center shadow-md border border-slate-100 dark:border-slate-700">
            <FileTypeIcon url={url} />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Resource Attachment</span>
            {url && <p className="text-[8px] font-bold text-slate-400 truncate max-w-[200px]">{url}</p>}
          </div>
        </div>
        
        <div className="flex gap-2">
          <label className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center cursor-pointer hover:bg-emerald-100 transition-all border border-emerald-100 shadow-sm" title="Upload Image">
            🖼️
            <input type="file" accept="image/*" className="hidden" onChange={e => handleFileChange(e, (u, n) => onUpdate(u, n), path)} />
          </label>
          <label className="w-10 h-10 bg-red-50 text-red-600 rounded-xl flex items-center justify-center cursor-pointer hover:bg-red-100 transition-all border border-red-100 shadow-sm" title="Upload PDF">
            📕
            <input type="file" accept=".pdf" className="hidden" onChange={e => handleFileChange(e, (u, n) => onUpdate(u, n), path)} />
          </label>
          <label className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center cursor-pointer hover:bg-blue-100 transition-all border border-blue-100 shadow-sm" title="Generic Upload">
            ☁️
            <input type="file" className="hidden" onChange={e => handleFileChange(e, (u, n) => onUpdate(u, n), path)} />
          </label>
        </div>
      </div>

      <div className="relative">
        <input 
          className="w-full bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 p-4 pr-12 rounded-2xl text-xs font-bold outline-none focus:ring-2 focus:ring-blue-500/20"
          placeholder="Paste URL (Drive, Form, Direct Link)..."
          value={url || ''}
          onChange={e => onUpdate(e.target.value)}
        />
        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-lg opacity-40">🔗</div>
      </div>
      
      {uploading === path && (
        <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
          <div className="h-full bg-blue-500 animate-pulse w-full"></div>
        </div>
      )}
    </div>
  );

  const inputClass = "w-full bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 p-4 rounded-2xl text-sm font-bold focus:ring-4 focus:ring-blue-500/10 outline-none transition-all";
  const buttonDanger = "text-red-500 hover:text-red-600 text-[10px] font-black uppercase tracking-widest transition-all";

  // --- TAB CONTENT RENDERERS ---

  const renderHomeEditor = () => (
    <div className="space-y-12 animate-in fade-in">
      <section>
        <SectionHeader title="News Ticker" subtitle="Floating News Update" icon="⚡" colorClass="bg-red-500" />
        <ControlCard className="space-y-6">
          <FieldGroup label="News Content (Marquee Text)">
            <textarea 
              className={inputClass + " min-h-[80px]"} 
              value={localData.marqueeText} 
              onChange={e => updateField('marqueeText', e.target.value)} 
              placeholder="Enter important news updates for the scrolling bar..."
            />
          </FieldGroup>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <FieldGroup label="Speed (Seconds)">
              <input 
                type="number" 
                className={inputClass} 
                value={localData.tickerConfig.speed} 
                onChange={e => updateField('tickerConfig', { ...localData.tickerConfig, speed: parseInt(e.target.value) || 25 })} 
              />
            </FieldGroup>
            <FieldGroup label="Font Size">
              <input 
                type="text" 
                className={inputClass} 
                value={localData.tickerConfig.fontSize} 
                onChange={e => updateField('tickerConfig', { ...localData.tickerConfig, fontSize: e.target.value })} 
              />
            </FieldGroup>
            <FieldGroup label="BG Color">
              <div className="flex gap-2">
                <input type="color" className="w-12 h-12 rounded-xl cursor-pointer border border-slate-200" value={localData.tickerConfig.backgroundColor} onChange={e => updateField('tickerConfig', { ...localData.tickerConfig, backgroundColor: e.target.value })} />
                <input type="text" className={inputClass + " !p-3 !text-[10px]"} value={localData.tickerConfig.backgroundColor} onChange={e => updateField('tickerConfig', { ...localData.tickerConfig, backgroundColor: e.target.value })} />
              </div>
            </FieldGroup>
            <FieldGroup label="Text Color">
              <div className="flex gap-2">
                <input type="color" className="w-12 h-12 rounded-xl cursor-pointer border border-slate-200" value={localData.tickerConfig.textColor} onChange={e => updateField('tickerConfig', { ...localData.tickerConfig, textColor: e.target.value })} />
                <input type="text" className={inputClass + " !p-3 !text-[10px]"} value={localData.tickerConfig.textColor} onChange={e => updateField('tickerConfig', { ...localData.tickerConfig, textColor: e.target.value })} />
              </div>
            </FieldGroup>
          </div>
        </ControlCard>
      </section>

      <section>
        <SectionHeader title="Banner Management" subtitle="Manage Homepage Slideshow" icon="🖼️" colorClass="bg-blue-600" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {localData.banners.map(banner => (
            <ControlCard key={banner.id}>
              <div className="aspect-video bg-slate-100 rounded-[25px] mb-4 overflow-hidden relative group border border-slate-200 shadow-inner">
                <img src={banner.imageUrl} className="w-full h-full object-cover" />
                <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-all">
                  <span className="text-white text-[10px] font-black uppercase tracking-widest bg-white/20 p-3 rounded-xl backdrop-blur-md">Update Image</span>
                  <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileChange(e, (url) => {
                    const newList = localData.banners.map(b => b.id === banner.id ? { ...b, imageUrl: url } : b);
                    updateField('banners', newList);
                  }, 'banners')} />
                </label>
              </div>
              <FieldGroup label="Banner Title">
                <input className={inputClass} value={banner.title} onChange={e => {
                  const newList = localData.banners.map(b => b.id === banner.id ? { ...b, title: e.target.value } : b);
                  updateField('banners', newList);
                }} />
              </FieldGroup>
              <div className="flex justify-end mt-4">
                <button onClick={() => removeListItem('banners', banner.id)} className={buttonDanger}>Remove Slide</button>
              </div>
            </ControlCard>
          ))}
          <button onClick={() => addListItem('banners', { title: 'New Highlight', subtitle: 'Institution Motto', imageUrl: 'https://images.unsplash.com/photo-1562774053-701939374585' })} className="border-4 border-dashed border-slate-200 dark:border-slate-800 rounded-[35px] flex items-center justify-center p-12 text-slate-400 hover:text-blue-600 hover:border-blue-600 transition-all font-black uppercase tracking-widest text-xs">+ Add New Slide</button>
        </div>
      </section>

      <section>
        <SectionHeader title="Featured Events" subtitle="Latest News & Achievements" icon="📅" colorClass="bg-indigo-600" />
        <div className="space-y-6">
          {localData.newsEvents.map(event => (
            <ControlCard key={event.id} className="relative group">
              <div className="flex flex-col md:flex-row gap-8">
                <div className="w-full md:w-48 space-y-4 shrink-0">
                  <div className="aspect-video bg-slate-100 rounded-2xl overflow-hidden relative border border-slate-200 group/img">
                    <img src={event.imageUrl} className="w-full h-full object-cover" />
                    <label className="absolute inset-0 bg-black/40 opacity-0 group-hover/img:opacity-100 flex items-center justify-center cursor-pointer">
                      <span className="text-[8px] text-white font-black uppercase">Change Image</span>
                      <input type="file" className="hidden" accept="image/*" onChange={e => handleFileChange(e, url => {
                         const newList = localData.newsEvents.map(ev => ev.id === event.id ? { ...ev, imageUrl: url } : ev);
                         updateField('newsEvents', newList);
                      }, 'events')} />
                    </label>
                  </div>
                  <FieldGroup label="Event Date">
                    <input className={inputClass + " !p-2 !text-xs"} value={event.date} onChange={e => {
                      const newList = localData.newsEvents.map(ev => ev.id === event.id ? { ...ev, date: e.target.value } : ev);
                      updateField('newsEvents', newList);
                    }} />
                  </FieldGroup>
                </div>
                <div className="flex-grow space-y-4">
                  <FieldGroup label="Event Title">
                    <input className={inputClass} value={event.title} onChange={e => {
                      const newList = localData.newsEvents.map(ev => ev.id === event.id ? { ...ev, title: e.target.value } : ev);
                      updateField('newsEvents', newList);
                    }} />
                  </FieldGroup>
                  <FieldGroup label="Event Content">
                    <textarea className={inputClass + " min-h-[100px]"} value={event.content} onChange={e => {
                      const newList = localData.newsEvents.map(ev => ev.id === event.id ? { ...ev, content: e.target.value } : ev);
                      updateField('newsEvents', newList);
                    }} />
                  </FieldGroup>
                  <AttachmentManager 
                    url={event.attachmentUrl} 
                    id={event.id}
                    path="events"
                    onUpdate={(url, name) => {
                       const newList = localData.newsEvents.map(ev => ev.id === event.id ? { ...ev, attachmentUrl: url, fileName: name || ev.fileName } : ev);
                       updateField('newsEvents', newList);
                    }}
                  />
                </div>
              </div>
              <button onClick={() => removeListItem('newsEvents', event.id)} className="absolute top-4 right-4 text-red-300 hover:text-red-500 transition-colors">✕</button>
            </ControlCard>
          ))}
          <button onClick={() => addListItem('newsEvents', { title: 'New Event', date: new Date().toLocaleDateString(), content: '', imageUrl: 'https://via.placeholder.com/800x450' })} className="w-full border-4 border-dashed border-slate-100 rounded-[35px] p-8 text-slate-400 font-black uppercase tracking-widest text-xs hover:border-indigo-500 hover:text-indigo-500 transition-all">+ New Featured Event</button>
        </div>
      </section>

      <section>
        <SectionHeader title="Statistics" subtitle="Official Key Figures" icon="📊" colorClass="bg-emerald-600" />
        <ControlCard className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {Object.keys(localData.stats).map((key) => (
            <FieldGroup key={key} label={key}>
              <input className={inputClass} value={(localData.stats as any)[key]} onChange={e => updateField('stats', { ...localData.stats, [key]: e.target.value })} />
            </FieldGroup>
          ))}
        </ControlCard>
      </section>
    </div>
  );

  const renderAcademicsEditor = () => (
    <div className="space-y-12 animate-in fade-in pb-20">
      {/* 1. Syllabuses & Class Routines */}
      <section>
        <SectionHeader title="Curriculum & Schedules" subtitle="Syllabuses & Class Routines" icon="📚" colorClass="bg-sky-600" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
           <ControlCard className="space-y-6">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 px-2">Institutional Syllabuses</h4>
              {localData.syllabuses.map(item => (
                <div key={item.id} className="p-5 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
                   <div className="grid grid-cols-2 gap-4">
                      <FieldGroup label="Target Class">
                         <select className={inputClass + " !p-2 !text-xs"} value={item.targetClass} onChange={e => {
                            const newList = localData.syllabuses.map(s => s.id === item.id ? { ...s, targetClass: e.target.value } : s);
                            updateField('syllabuses', newList);
                         }}>
                            {CLASS_LIST.map(c => <option key={c} value={c}>{c}</option>)}
                         </select>
                      </FieldGroup>
                      <FieldGroup label="Title">
                         <input className={inputClass + " !p-2 !text-xs"} value={item.title} onChange={e => {
                            const newList = localData.syllabuses.map(s => s.id === item.id ? { ...s, title: e.target.value } : s);
                            updateField('syllabuses', newList);
                         }} />
                      </FieldGroup>
                   </div>
                   <AttachmentManager 
                     url={item.url} 
                     id={item.id} 
                     path="syllabuses" 
                     onUpdate={(url, name) => {
                        const newList = localData.syllabuses.map(s => s.id === item.id ? { ...s, url, fileName: name || s.fileName } : s);
                        updateField('syllabuses', newList);
                     }}
                   />
                   <button onClick={() => removeListItem('syllabuses', item.id)} className={buttonDanger + " w-full text-center mt-2"}>Delete Entry</button>
                </div>
              ))}
              <button onClick={() => addListItem('syllabuses', { title: 'New Syllabus', targetClass: 'Class 6', url: '' })} className="w-full border-2 border-dashed border-slate-200 rounded-3xl p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">+ Add Syllabus</button>
           </ControlCard>

           <ControlCard className="space-y-6">
              <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 px-2">Class Routines</h4>
              {localData.classRoutines.map(item => (
                <div key={item.id} className="p-5 bg-slate-50 dark:bg-slate-800/50 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4">
                   <div className="grid grid-cols-2 gap-4">
                      <FieldGroup label="Target Class">
                         <select className={inputClass + " !p-2 !text-xs"} value={item.targetClass} onChange={e => {
                            const newList = localData.classRoutines.map(s => s.id === item.id ? { ...s, targetClass: e.target.value } : s);
                            updateField('classRoutines', newList);
                         }}>
                            {CLASS_LIST.map(c => <option key={c} value={c}>{c}</option>)}
                         </select>
                      </FieldGroup>
                      <FieldGroup label="Title">
                         <input className={inputClass + " !p-2 !text-xs"} value={item.title} onChange={e => {
                            const newList = localData.classRoutines.map(s => s.id === item.id ? { ...s, title: e.target.value } : s);
                            updateField('classRoutines', newList);
                         }} />
                      </FieldGroup>
                   </div>
                   <AttachmentManager 
                     url={item.url} 
                     id={item.id} 
                     path="routines" 
                     onUpdate={(url, name) => {
                        const newList = localData.classRoutines.map(s => s.id === item.id ? { ...s, url, fileName: name || s.fileName } : s);
                        updateField('classRoutines', newList);
                     }}
                   />
                   <button onClick={() => removeListItem('classRoutines', item.id)} className={buttonDanger + " w-full text-center mt-2"}>Delete Entry</button>
                </div>
              ))}
              <button onClick={() => addListItem('classRoutines', { title: 'New Routine', targetClass: 'Class 6', url: '' })} className="w-full border-2 border-dashed border-slate-200 rounded-3xl p-4 text-[10px] font-black text-slate-400 uppercase tracking-widest">+ Add Routine</button>
           </ControlCard>
        </div>
      </section>

      {/* 2. Exam Routines */}
      <section>
        <SectionHeader title="Exam Management" subtitle="Post Examination Routines" icon="📝" colorClass="bg-red-600" />
        <div className="space-y-6">
           {localData.exams?.map(exam => (
             <ControlCard key={exam.id} className="relative group">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                   <FieldGroup label="Exam Title">
                      <input className={inputClass} value={exam.title} onChange={e => {
                         const newList = localData.exams.map(ex => ex.id === exam.id ? { ...ex, title: e.target.value } : ex);
                         updateField('exams', newList);
                      }} />
                   </FieldGroup>
                   <FieldGroup label="Subject / Topic">
                      <input className={inputClass} value={exam.subject} onChange={e => {
                         const newList = localData.exams.map(ex => ex.id === exam.id ? { ...ex, subject: e.target.value } : ex);
                         updateField('exams', newList);
                      }} />
                   </FieldGroup>
                   <FieldGroup label="Exam Date">
                      <input className={inputClass} value={exam.date} onChange={e => {
                         const newList = localData.exams.map(ex => ex.id === exam.id ? { ...ex, date: e.target.value } : ex);
                         updateField('exams', newList);
                      }} />
                   </FieldGroup>
                   <div className="grid grid-cols-2 gap-2">
                      <FieldGroup label="Class">
                         <select className={inputClass + " !p-2 !text-xs"} value={exam.targetClass} onChange={e => {
                            const newList = localData.exams.map(ex => ex.id === exam.id ? { ...ex, targetClass: e.target.value } : ex);
                            updateField('exams', newList);
                         }}>
                            {CLASS_LIST.map(c => <option key={c} value={c}>{c}</option>)}
                         </select>
                      </FieldGroup>
                      <FieldGroup label="Shift">
                         <select className={inputClass + " !p-2 !text-xs"} value={exam.targetSection} onChange={e => {
                            const newList = localData.exams.map(ex => ex.id === exam.id ? { ...ex, targetSection: e.target.value } : ex);
                            updateField('exams', newList);
                         }}>
                            {SECTION_LIST.map(s => <option key={s} value={s}>{s}</option>)}
                         </select>
                      </FieldGroup>
                   </div>
                </div>
                <AttachmentManager 
                  url={exam.attachmentUrl} 
                  id={exam.id} 
                  path="exams" 
                  onUpdate={(url, name) => {
                     const newList = localData.exams.map(ex => ex.id === exam.id ? { ...ex, attachmentUrl: url, fileName: name || ex.fileName } : ex);
                     updateField('exams', newList);
                  }}
                />
                <button onClick={() => removeListItem('exams', exam.id)} className="absolute top-4 right-4 text-red-300 hover:text-red-500 transition-colors">✕</button>
             </ControlCard>
           ))}
           <button onClick={() => addListItem('exams', { title: 'New Exam', subject: 'All Subjects', date: new Date().toLocaleDateString(), targetClass: 'Class 6', targetSection: 'Morning' })} className="w-full border-4 border-dashed border-slate-100 rounded-[35px] p-8 text-slate-400 font-black uppercase tracking-widest text-xs">+ Post New Exam Routine</button>
        </div>
      </section>

      {/* 3. Class Teachers */}
      <section>
        <SectionHeader title="Staffing" subtitle="Class Teacher Assignments" icon="👨‍🏫" colorClass="bg-amber-600" />
        <ControlCard>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {localData.classTeachers.map(assignment => (
                <div key={assignment.id} className="p-6 bg-slate-50 dark:bg-slate-800/50 rounded-[35px] border border-slate-200 dark:border-slate-800 flex flex-col gap-4">
                   <div className="grid grid-cols-2 gap-4">
                      <FieldGroup label="Class">
                         <select className={inputClass + " !p-3 !text-xs"} value={assignment.targetClass} onChange={e => {
                            const newList = localData.classTeachers.map(a => a.id === assignment.id ? { ...a, targetClass: e.target.value } : a);
                            updateField('classTeachers', newList);
                         }}>
                            {CLASS_LIST.map(c => <option key={c} value={c}>{c}</option>)}
                         </select>
                      </FieldGroup>
                      <FieldGroup label="Shift/Section">
                         <select className={inputClass + " !p-3 !text-xs"} value={assignment.section} onChange={e => {
                            const newList = localData.classTeachers.map(a => a.id === assignment.id ? { ...a, section: e.target.value } : a);
                            updateField('classTeachers', newList);
                         }}>
                            {SECTION_LIST.map(s => <option key={s} value={s}>{s}</option>)}
                         </select>
                      </FieldGroup>
                   </div>
                   <FieldGroup label="Teacher Full Name">
                      <input className={inputClass} value={assignment.teacherName} onChange={e => {
                         const newList = localData.classTeachers.map(a => a.id === assignment.id ? { ...a, teacherName: e.target.value } : a);
                         updateField('classTeachers', newList);
                      }} />
                   </FieldGroup>
                   <button onClick={() => removeListItem('classTeachers', assignment.id)} className={buttonDanger + " self-end"}>Remove Assignment</button>
                </div>
              ))}
              <button onClick={() => addListItem('classTeachers', { targetClass: 'Class 6', section: 'Morning', teacherName: 'Teacher Name' })} className="border-2 border-dashed border-slate-200 rounded-[35px] p-10 text-slate-400 font-black uppercase tracking-widest text-xs">+ Add Teacher Assignment</button>
           </div>
        </ControlCard>
      </section>

      {/* 4. Results Management */}
      <section>
        <SectionHeader title="Examinations" subtitle="Academic Performance Results" icon="🏆" colorClass="bg-indigo-600" />
        <div className="space-y-6">
           {localData.results.map(res => (
             <ControlCard key={res.id} className="relative">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
                   <FieldGroup label="Student Name">
                      <input className={inputClass} value={res.studentName} onChange={e => {
                         const newList = localData.results.map(r => r.id === res.id ? { ...r, studentName: e.target.value } : r);
                         updateField('results', newList);
                      }} />
                   </FieldGroup>
                   <FieldGroup label="Roll / ID">
                      <input className={inputClass} value={res.studentRoll} onChange={e => {
                         const newList = localData.results.map(r => r.id === res.id ? { ...r, studentRoll: e.target.value } : r);
                         updateField('results', newList);
                      }} />
                   </FieldGroup>
                   <FieldGroup label="GPA (Max 5.00)">
                      <input type="number" step="0.01" max="5" className={inputClass} value={res.gpa} onChange={e => {
                         const newList = localData.results.map(r => r.id === res.id ? { ...r, gpa: e.target.value } : r);
                         updateField('results', newList);
                      }} />
                   </FieldGroup>
                   <div className="grid grid-cols-2 gap-2">
                      <FieldGroup label="Class">
                         <select className={inputClass + " !p-2 !text-xs"} value={res.targetClass} onChange={e => {
                            const newList = localData.results.map(r => r.id === res.id ? { ...r, targetClass: e.target.value } : r);
                            updateField('results', newList);
                         }}>
                            {CLASS_LIST.map(c => <option key={c} value={c}>{c}</option>)}
                         </select>
                      </FieldGroup>
                      <FieldGroup label="Shift">
                         <select className={inputClass + " !p-2 !text-xs"} value={res.targetSection} onChange={e => {
                            const newList = localData.results.map(r => r.id === res.id ? { ...r, targetSection: e.target.value } : r);
                            updateField('results', newList);
                         }}>
                            {SECTION_LIST.map(s => <option key={s} value={s}>{s}</option>)}
                         </select>
                      </FieldGroup>
                   </div>
                </div>
                <AttachmentManager 
                  url={res.attachmentUrl} 
                  id={res.id} 
                  path="results" 
                  onUpdate={(url, name) => {
                     const newList = localData.results.map(r => r.id === res.id ? { ...r, attachmentUrl: url, fileName: name || r.fileName } : r);
                     updateField('results', newList);
                  }}
                />
                <button onClick={() => removeListItem('results', res.id)} className="absolute top-4 right-4 text-red-300 hover:text-red-500 transition-colors">✕</button>
             </ControlCard>
           ))}
           <button onClick={() => addListItem('results', { studentName: 'Student Name', studentRoll: '101', targetClass: 'Class 6', targetSection: 'Morning', gpa: '5.00', date: new Date().toLocaleDateString() })} className="w-full border-4 border-dashed border-slate-100 rounded-[35px] p-8 text-slate-400 font-black uppercase tracking-widest text-xs">+ Post New Result Record</button>
        </div>
      </section>
    </div>
  );

  const renderHistoryEditor = () => (
    <div className="space-y-10 animate-in fade-in">
      <section>
        <SectionHeader title="Institutional History" subtitle="Legacy and Foundations" icon="📖" colorClass="bg-rose-600" />
        <ControlCard className="space-y-8">
          <FieldGroup label="Main School Narrative">
            <textarea 
              className={`${inputClass} min-h-[300px] leading-relaxed italic`}
              value={localData.aboutContent}
              onChange={e => updateField('aboutContent', e.target.value)}
              placeholder="Tell the story of the school's founding..."
            />
          </FieldGroup>

          <AttachmentManager 
            url={localData.aboutPdfUrl}
            id="history_main"
            path="history"
            onUpdate={url => updateField('aboutPdfUrl', url)}
          />
        </ControlCard>
      </section>

      <section>
        <SectionHeader title="Historical Milestones" subtitle="Timeline of Progress" icon="⏳" colorClass="bg-purple-600" />
        <div className="space-y-6">
          {localData.sections.filter(s => s.id !== 'headMasterMsg' && s.id !== 'assistantHeadMasterMsg').map(section => (
            <ControlCard key={section.id} className="relative group">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="md:col-span-1">
                  <FieldGroup label="Milestone Title">
                    <input 
                      className={inputClass} 
                      value={section.title} 
                      onChange={e => {
                        const newSections = localData.sections.map(s => s.id === section.id ? { ...s, title: e.target.value } : s);
                        updateField('sections', newSections);
                      }}
                    />
                  </FieldGroup>
                </div>
                <div className="md:col-span-3">
                  <FieldGroup label="Description of Event">
                    <textarea 
                      className={`${inputClass} min-h-[100px]`}
                      value={section.body} 
                      onChange={e => {
                        const newSections = localData.sections.map(s => s.id === section.id ? { ...s, body: e.target.value } : s);
                        updateField('sections', newSections);
                      }}
                    />
                  </FieldGroup>
                </div>
              </div>
              <button 
                onClick={() => {
                  const newSections = localData.sections.filter(s => s.id !== section.id);
                  updateField('sections', newSections);
                }} 
                className="absolute top-4 right-4 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
              >✕</button>
            </ControlCard>
          ))}
          <button onClick={() => addListItem('sections', { title: 'Year', body: 'Achievement...' })} className="w-full border-2 border-dashed border-slate-200 rounded-3xl p-6 text-slate-400 font-black uppercase tracking-widest text-[10px]">+ Add Milestone</button>
        </div>
      </section>
    </div>
  );

  const renderLeadersEditor = () => (
    <div className="space-y-10 animate-in fade-in">
      <SectionHeader title="Leadership" subtitle="Head of Institution & Support" icon="🏛️" colorClass="bg-amber-600" />
      
      {/* Head Teacher Section */}
      <ControlCard className="space-y-8">
        <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">Head of Institution</h4>
        <div className="flex flex-col gap-8 bg-slate-50 dark:bg-slate-800/50 p-8 rounded-[40px] border border-slate-200 dark:border-slate-800">
           <div className="flex flex-col md:flex-row gap-8 items-center">
              <div className="w-40 h-40 bg-white rounded-full overflow-hidden border-4 border-white shadow-2xl relative group shrink-0 flex items-center justify-center p-1.5 aspect-square">
                 <img src={localData.headTeacher?.image} className="w-full h-full object-cover rounded-full" />
                 <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-all rounded-full">
                    <span className="text-[10px] font-black text-white uppercase tracking-widest">Update Photo</span>
                    <input type="file" className="hidden" onChange={e => handleFileChange(e, url => updateField('headTeacher', { ...localData.headTeacher, image: url }), 'faculty')} />
                 </label>
              </div>
              <div className="flex-grow w-full space-y-4">
                 <FieldGroup label="Full Name">
                    <input className={inputClass} placeholder="Full Name" value={localData.headTeacher?.name} onChange={e => updateField('headTeacher', { ...localData.headTeacher, name: e.target.value })} />
                 </FieldGroup>
                 <FieldGroup label="Official Designation">
                    <input className={inputClass} placeholder="Official Designation" value={localData.headTeacher?.designation} onChange={e => updateField('headTeacher', { ...localData.headTeacher, designation: e.target.value })} />
                 </FieldGroup>
              </div>
           </div>
           <FieldGroup label="Message to Students / Personal Biography">
              <textarea 
                className={inputClass + " min-h-[150px] italic leading-relaxed"} 
                placeholder="A welcoming message or a brief biography..."
                value={localData.headTeacher?.description || ''} 
                onChange={e => updateField('headTeacher', { ...localData.headTeacher, description: e.target.value })} 
              />
           </FieldGroup>
        </div>
      </ControlCard>

      {/* Assistant Head Teachers Section */}
      <ControlCard className="space-y-8">
        <h4 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-widest">Assistant Leadership Team</h4>
        <div className="grid grid-cols-1 gap-8">
           {localData.assistantHeadTeachers.map(f => (
             <div key={f.id} className="p-8 bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-[40px] space-y-6 group relative">
                <div className="flex flex-col md:flex-row gap-8 items-start">
                   <div className="w-28 h-28 bg-white rounded-full overflow-hidden border-4 border-white shadow-xl relative group/img shrink-0 flex items-center justify-center p-1.5 aspect-square">
                      <img src={f.image} className="w-full h-full object-cover rounded-full" />
                      <label className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 flex items-center justify-center cursor-pointer transition-all rounded-full">
                         <span className="text-[8px] font-black text-white uppercase tracking-widest">Upload</span>
                         <input type="file" className="hidden" onChange={e => handleFileChange(e, url => {
                            const newList = localData.assistantHeadTeachers.map(item => item.id === f.id ? { ...item, image: url } : item);
                            updateField('assistantHeadTeachers', newList);
                         }, 'faculty')} />
                      </label>
                   </div>
                   <div className="flex-grow w-full grid grid-cols-1 md:grid-cols-2 gap-4">
                      <FieldGroup label="Name">
                         <input className={inputClass + " !p-3 !text-xs"} value={f.name} onChange={e => {
                            const newList = localData.assistantHeadTeachers.map(item => item.id === f.id ? { ...item, name: e.target.value } : item);
                            updateField('assistantHeadTeachers', newList);
                         }} />
                      </FieldGroup>
                      <FieldGroup label="Designation">
                         <input className={inputClass + " !p-3 !text-xs"} value={f.designation} onChange={e => {
                            const newList = localData.assistantHeadTeachers.map(item => item.id === f.id ? { ...item, designation: e.target.value } : item);
                            updateField('assistantHeadTeachers', newList);
                         }} />
                      </FieldGroup>
                   </div>
                </div>
                <FieldGroup label="Professional Description / Message">
                   <textarea 
                    className={inputClass + " min-h-[100px] !text-xs italic"} 
                    placeholder="Short description..."
                    value={f.description || ''} 
                    onChange={e => {
                      const newList = localData.assistantHeadTeachers.map(item => item.id === f.id ? { ...item, description: e.target.value } : item);
                      updateField('assistantHeadTeachers', newList);
                    }} 
                   />
                </FieldGroup>
                <button onClick={() => removeListItem('assistantHeadTeachers', f.id)} className="absolute top-4 right-6 text-red-300 hover:text-red-500 transition-colors">✕ Remove Assistant</button>
             </div>
           ))}
           <button 
            onClick={() => addListItem('assistantHeadTeachers', { name: 'Assistant Master', designation: 'AHT', image: 'https://via.placeholder.com/200', description: '' })} 
            className="w-full border-4 border-dashed border-slate-100 dark:border-slate-800 rounded-[40px] p-10 text-slate-400 font-black uppercase tracking-widest text-xs hover:border-amber-500 hover:text-amber-500 transition-all"
           >
            + Appoint New Assistant Leader
           </button>
        </div>
      </ControlCard>
    </div>
  );

  const renderNoticeEditor = () => (
    <div className="space-y-10 animate-in fade-in pb-20">
      <SectionHeader title="Official Board" subtitle="Publish Announcements" icon="📢" colorClass="bg-amber-500" />
      <div className="space-y-10">
        {localData.notices.map(notice => (
          <ControlCard key={notice.id} className="relative">
            <div className="flex flex-col gap-8">
              <div className="flex-grow space-y-6">
                 <FieldGroup label="Announcement Heading">
                    <input className={inputClass + " !text-lg !font-black uppercase tracking-tight"} value={notice.title} onChange={(e) => {
                        const newList = localData.notices.map(n => n.id === notice.id ? { ...n, title: e.target.value } : n);
                        updateField('notices', newList);
                    }} />
                 </FieldGroup>
                <div className="flex flex-wrap gap-8 items-center">
                  <FieldGroup label="Post Date" className="w-48">
                    <input className={inputClass + " !p-3 !text-xs"} value={notice.date} onChange={e => {
                       const newList = localData.notices.map(n => n.id === notice.id ? { ...n, date: e.target.value } : n);
                       updateField('notices', newList);
                    }} />
                  </FieldGroup>
                  <FieldGroup label="Target Class" className="flex-grow">
                    <select 
                      className={inputClass + " !p-3 !text-xs"} 
                      value={notice.targetClass || 'All'} 
                      onChange={e => {
                        const newList = localData.notices.map(n => n.id === notice.id ? { ...n, targetClass: e.target.value } : n);
                        updateField('notices', newList);
                      }}
                    >
                      {CLASS_LIST.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </FieldGroup>
                  <div className="flex items-center gap-3 mt-6">
                    <input type="checkbox" id={`urgent-${notice.id}`} checked={notice.important} onChange={e => {
                       const newList = localData.notices.map(n => n.id === notice.id ? { ...n, important: e.target.checked } : n);
                       updateField('notices', newList);
                    }} className="w-6 h-6 accent-red-600 rounded-lg cursor-pointer" />
                    <label htmlFor={`urgent-${notice.id}`} className="text-[10px] font-black text-red-600 uppercase tracking-widest cursor-pointer">Urgent Mark</label>
                  </div>
                </div>
              </div>
              
              <FieldGroup label="Description Body">
                <textarea className={inputClass + " min-h-[140px] italic leading-relaxed"} value={notice.content} onChange={(e) => {
                    const newList = localData.notices.map(n => n.id === notice.id ? { ...n, content: e.target.value } : n);
                    updateField('notices', newList);
                }} />
              </FieldGroup>

              <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-4 ml-2">Attachment Management</h4>
                <AttachmentManager 
                  url={notice.attachmentUrl}
                  id={notice.id}
                  path="notices"
                  onUpdate={(url, name) => {
                     const newList = localData.notices.map(n => n.id === notice.id ? { ...n, attachmentUrl: url, fileName: name || n.fileName } : n);
                     updateField('notices', newList);
                  }}
                />
              </div>
            </div>
            <button 
              onClick={() => removeListItem('notices', notice.id)} 
              className="absolute top-6 right-6 p-3 text-red-300 hover:text-red-500 transition-colors"
            >
              ✕
            </button>
          </ControlCard>
        ))}
        <button onClick={() => addListItem('notices', { title: 'New Notice', date: new Date().toLocaleDateString(), content: '', important: false, targetClass: 'All' })} className="w-full py-8 border-4 border-dashed border-slate-100 dark:border-slate-800 rounded-[45px] text-slate-400 font-black uppercase tracking-widest text-xs hover:border-amber-500 hover:text-amber-500 transition-all">+ Publish New Announcement</button>
      </div>
    </div>
  );

  const renderFacultyEditor = () => (
    <div className="space-y-12 animate-in fade-in pb-20">
       <SectionHeader title="Staff Directory" subtitle="Manage Teacher Profiles" icon="👨‍🏫" colorClass="bg-blue-600" />
       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {localData.faculty.map(teacher => (
            <ControlCard key={teacher.id} className="relative group">
               <div className="flex flex-col gap-6">
                  <div className="flex gap-6 items-center">
                     <div className="w-24 h-24 bg-slate-100 rounded-full overflow-hidden border-4 border-white shadow-xl relative group/img shrink-0 flex items-center justify-center p-1 aspect-square">
                        <img src={teacher.image} className="w-full h-full object-cover rounded-full" />
                        <label className="absolute inset-0 bg-black/60 opacity-0 group-hover/img:opacity-100 flex items-center justify-center cursor-pointer transition-all rounded-full">
                           <span className="text-[8px] font-black text-white uppercase tracking-widest">Photo</span>
                           <input type="file" className="hidden" accept="image/*" onChange={e => handleFileChange(e, url => {
                              const newList = localData.faculty.map(t => t.id === teacher.id ? { ...t, image: url } : t);
                              updateField('faculty', newList);
                           }, 'faculty')} />
                        </label>
                     </div>
                     <div className="flex-grow space-y-4">
                        <FieldGroup label="Teacher Full Name">
                           <input className={inputClass + " !p-3 !text-xs"} value={teacher.name} onChange={e => {
                              const newList = localData.faculty.map(t => t.id === teacher.id ? { ...t, name: e.target.value } : t);
                              updateField('faculty', newList);
                           }} />
                        </FieldGroup>
                        <FieldGroup label="Designation">
                           <input className={inputClass + " !p-3 !text-xs"} value={teacher.designation} onChange={e => {
                              const newList = localData.faculty.map(t => t.id === teacher.id ? { ...t, designation: e.target.value } : t);
                              updateField('faculty', newList);
                           }} />
                        </FieldGroup>
                     </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                     <FieldGroup label="Department / Subject">
                        <input className={inputClass + " !p-3 !text-xs"} value={teacher.subject || ''} placeholder="e.g. Mathematics" onChange={e => {
                           const newList = localData.faculty.map(t => t.id === teacher.id ? { ...t, subject: e.target.value } : t);
                           updateField('faculty', newList);
                        }} />
                     </FieldGroup>
                     <FieldGroup label="Brief Summary">
                        <input className={inputClass + " !p-3 !text-xs"} value={teacher.description || ''} placeholder="Teacher's background..." onChange={e => {
                           const newList = localData.faculty.map(t => t.id === teacher.id ? { ...t, description: e.target.value } : t);
                           updateField('faculty', newList);
                        }} />
                     </FieldGroup>
                  </div>

                  <button 
                    onClick={() => removeListItem('faculty', teacher.id)} 
                    className="absolute top-4 right-4 text-red-300 hover:text-red-500 transition-colors"
                  >✕</button>
               </div>
            </ControlCard>
          ))}
          <button 
            onClick={() => addListItem('faculty', { name: 'New Teacher', designation: 'Lecturer', image: 'https://via.placeholder.com/200', subject: '', description: '' })} 
            className="border-4 border-dashed border-slate-100 rounded-[35px] flex flex-col items-center justify-center p-12 text-slate-400 hover:text-blue-600 hover:border-blue-600 transition-all gap-4"
          >
             <span className="text-4xl">👨‍🏫</span>
             <span className="font-black uppercase tracking-widest text-xs">+ Add New Teacher Profile</span>
          </button>
       </div>
    </div>
  );

  const renderOfficeEditor = () => (
    <div className="space-y-12 animate-in fade-in pb-20">
       <section>
          <SectionHeader title="Office Access" subtitle="Public Portal Credentials" icon="🔐" colorClass="bg-red-600" />
          <ControlCard className="grid grid-cols-1 md:grid-cols-2 gap-8">
             <FieldGroup label="Public Office Username">
                <input className={inputClass} value={localData.officeAccessUser} onChange={e => updateField('officeAccessUser', e.target.value)} />
             </FieldGroup>
             <FieldGroup label="Public Office Password">
                <input className={inputClass} value={localData.officeAccessPass} onChange={e => updateField('officeAccessPass', e.target.value)} />
             </FieldGroup>
          </ControlCard>
       </section>

       <section>
          <SectionHeader title="Institutional Resources" subtitle="Managed Resource Cards" icon="🏛️" colorClass="bg-heading" />
          <div className="space-y-6">
             {localData.officeProfiles.map(profile => (
               <ControlCard key={profile.id} className="relative group">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                     <FieldGroup label="Resource Heading">
                        <input className={inputClass} value={profile.title} onChange={e => {
                           const newList = localData.officeProfiles.map(p => p.id === profile.id ? { ...p, title: e.target.value } : p);
                           updateField('officeProfiles', newList);
                        }} placeholder="e.g. Admission Form, Staff List, Routine..." />
                     </FieldGroup>
                     <FieldGroup label="Portal/File Type">
                        <select className={inputClass} value={profile.type} onChange={e => {
                           const newList = localData.officeProfiles.map(p => p.id === profile.id ? { ...p, type: e.target.value as any } : p);
                           updateField('officeProfiles', newList);
                        }}>
                           <option value="govt_portal">Government Portal</option>
                           <option value="drive">Google Drive Link</option>
                           <option value="spreadsheet">Google Spreadsheet</option>
                           <option value="form">Google Form</option>
                           <option value="image">Image/Banner Resource</option>
                           <option value="other">General Link</option>
                        </select>
                     </FieldGroup>
                  </div>
                  
                  <div className="mt-4">
                     <FieldGroup label="Source URL / Drive Link / Asset Upload">
                        <AttachmentManager 
                          url={profile.url}
                          id={profile.id}
                          path="office_resources"
                          onUpdate={(url) => {
                             const newList = localData.officeProfiles.map(p => p.id === profile.id ? { ...p, url } : p);
                             updateField('officeProfiles', newList);
                          }}
                        />
                     </FieldGroup>
                  </div>

                  <div className="mt-4">
                     <FieldGroup label="Display Description">
                        <textarea className={inputClass + " min-h-[80px]"} value={profile.description} onChange={e => {
                           const newList = localData.officeProfiles.map(p => p.id === profile.id ? { ...p, description: e.target.value } : p);
                           updateField('officeProfiles', newList);
                        }} placeholder="Brief details about what this portal or resource is for..." />
                     </FieldGroup>
                  </div>
                  <button onClick={() => removeListItem('officeProfiles', profile.id)} className="absolute top-4 right-4 text-red-300 hover:text-red-500 transition-colors font-black">✕ Remove Card</button>
               </ControlCard>
             ))}
             <button onClick={() => addListItem('officeProfiles', { title: '', url: '', type: 'other', description: '' })} className="w-full border-4 border-dashed border-slate-100 dark:border-slate-800 rounded-[35px] p-8 text-slate-400 font-black uppercase tracking-widest text-xs hover:border-heading hover:text-heading transition-all flex flex-col items-center gap-2">
                <span className="text-3xl">📥</span>
                + Add Resource/Portal Card
             </button>
          </div>
       </section>
    </div>
  );

  const renderAdmissionEditor = () => (
    <div className="space-y-12 animate-in fade-in pb-20">
      {/* 1. Admission Control Panel */}
      <section>
        <SectionHeader title="Portal Configuration" subtitle="Manage Registration Cycles" icon="🎓" colorClass="bg-emerald-600" />
        <ControlCard className="space-y-8">
           <div className="flex flex-col md:flex-row items-center justify-between p-8 bg-slate-50 dark:bg-slate-800/50 rounded-[40px] border border-slate-200 dark:border-slate-800 gap-8">
              <div className="flex items-center gap-6">
                 <div className={`w-16 h-16 rounded-[25px] flex items-center justify-center text-3xl shadow-xl transition-all ${localData.isAdmissionOpen ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
                    {localData.isAdmissionOpen ? '🔓' : '🔒'}
                 </div>
                 <div>
                    <h4 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-none">Admission Cycle</h4>
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-2">{localData.isAdmissionOpen ? 'Active and accepting applications' : 'Currently closed to public'}</p>
                 </div>
              </div>
              <button 
                onClick={() => updateField('isAdmissionOpen', !localData.isAdmissionOpen)}
                className={`px-12 py-5 rounded-3xl font-black text-xs uppercase tracking-widest transition-all shadow-2xl ${localData.isAdmissionOpen ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-green-600 text-white hover:bg-green-700'}`}
              >
                {localData.isAdmissionOpen ? 'Close Portal' : 'Open Portal'}
              </button>
           </div>

           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <FieldGroup label="Drive Form Link (Apply Button Destination)">
                 <div className="relative">
                    <input className={inputClass} value={localData.admissionFormUrl} onChange={e => updateField('admissionFormUrl', e.target.value)} placeholder="https://docs.google.com/forms/..." />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 opacity-20 text-xl">🔗</div>
                 </div>
              </FieldGroup>
              <FieldGroup label="Apply Button Display Text">
                 <input className={inputClass} value={localData.admissionButtonText} onChange={e => updateField('admissionButtonText', e.target.value)} placeholder="Apply Now" />
              </FieldGroup>
           </div>
        </ControlCard>
      </section>

      {/* 2. Admission Narrative & Circular */}
      <section>
        <SectionHeader title="Admission Details" subtitle="Instructions & Official Documents" icon="📄" colorClass="bg-blue-600" />
        <ControlCard className="space-y-8">
           <FieldGroup label="Official Admission Narrative / Instructions">
              <textarea 
                className={inputClass + " min-h-[250px] leading-relaxed italic"} 
                value={localData.admissionInfo} 
                onChange={e => updateField('admissionInfo', e.target.value)} 
                placeholder="Detail the admission process, requirements, and key dates..."
              />
           </FieldGroup>
           
           <FieldGroup label="Admission Circular / PDF Attachment">
              <AttachmentManager 
                url={localData.admissionPdfUrl}
                id="admission_circular"
                path="admission"
                onUpdate={url => updateField('admissionPdfUrl', url)}
              />
           </FieldGroup>
        </ControlCard>
      </section>

      {/* 3. Application Tracker (Manual/Sync) */}
      <section>
        <SectionHeader title="Application Tracker" subtitle="Manage Manual Submissions" icon="📋" colorClass="bg-indigo-600" />
        <div className="space-y-6">
           {localData.applications.map(app => (
             <ControlCard key={app.id} className="relative group">
                <div className="flex flex-col md:flex-row gap-8 items-center">
                   <div className="w-16 h-16 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center text-2xl border-4 border-white dark:border-slate-700 shadow-xl shrink-0">
                      👤
                   </div>
                   <div className="flex-grow grid grid-cols-1 md:grid-cols-4 gap-6 w-full">
                      <div className="md:col-span-1">
                         <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Student Name</span>
                         <input className={inputClass + " !p-2 !text-xs"} value={app.studentName} onChange={e => {
                            const newList = localData.applications.map(a => a.id === app.id ? { ...a, studentName: e.target.value } : a);
                            updateField('applications', newList);
                         }} />
                      </div>
                      <div className="md:col-span-1">
                         <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Applied Class</span>
                         <select className={inputClass + " !p-2 !text-xs"} value={app.appliedClass} onChange={e => {
                            const newList = localData.applications.map(a => a.id === app.id ? { ...a, appliedClass: e.target.value } : a);
                            updateField('applications', newList);
                         }}>
                            {CLASS_LIST.map(c => <option key={c} value={c}>{c}</option>)}
                         </select>
                      </div>
                      <div className="md:col-span-1">
                         <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Status</span>
                         <select className={`w-full p-2 rounded-xl text-xs font-black uppercase tracking-widest border-2 ${app.status === 'approved' ? 'bg-green-50 text-green-600 border-green-200' : app.status === 'rejected' ? 'bg-red-50 text-red-600 border-red-200' : 'bg-amber-50 text-amber-600 border-amber-200'}`} value={app.status} onChange={e => {
                            const newList = localData.applications.map(a => a.id === app.id ? { ...a, status: e.target.value as any } : a);
                            updateField('applications', newList);
                         }}>
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                         </select>
                      </div>
                      <div className="md:col-span-1">
                         <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-1">Contact</span>
                         <input className={inputClass + " !p-2 !text-xs"} value={app.phone} onChange={e => {
                            const newList = localData.applications.map(a => a.id === app.id ? { ...a, phone: e.target.value } : a);
                            updateField('applications', newList);
                         }} />
                      </div>
                   </div>
                   <button onClick={() => removeListItem('applications', app.id)} className="p-3 text-red-300 hover:text-red-500 transition-colors">✕</button>
                </div>
             </ControlCard>
           ))}
           <button 
             onClick={() => addListItem('applications', { studentName: 'New Student', parentName: '', appliedClass: 'Class 6', phone: '', date: new Date().toLocaleDateString(), status: 'pending' })}
             className="w-full border-4 border-dashed border-slate-100 dark:border-slate-800 rounded-[35px] p-8 text-slate-400 font-black uppercase tracking-widest text-xs hover:border-emerald-500 hover:text-emerald-500 transition-all"
           >
             + Log Manual Application
           </button>
        </div>
      </section>
    </div>
  );

  const renderGlobalBranding = () => (
    <div className="space-y-12 animate-in fade-in pb-20">
      {/* 1. Identity & Visual Editor */}
      <section>
        <SectionHeader title="Institutional Identity" subtitle="Logo & Visual Branding" icon="🏛️" colorClass="bg-slate-700" />
        <ControlCard className="space-y-10">
           <div className="flex flex-col lg:flex-row gap-12">
             {/* Logo Preview Panel */}
             <div className="flex flex-col items-center justify-center space-y-6 shrink-0 bg-slate-50 dark:bg-slate-800/50 p-10 rounded-[40px] border border-slate-200 dark:border-slate-800 shadow-inner">
                <div 
                  className={`bg-white border-4 border-white shadow-2xl relative group overflow-hidden flex items-center justify-center transition-all duration-500`}
                  style={{ 
                    width: `${localData.logoSize || 112}px`, 
                    height: `${localData.logoSize || 112}px`,
                    borderRadius: localData.logoShape === 'circle' ? '50%' : localData.logoShape === 'rounded' ? '25px' : '0px'
                  }}
                >
                  <img 
                    src={localData.logoUrl} 
                    className="w-full h-full" 
                    style={{ 
                      objectFit: localData.logoFit || 'contain',
                      padding: `${localData.logoPadding || 0}px` 
                    }} 
                  />
                  <label className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center cursor-pointer transition-all">
                     <span className="text-[10px] font-black text-white uppercase tracking-widest">Update</span>
                     <input type="file" className="hidden" onChange={e => handleFileChange(e, url => updateField('logoUrl', url), 'branding')} />
                  </label>
                </div>
                <div className="text-center">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Logo Display Preview</p>
                  <p className="text-[8px] font-bold text-slate-300 uppercase tracking-[0.2em] mt-1">Live Appearance across site</p>
                </div>
             </div>

             {/* Editor Controls */}
             <div className="flex-grow space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <FieldGroup label="Logo Size (Scale)">
                      <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-200">
                         <input 
                           type="range" 
                           min="40" 
                           max="250" 
                           className="flex-grow h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900"
                           value={localData.logoSize || 112}
                           onChange={e => updateField('logoSize', parseInt(e.target.value))}
                         />
                         <span className="text-[10px] font-black w-10 text-slate-500">{localData.logoSize || 112}px</span>
                      </div>
                   </FieldGroup>
                   <FieldGroup label="Image Internal Padding">
                      <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-800 p-4 rounded-2xl border border-slate-200">
                         <input 
                           type="range" 
                           min="0" 
                           max="40" 
                           className="flex-grow h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900"
                           value={localData.logoPadding || 0}
                           onChange={e => updateField('logoPadding', parseInt(e.target.value))}
                         />
                         <span className="text-[10px] font-black w-10 text-slate-500">{localData.logoPadding || 0}px</span>
                      </div>
                   </FieldGroup>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <FieldGroup label="Logo Container Shape">
                      <div className="grid grid-cols-3 gap-2">
                         {[
                           { id: 'circle', icon: '○' },
                           { id: 'rounded', icon: '▢' },
                           { id: 'square', icon: '□' }
                         ].map(shape => (
                           <button 
                             key={shape.id}
                             onClick={() => updateField('logoShape', shape.id)}
                             className={`p-3 rounded-xl border-2 font-black text-xs uppercase transition-all ${localData.logoShape === shape.id ? 'bg-slate-900 text-white border-slate-900' : 'bg-white border-slate-100 text-slate-400 hover:border-slate-300'}`}
                           >
                             <span className="text-lg mr-2">{shape.icon}</span> {shape.id}
                           </button>
                         ))}
                      </div>
                   </FieldGroup>
                   <FieldGroup label="Logo Scaling Mode (Fit)">
                      <div className="grid grid-cols-2 gap-2">
                         {['contain', 'cover'].map(fit => (
                           <button 
                             key={fit}
                             onClick={() => updateField('logoFit', fit)}
                             className={`p-3 rounded-xl border-2 font-black text-xs uppercase transition-all ${localData.logoFit === fit ? 'bg-slate-900 text-white border-slate-900' : 'bg-white border-slate-100 text-slate-400 hover:border-slate-300'}`}
                           >
                             {fit}
                           </button>
                         ))}
                      </div>
                   </FieldGroup>
                </div>

                <FieldGroup label="Official Institution Name">
                   <input className={inputClass + " !text-xl !font-black"} value={localData.schoolName} onChange={e => updateField('schoolName', e.target.value)} />
                </FieldGroup>
                <div className="grid grid-cols-2 gap-4">
                   <FieldGroup label="Institution Motto">
                      <input className={inputClass} value={localData.motto} onChange={e => updateField('motto', e.target.value)} />
                   </FieldGroup>
                   <FieldGroup label="EIIN ID Number">
                      <input className={inputClass} value={localData.eiin} onChange={e => updateField('eiin', e.target.value)} />
                   </FieldGroup>
                </div>
             </div>
           </div>
        </ControlCard>
      </section>

      {/* 2. Visual Theme Editor */}
      <section>
        <SectionHeader title="Visual Theme" subtitle="Website Colors & Aesthetics" icon="🎨" colorClass="bg-purple-600" />
        <ControlCard className="grid grid-cols-1 md:grid-cols-3 gap-6">
           {Object.keys(localData.themeConfig).filter(k => k !== 'isDarkMode').map((key) => (
             <FieldGroup key={key} label={key.replace(/([A-Z])/g, ' $1').trim()}>
               <div className="flex gap-2">
                 <input 
                  type="color" 
                  className="w-12 h-12 rounded-xl cursor-pointer border-2 border-white shadow-md shrink-0" 
                  value={(localData.themeConfig as any)[key]} 
                  onChange={e => updateField('themeConfig', { ...localData.themeConfig, [key]: e.target.value })} 
                 />
                 <input 
                  type="text" 
                  className={inputClass + " !p-3 uppercase font-mono !text-[10px]"} 
                  value={(localData.themeConfig as any)[key]} 
                  onChange={e => updateField('themeConfig', { ...localData.themeConfig, [key]: e.target.value })} 
                 />
               </div>
             </FieldGroup>
           ))}
        </ControlCard>
      </section>

      {/* 3. Media & Social */}
      <section>
        <SectionHeader title="Media Integration" subtitle="National Anthem & Featured Video" icon="🎥" colorClass="bg-red-600" />
        <ControlCard className="space-y-6">
           <FieldGroup label="YouTube Video ID (e.g., UoX7o_SkaS0)">
              <div className="flex gap-4">
                 <input className={inputClass} value={localData.nationalAnthemYoutubeId} onChange={e => updateField('nationalAnthemYoutubeId', e.target.value)} />
                 <div className="shrink-0 w-24 h-14 bg-slate-100 rounded-2xl flex items-center justify-center opacity-40">
                    <img src={`https://img.youtube.com/vi/${localData.nationalAnthemYoutubeId}/0.jpg`} className="w-full h-full object-cover rounded-2xl" alt="Preview" />
                 </div>
              </div>
           </FieldGroup>
        </ControlCard>
      </section>

      {/* 4. Contact & Location */}
      <section>
        <SectionHeader title="Contact & Location" subtitle="Maps & Communication Channels" icon="📍" colorClass="bg-sky-600" />
        <ControlCard className="space-y-6">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FieldGroup label="Campus Phone">
                 <input className={inputClass} value={localData.phone} onChange={e => updateField('phone', e.target.value)} />
              </FieldGroup>
              <FieldGroup label="Official Email">
                 <input className={inputClass} value={localData.email} onChange={e => updateField('email', e.target.value)} />
              </FieldGroup>
           </div>
           <FieldGroup label="Full Physical Address">
              <input className={inputClass} value={localData.address} onChange={e => updateField('address', e.target.value)} />
           </FieldGroup>
           <FieldGroup label="Google Maps Embed URL (Iframe Src)">
              <textarea className={inputClass + " min-h-[100px] font-mono text-xs"} value={localData.locationMapUrl} onChange={e => updateField('locationMapUrl', e.target.value)} placeholder="https://www.google.com/maps/embed?..." />
           </FieldGroup>
        </ControlCard>
      </section>

      {/* 5. Access & Security */}
      <section>
        <SectionHeader title="Access & Security" subtitle="Credentials & Recovery Systems" icon="🛡️" colorClass="bg-slate-900" />
        <ControlCard className="bg-slate-950 text-white space-y-8 p-12">
           <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
              <FieldGroup label="Admin Email/Username">
                 <input className="w-full bg-white/5 border border-white/10 p-5 rounded-3xl text-sm font-black outline-none focus:border-blue-500 transition-all" value={localData.adminUsername} onChange={e => updateField('adminUsername', e.target.value)} />
              </FieldGroup>
              <FieldGroup label="Change Password">
                 <input type="password" placeholder="••••••••" className="w-full bg-white/5 border border-white/10 p-5 rounded-3xl text-sm font-black outline-none focus:border-red-500 transition-all" onChange={e => e.target.value.length >= 6 && updateField('adminPassword', e.target.value)} />
              </FieldGroup>
           </div>
           
           <div className="pt-6 border-t border-white/10">
              <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                 <div className="space-y-1">
                    <h4 className="text-sm font-black uppercase tracking-tight text-amber-500">Recovery & Forget Password</h4>
                    <p className="text-[10px] font-bold text-white/40 uppercase tracking-widest">Master Reset Code for emergency access</p>
                 </div>
                 <div className="w-full md:w-64">
                    <FieldGroup label="Reset / Security Key">
                       <input className="w-full bg-white/5 border border-amber-500/30 p-5 rounded-3xl text-sm font-mono text-amber-500 outline-none focus:border-amber-500 transition-all" value={localData.adminResetCode} onChange={e => updateField('adminResetCode', e.target.value)} />
                    </FieldGroup>
                 </div>
              </div>
           </div>
           <p className="text-[9px] font-black text-white/20 uppercase tracking-[0.3em] text-center">Caution: Security updates take effect immediately on next authentication cycle.</p>
        </ControlCard>
      </section>
    </div>
  );

  const tabs = [
    { id: 'home', label: 'Home', icon: '🏠', color: 'bg-slate-900', iconColor: 'text-white' },
    { id: 'history', label: 'History', icon: 'ⓘ', color: 'bg-blue-100', iconColor: 'text-blue-500' },
    { id: 'leaders', label: 'Leaders', icon: '🏛️', color: 'bg-slate-100', iconColor: 'text-slate-500' },
    { id: 'faculty', label: 'Faculty', icon: '👨‍🏫', color: 'bg-yellow-100', iconColor: 'text-yellow-600' },
    { id: 'academics', label: 'Academics', icon: '🎓', color: 'bg-indigo-100', iconColor: 'text-indigo-600' },
    { id: 'admission', label: 'Admission', icon: '🏀', color: 'bg-blue-100', iconColor: 'text-blue-600' },
    { id: 'corner', label: 'Notices', icon: '✉️', color: 'bg-pink-100', iconColor: 'text-pink-600' },
    { id: 'office', label: 'Office', icon: '📂', color: 'bg-yellow-100', iconColor: 'text-yellow-600' },
    { id: 'settings', label: 'Branding', icon: '⚙️', color: 'bg-purple-100', iconColor: 'text-purple-600' },
  ];

  return (
    <div className="max-w-7xl mx-auto py-12 px-4 flex flex-col lg:flex-row gap-12 relative min-h-screen">
      <aside className="w-full lg:w-24 shrink-0">
        <div className="flex lg:flex-col items-center gap-8 sticky top-24 overflow-x-auto no-scrollbar pb-4 lg:pb-0">
          {tabs.map(tab => (
            <button 
              key={tab.id} 
              onClick={() => setActiveTab(tab.id)} 
              className={`group flex flex-col items-center gap-2 transition-all shrink-0 w-full`}
            >
              <div className={`w-14 h-14 rounded-[22px] flex items-center justify-center text-xl transition-all shadow-lg ${activeTab === tab.id ? 'scale-110 ring-4 ring-blue-500/20' : 'hover:scale-105 opacity-80'} ${tab.color} ${tab.iconColor}`}>
                {tab.icon}
              </div>
              <span className={`text-[9px] font-black uppercase tracking-widest text-center leading-tight transition-all block w-full px-1 ${activeTab === tab.id ? 'text-blue-600 opacity-100' : 'text-slate-400 opacity-70 group-hover:opacity-100'}`}>
                {tab.label}
              </span>
            </button>
          ))}
        </div>
      </aside>

      {/* Floating Save Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-[100] bg-white/80 dark:bg-slate-900/80 backdrop-blur-2xl border-t border-slate-200 dark:border-slate-800 p-4 shadow-2xl flex items-center justify-center lg:justify-end lg:pr-12 animate-in slide-in-from-bottom">
          <div className="flex items-center gap-8 bg-slate-100 dark:bg-slate-800 p-2 rounded-3xl border border-slate-200 dark:border-slate-700 shadow-inner">
             <div className="px-6 hidden md:block">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Current View</span>
                <p className="text-xs font-black text-slate-900 dark:text-white uppercase">{activeTab}</p>
             </div>
             <button 
              onClick={handleSave} 
              disabled={saveStatus === 'saving'} 
              className={`flex items-center gap-4 px-10 py-4 rounded-[22px] font-black text-xs uppercase tracking-widest shadow-2xl transition-all ${saveStatus === 'success' ? 'bg-green-600 text-white' : 'bg-slate-900 text-white hover:bg-blue-600 disabled:opacity-50'}`}
             >
                <span className="text-xl">
                   {saveStatus === 'saving' ? '⏳' : saveStatus === 'success' ? '✓' : '💾'}
                </span>
                {saveStatus === 'saving' ? 'Synchronizing Cloud...' : saveStatus === 'success' ? 'All Changes Saved' : 'Commit All Changes'}
             </button>
          </div>
      </div>

      <main className="flex-grow min-h-[700px] pb-40">
        {activeTab === 'home' && renderHomeEditor()}
        {activeTab === 'history' && renderHistoryEditor()}
        {activeTab === 'leaders' && renderLeadersEditor()}
        {activeTab === 'faculty' && renderFacultyEditor()}
        {activeTab === 'academics' && renderAcademicsEditor()}
        {activeTab === 'admission' && renderAdmissionEditor()}
        {activeTab === 'corner' && renderNoticeEditor()}
        {activeTab === 'office' && renderOfficeEditor()}
        {activeTab === 'settings' && renderGlobalBranding()}
      </main>
    </div>
  );
};

export default AdminDashboard;

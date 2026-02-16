
import React from 'react';
import { SchoolData } from '../types';

interface AdministrationViewProps {
  schoolData: SchoolData;
}

const AdministrationView: React.FC<AdministrationViewProps> = ({ schoolData }) => {
  const headMaster = schoolData.headTeacher;
  const assistants = schoolData.assistantHeadTeachers || [];
  const milestones = schoolData.sections?.filter(s => s.id !== 'headMasterMsg' && s.id !== 'assistantHeadMasterMsg') || [];

  return (
    <div className="max-w-7xl mx-auto py-16 px-4 space-y-24 animate-in fade-in duration-700">
      {/* Header Section */}
      <div className="text-center space-y-4">
        <h1 className="text-5xl md:text-7xl font-black text-heading uppercase tracking-tighter">Administration</h1>
        <p className="text-accent font-black text-lg uppercase tracking-[0.3em]">Governance & Leadership</p>
      </div>

      {/* Main Administrative Narrative */}
      <section className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl p-10 md:p-16 rounded-[60px] shadow-2xl border border-slate-200 dark:border-slate-800">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-8 space-y-8">
             <h2 className="text-3xl font-black text-heading dark:text-white uppercase tracking-tight">Institutional Governance</h2>
             <p className="text-slate-900 dark:text-slate-200 text-xl leading-relaxed whitespace-pre-wrap font-medium border-l-8 border-accent pl-10">
               {schoolData.administrationContent}
             </p>
          </div>
          <div className="lg:col-span-4 flex justify-center">
             <div className="w-64 h-64 bg-heading rounded-[50px] rotate-3 flex items-center justify-center text-white text-9xl shadow-2xl relative overflow-hidden group">
                <div className="absolute inset-0 bg-accent opacity-20 group-hover:opacity-40 transition-opacity"></div>
                🏛️
             </div>
          </div>
        </div>
      </section>

      {/* Head Teacher Section */}
      <section className="space-y-12">
        <h2 className="text-4xl font-black text-heading px-6 flex items-center gap-6 uppercase tracking-tighter">
          <span className="w-16 h-16 bg-blue-600 rounded-3xl flex items-center justify-center text-white text-3xl shadow-xl">👤</span>
          Head of Institution
        </h2>
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-3xl p-10 md:p-16 rounded-[70px] border border-slate-200 dark:border-slate-800 shadow-2xl">
           <div className="flex flex-col md:flex-row gap-12 items-center md:items-start">
              <div className="shrink-0">
                 <img 
                   src={headMaster?.image || 'https://via.placeholder.com/300'} 
                   className="w-64 h-64 object-cover rounded-[50px] border-8 border-white dark:border-slate-800 shadow-2xl"
                   alt={headMaster?.name}
                 />
              </div>
              <div className="space-y-6 flex-grow">
                 <div>
                    <h3 className="text-4xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">{headMaster?.name}</h3>
                    <p className="text-blue-600 dark:text-accent font-black uppercase tracking-[0.2em] text-sm mt-1">{headMaster?.designation}</p>
                 </div>
                 <div className="bg-slate-50 dark:bg-slate-950 p-8 rounded-[40px] border border-slate-100 dark:border-slate-800 relative">
                    <span className="absolute -top-4 -left-2 text-6xl text-blue-200 dark:text-slate-800 font-serif">“</span>
                    <p className="text-slate-700 dark:text-slate-300 text-lg italic leading-relaxed whitespace-pre-wrap relative z-10">
                      {headMaster?.description || "Welcome to our institutional portal. We are dedicated to nurturing excellence and character in every student."}
                    </p>
                 </div>
              </div>
           </div>
        </div>
      </section>

      {/* Assistant Head Teachers */}
      {assistants.length > 0 && (
        <section className="space-y-12">
          <h2 className="text-4xl font-black text-heading px-6 flex items-center gap-6 uppercase tracking-tighter">
            <span className="w-16 h-16 bg-amber-500 rounded-3xl flex items-center justify-center text-white text-3xl shadow-xl">👥</span>
            Administrative Support
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
             {assistants.map(a => (
               <div key={a.id} className="bg-white/80 dark:bg-slate-900/80 p-10 rounded-[60px] border border-slate-100 dark:border-slate-800 shadow-xl flex flex-col items-center text-center space-y-6 group hover:-translate-y-2 transition-all">
                  <img 
                    src={a.image} 
                    className="w-32 h-32 object-cover rounded-full border-4 border-white dark:border-slate-700 shadow-xl"
                    alt={a.name}
                  />
                  <div>
                    <h4 className="text-2xl font-black text-slate-900 dark:text-white uppercase tracking-tighter">{a.name}</h4>
                    <p className="text-amber-600 font-black uppercase tracking-widest text-[10px] mt-1">{a.designation}</p>
                  </div>
                  <p className="text-slate-500 dark:text-slate-400 text-sm italic line-clamp-3">
                    {a.description || "Contributing to the academic and administrative growth of our institution."}
                  </p>
               </div>
             ))}
          </div>
        </section>
      )}

      {/* Historical Milestones */}
      {milestones.length > 0 && (
        <section className="space-y-12 pb-20">
          <h2 className="text-4xl font-black text-heading px-6 flex items-center gap-6 uppercase tracking-tighter">
            <span className="w-16 h-16 bg-purple-600 rounded-3xl flex items-center justify-center text-white text-3xl shadow-xl">⏳</span>
            Institutional History
          </h2>
          <div className="space-y-6">
             {milestones.map((m, idx) => (
               <div key={m.id} className="flex gap-8 group">
                  <div className="flex flex-col items-center">
                     <div className="w-12 h-12 bg-white dark:bg-slate-900 border-4 border-purple-500 rounded-full flex items-center justify-center shrink-0 z-10 shadow-lg">
                        <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                     </div>
                     {idx !== milestones.length - 1 && <div className="w-1 h-full bg-slate-200 dark:bg-slate-800 -mt-2"></div>}
                  </div>
                  <div className="bg-white dark:bg-slate-900 p-10 rounded-[45px] border border-slate-200 dark:border-slate-800 shadow-xl flex-grow mb-12 group-hover:scale-[1.01] transition-all">
                     <h3 className="text-3xl font-black text-purple-600 uppercase tracking-tighter mb-4">{m.title}</h3>
                     <p className="text-slate-700 dark:text-slate-300 text-lg leading-relaxed whitespace-pre-wrap">{m.body}</p>
                  </div>
               </div>
             ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default AdministrationView;

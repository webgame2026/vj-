
import React, { useState } from 'react';
import { SchoolData, Faculty } from '../types';

interface FacultyViewProps {
  schoolData: SchoolData;
}

const FacultyView: React.FC<FacultyViewProps> = ({ schoolData }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | 'none'>('none');

  const filteredFaculty = schoolData.faculty.filter(f => 
    f.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    f.designation.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (f.subject && f.subject.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const sortedFaculty = [...filteredFaculty].sort((a, b) => {
    if (sortOrder === 'none') return 0;
    const designA = a.designation.toLowerCase();
    const designB = b.designation.toLowerCase();
    
    if (sortOrder === 'asc') {
      return designA.localeCompare(designB);
    } else {
      return designB.localeCompare(designA);
    }
  });

  const toggleSort = () => {
    if (sortOrder === 'none') setSortOrder('asc');
    else if (sortOrder === 'asc') setSortOrder('desc');
    else setSortOrder('none');
  };

  return (
    <div className="max-w-7xl mx-auto py-16 px-4 space-y-20 animate-in fade-in duration-700">
       <div className="text-center space-y-6">
          <h1 className="text-6xl md:text-8xl font-black text-heading uppercase tracking-tighter leading-none">Our Faculty</h1>
          <p className="text-accent font-black text-lg uppercase tracking-[0.4em]">Scholars & Mentors</p>
          
          <div className="max-w-3xl mx-auto mt-12 px-4 flex flex-col md:flex-row gap-4">
             <div className="relative group flex-grow">
                <input 
                  type="text" 
                  placeholder="Search by name, subject, or title..." 
                  className="w-full bg-white dark:bg-slate-900 border-4 border-slate-100 dark:border-slate-800 p-6 rounded-[35px] font-black outline-none focus:border-blue-500 transition-all text-slate-900 dark:text-white pl-16 shadow-2xl"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                />
                <span className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl grayscale group-focus-within:grayscale-0 transition-all">🔍</span>
             </div>

             <button 
              onClick={toggleSort}
              className={`shrink-0 px-8 py-6 rounded-[35px] font-black uppercase text-xs tracking-widest transition-all flex items-center justify-center gap-3 border-4 shadow-2xl ${
                sortOrder === 'none' 
                  ? 'bg-slate-50 border-slate-100 text-slate-400 dark:bg-slate-900 dark:border-slate-800' 
                  : 'bg-blue-600 border-blue-500 text-white'
              }`}
             >
               {sortOrder === 'none' ? 'Sort by Designation' : sortOrder === 'asc' ? 'Designation A-Z' : 'Designation Z-A'}
               <span className="text-lg">
                 {sortOrder === 'none' ? '↕️' : sortOrder === 'asc' ? '🔼' : '🔽'}
               </span>
             </button>
          </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {sortedFaculty.map(teacher => (
            <div key={teacher.id} className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-3xl rounded-[60px] p-10 border border-slate-100 dark:border-slate-800 shadow-2xl hover:-translate-y-3 transition-all flex flex-col group overflow-hidden relative">
               <div className="absolute top-0 right-0 p-8 pt-10 pr-10 rounded-bl-[60px] bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center z-10 opacity-30 group-hover:opacity-100 transition-opacity">
                  <span className="text-xs font-black uppercase tracking-widest leading-none">ID #{teacher.id.slice(-4)}</span>
               </div>

               <div className="flex-grow space-y-8">
                  <div className="w-32 h-32 bg-slate-50 rounded-full overflow-hidden border-4 border-white dark:border-slate-800 shadow-2xl mx-auto group-hover:scale-110 transition-transform duration-500 aspect-square">
                     <img src={teacher.image} className="w-full h-full object-cover" alt={teacher.name} />
                  </div>

                  <div className="text-center space-y-2">
                     <h3 className="text-3xl font-black text-slate-900 dark:text-white uppercase tracking-tighter leading-tight">{teacher.name}</h3>
                     <p className="text-[10px] font-black text-blue-600 dark:text-accent uppercase tracking-[0.3em]">{teacher.designation}</p>
                  </div>

                  {teacher.subject && (
                    <div className="bg-blue-50 dark:bg-blue-900/20 py-3 px-6 rounded-2xl text-center border border-blue-100 dark:border-blue-800/30">
                       <span className="text-[10px] font-black text-blue-500 uppercase tracking-widest">{teacher.subject} Department</span>
                    </div>
                  )}

                  <p className="text-slate-600 dark:text-slate-400 font-bold italic leading-relaxed text-center px-4">
                     {teacher.description || `Dedicated educator committed to excellence in learning at ${schoolData.schoolName}.`}
                  </p>
               </div>

               <div className="mt-10 grid grid-cols-2 gap-4">
                  <div className="text-center">
                     <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Status</span>
                     <span className="px-4 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-600 rounded-full text-[9px] font-black uppercase">Active</span>
                  </div>
                  <div className="text-center">
                     <span className="block text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Role</span>
                     <span className="px-4 py-1.5 bg-slate-100 dark:bg-slate-800 text-slate-500 rounded-full text-[9px] font-black uppercase">Faculty</span>
                  </div>
               </div>
            </div>
          ))}

          {sortedFaculty.length === 0 && (
            <div className="col-span-full py-40 text-center bg-slate-50 dark:bg-slate-950/50 rounded-[70px] border-4 border-dashed border-slate-100 dark:border-slate-800">
               <span className="text-6xl mb-6 block grayscale">👨‍🏫</span>
               <p className="text-slate-400 font-black text-xl uppercase tracking-widest">No matching faculty members found.</p>
            </div>
          )}
       </div>
    </div>
  );
};

export default FacultyView;

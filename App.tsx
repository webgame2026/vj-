
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useLocation, Navigate } from 'react-router-dom';
import { SchoolData, Notice, Faculty } from './types';
import { INITIAL_SCHOOL_DATA } from './constants';
import { supabase } from './supabase';
import Home from './components/Home';
import AdminDashboard from './components/AdminDashboard';
import Login from './components/Login';
import StudentView from './components/StudentView';
import OfficeProfilesPublic from './components/OfficeProfilesPublic';
import FacultyView from './components/FacultyView';
import AcademicsView from './components/AcademicsView';
import AdministrationView from './components/AdministrationView';

const persistence = {
  openDB: (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('SchoolPortalDB', 2);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains('data')) {
          db.createObjectStore('data');
        }
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  },
  saveLocal: async (data: SchoolData): Promise<void> => {
    try {
      const db = await persistence.openDB();
      const tx = db.transaction('data', 'readwrite');
      tx.objectStore('data').put(data, 'current');
      return new Promise((resolve) => {
        tx.oncomplete = () => { db.close(); resolve(); };
      });
    } catch (e) {
      console.error("Local Save Failed:", e);
    }
  },
  loadLocal: async (): Promise<SchoolData | null> => {
    try {
      const db = await persistence.openDB();
      const tx = db.transaction('data', 'readonly');
      const store = tx.objectStore('data');
      const getReq = store.get('current');
      return new Promise((resolve) => {
        getReq.onsuccess = () => { db.close(); resolve(getReq.result || null); };
        getReq.onerror = () => { db.close(); resolve(null); };
      });
    } catch (e) {
      return null;
    }
  },
  saveCloud: async (data: SchoolData): Promise<boolean> => {
    if (!supabase) return false;
    try {
      const { error } = await supabase
        .from('school_settings')
        .upsert({ id: 'primary', config: data }, { onConflict: 'id' });
      return !error;
    } catch (e) {
      console.error("Cloud Save Failed:", e);
      return false;
    }
  },
  loadCloud: async (): Promise<SchoolData | null> => {
    if (!supabase) return null;
    try {
      const { data, error } = await supabase
        .from('school_settings')
        .select('config')
        .eq('id', 'primary')
        .single();
      if (error || !data || !data.config) return null;
      return data.config as SchoolData;
    } catch (e) {
      return null;
    }
  }
};

const NavLink: React.FC<{ to: string; children: React.ReactNode; onClick?: () => void; className?: string }> = ({ to, children, onClick, className = "" }) => {
  const location = useLocation();
  const isActive = location.pathname === to;
  return (
    <Link 
      to={to} 
      onClick={onClick}
      className={`px-3 py-2 transition-all duration-300 font-bold text-[13px] flex items-center gap-1 border-r border-white/5 last:border-none ${
        isActive 
          ? 'text-accent bg-white/10 backdrop-blur-md' 
          : 'text-nav-text hover:text-accent'
      } ${className}`}
    >
      {children}
    </Link>
  );
};

const GenericPage: React.FC<{ title: string; content: string; pdfUrl?: string }> = ({ title, content, pdfUrl }) => (
  <div className="max-w-4xl mx-auto py-16 px-4">
    <h1 className="text-4xl font-black text-heading mb-8 uppercase border-b-4 border-yellow-400 inline-block tracking-tighter">{title}</h1>
    <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-2xl p-10 rounded-[40px] shadow-2xl border border-slate-200 dark:border-slate-800/50 space-y-8">
      <p className="text-slate-900 dark:text-slate-200 text-xl leading-relaxed whitespace-pre-wrap font-medium">{content}</p>
      {pdfUrl && (
        <div className="pt-8 border-t border-slate-200 dark:border-slate-800/50">
          <h3 className="text-lg font-black text-heading mb-4 uppercase tracking-tight">Attachments / PDFs</h3>
          <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 bg-red-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-red-700 transition-all shadow-md">
            View PDF Document
          </a>
        </div>
      )}
    </div>
  </div>
);

const AdmissionView: React.FC<{ schoolData: SchoolData }> = ({ schoolData }) => (
  <div className="max-w-5xl mx-auto py-16 px-4 space-y-12">
    <div className="text-center space-y-4">
      <h1 className="text-5xl md:text-7xl font-black text-heading uppercase tracking-tighter">Admission Portal</h1>
      <p className="text-accent font-black text-lg uppercase tracking-[0.3em]">Join Our Academic Community</p>
    </div>
    
    <div className="bg-white/95 dark:bg-slate-900/90 backdrop-blur-2xl p-10 md:p-16 rounded-[60px] shadow-2xl border border-slate-200 dark:border-slate-800 space-y-10">
      <div className="prose prose-xl max-w-none dark:prose-invert">
        <p className="text-slate-900 dark:text-slate-200 text-xl leading-relaxed whitespace-pre-wrap font-medium italic">
          {schoolData.admissionInfo}
        </p>
      </div>

      <div className="pt-10 border-t border-slate-100 dark:border-slate-800 flex flex-col md:flex-row items-center gap-8">
        {schoolData.isAdmissionOpen ? (
          <div className="flex-grow w-full flex flex-col md:flex-row gap-6">
            <a 
              href={schoolData.admissionFormUrl} 
              target="_blank" 
              rel="noreferrer"
              className="flex-grow py-6 bg-emerald-600 text-white rounded-[30px] font-black uppercase text-center text-sm tracking-widest shadow-2xl hover:bg-emerald-700 transition-all hover:-translate-y-1"
            >
              {schoolData.admissionButtonText || "Apply Online Now"}
            </a>
            {schoolData.admissionPdfUrl && (
              <a 
                href={schoolData.admissionPdfUrl} 
                target="_blank" 
                rel="noreferrer"
                className="px-10 py-6 bg-slate-900 text-white rounded-[30px] font-black uppercase text-center text-sm tracking-widest hover:bg-slate-800 transition-all border border-white/10"
              >
                Download Prospectus 📕
              </a>
            )}
          </div>
        ) : (
          <div className="w-full p-10 bg-red-50 dark:bg-red-900/20 rounded-[40px] border-2 border-dashed border-red-200 dark:border-red-800 text-center">
            <span className="text-4xl mb-4 block">🔒</span>
            <h3 className="text-2xl font-black text-red-600 uppercase tracking-tight">Portal Currently Closed</h3>
            <p className="text-red-400 font-bold mt-2">Applications for the current session have ended. Please contact the office for inquiries.</p>
          </div>
        )}
      </div>
    </div>
  </div>
);

const Footer: React.FC<{ schoolData: SchoolData }> = ({ schoolData }) => {
  const govtLinks = (schoolData.officeProfiles || []).filter(p => p.type === 'govt_portal');
  const footerLogoSize = Math.max(64, (schoolData.logoSize || 112) * 0.7);
  const logoShapeRadius = schoolData.logoShape === 'circle' ? '50%' : schoolData.logoShape === 'rounded' ? '25px' : '0px';

  return (
    <footer className="bg-slate-900 text-white pt-24 pb-12 mt-32 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-accent to-transparent opacity-20"></div>
      
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-12 gap-16 relative z-10">
        <div className="md:col-span-4 space-y-8">
           <div className="flex items-center gap-4">
              <div 
                className="bg-white border-2 border-white/20 shadow-xl overflow-hidden flex items-center justify-center shrink-0 transition-all"
                style={{ 
                  width: `${footerLogoSize}px`, 
                  height: `${footerLogoSize}px`,
                  borderRadius: logoShapeRadius
                }}
              >
                <img 
                  src={schoolData.logoUrl} 
                  alt="Logo" 
                  className="w-full h-full" 
                  style={{ 
                    objectFit: schoolData.logoFit || 'contain',
                    padding: `${(schoolData.logoPadding || 0) * 0.7}px`
                  }}
                />
              </div>
              <div>
                <h3 className="text-xl font-black uppercase tracking-tighter leading-none">{schoolData.schoolName}</h3>
                <p className="text-[10px] font-black text-accent uppercase tracking-[0.2em] mt-2">{schoolData.motto}</p>
              </div>
           </div>
        </div>

        <div className="md:col-span-3 space-y-8">
           <h4 className="text-sm font-black uppercase tracking-[0.3em] text-accent border-l-4 border-accent pl-4">Quick Links</h4>
           <ul className="space-y-4">
              {govtLinks.length > 0 ? govtLinks.map(link => (
                <li key={link.id}>
                  <a href={link.url} target="_blank" rel="noopener noreferrer" className="text-slate-400 hover:text-white transition-all text-sm font-bold flex items-center gap-2 group">
                    <span className="opacity-0 group-hover:opacity-100 transition-all text-accent">→</span>
                    {link.title}
                  </a>
                </li>
              )) : (
                <li className="text-slate-500 text-xs italic">Institutional Portals</li>
              )}
           </ul>
        </div>

        <div className="md:col-span-3 space-y-8">
           <h4 className="text-sm font-black uppercase tracking-[0.3em] text-accent border-l-4 border-accent pl-4">Contact</h4>
           <ul className="space-y-6">
              <li className="flex items-start gap-4">
                 <span className="text-xl opacity-40">📞</span>
                 <span className="text-sm font-black text-slate-200">{schoolData.phone}</span>
              </li>
              <li className="flex items-start gap-4">
                 <span className="text-xl opacity-40">✉️</span>
                 <span className="text-sm font-black text-slate-200 break-all">{schoolData.email}</span>
              </li>
           </ul>
        </div>
      </div>
    </footer>
  );
};

const App: React.FC = () => {
  const [schoolData, setSchoolData] = useState<SchoolData>(INITIAL_SCHOOL_DATA);
  const [isDataLoaded, setIsDataLoaded] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);

  // Auth & Session Listener
  useEffect(() => {
    const checkUser = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setIsAdmin(!!session);
    };
    checkUser();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsAdmin(!!session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Data Loading & Real-time Sync
  useEffect(() => {
    const initData = async () => {
      let loadedData = await persistence.loadCloud();
      if (!loadedData) loadedData = await persistence.loadLocal();

      if (loadedData) {
        // Safe deep merge to ensure all lists and objects are populated
        const merged = {
          ...INITIAL_SCHOOL_DATA,
          ...loadedData,
          themeConfig: { ...INITIAL_SCHOOL_DATA.themeConfig, ...(loadedData.themeConfig || {}) },
          tickerConfig: { ...INITIAL_SCHOOL_DATA.tickerConfig, ...(loadedData.tickerConfig || {}) },
          stats: { ...INITIAL_SCHOOL_DATA.stats, ...(loadedData.stats || {}) },
          // Ensure all arrays are initialized
          syllabuses: loadedData.syllabuses || [],
          classRoutines: loadedData.classRoutines || [],
          exams: loadedData.exams || [],
          results: loadedData.results || [],
          notices: loadedData.notices || [],
          newsEvents: loadedData.newsEvents || [],
          officeProfiles: loadedData.officeProfiles || []
        };
        setSchoolData(merged);
        persistence.saveLocal(merged);
      }
      setIsDataLoaded(true);
    };
    initData();

    // Setup Real-time listener
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'school_settings', filter: 'id=eq.primary' },
        (payload) => {
          if (payload.new && (payload.new as any).config) {
            console.log("Remote changes detected, syncing UI...");
            setSchoolData((payload.new as any).config as SchoolData);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  const updateSchoolData = async (newData: Partial<SchoolData>) => {
    const updated = { ...schoolData, ...newData };
    setSchoolData(updated);
    await persistence.saveCloud(updated);
    await persistence.saveLocal(updated);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsAdmin(false);
  };

  // Dynamic Styles Generator
  const dynamicStyles = `
    :root {
      --primary-text: ${schoolData?.themeConfig?.primaryTextColor || INITIAL_SCHOOL_DATA.themeConfig.primaryTextColor};
      --secondary-text: ${schoolData?.themeConfig?.secondaryTextColor || INITIAL_SCHOOL_DATA.themeConfig.secondaryTextColor};
      --heading-text: ${schoolData?.themeConfig?.headingColor || INITIAL_SCHOOL_DATA.themeConfig.headingColor};
      --nav-text: ${schoolData?.themeConfig?.navTextColor || INITIAL_SCHOOL_DATA.themeConfig.navTextColor};
      --footer-text: ${schoolData?.themeConfig?.footerTextColor || INITIAL_SCHOOL_DATA.themeConfig.footerTextColor};
      --accent-color: ${schoolData?.themeConfig?.accentColor || INITIAL_SCHOOL_DATA.themeConfig.accentColor};
    }
    .text-primary-text { color: var(--primary-text) !important; }
    .text-secondary-text { color: var(--secondary-text) !important; }
    .text-heading { color: var(--heading-text) !important; }
    .text-nav-text { color: var(--nav-text) !important; }
    .text-footer-text { color: var(--footer-text) !important; }
    .text-accent { color: var(--accent-color) !important; }
    .bg-heading { background-color: var(--heading-text) !important; }
    .bg-accent { background-color: var(--accent-color) !important; }
    .border-accent { border-color: var(--accent-color) !important; }
  `;

  if (!isDataLoaded) {
    return (
      <div className="fixed inset-0 bg-slate-900 flex items-center justify-center z-[9999]">
        <div className="text-center space-y-4">
          <div className="animate-spin w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
          <p className="text-white font-black uppercase tracking-widest text-xs">Syncing Academic Cloud...</p>
        </div>
      </div>
    );
  }

  const logoShapeRadius = schoolData.logoShape === 'circle' ? '50%' : schoolData.logoShape === 'rounded' ? '25px' : '0px';

  return (
    <HashRouter>
      <style>{dynamicStyles}</style>
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-950 transition-colors duration-500">
        <header className="bg-heading text-white py-10 shadow-lg relative overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 flex flex-col md:flex-row items-center gap-8 relative">
            <div className="shrink-0">
               <div 
                className="bg-white backdrop-blur-2xl border-4 border-white/40 overflow-hidden shadow-2xl flex items-center justify-center transition-all duration-500"
                style={{ 
                  width: `${schoolData.logoSize || 112}px`, 
                  height: `${schoolData.logoSize || 112}px`,
                  borderRadius: logoShapeRadius
                }}
               >
                 <img src={schoolData.logoUrl} alt="Logo" className="w-full h-full" style={{ objectFit: schoolData.logoFit || 'contain', padding: `${schoolData.logoPadding || 0}px` }} />
               </div>
            </div>
            <div className="text-center md:text-left flex-grow">
               <h1 className="text-3xl md:text-5xl font-black uppercase tracking-tight leading-tight">{schoolData.schoolName}</h1>
               <p className="text-lg font-bold opacity-80 mt-1 uppercase tracking-widest">{schoolData.motto}</p>
            </div>
            {isAdmin && (
              <div className="flex gap-3">
                <Link to="/admin" className="bg-white/20 px-6 py-2 rounded-xl font-black text-xs uppercase">Admin</Link>
                <button onClick={handleLogout} className="bg-red-500/40 px-6 py-2 rounded-xl font-black text-xs uppercase">Logout</button>
              </div>
            )}
          </div>
        </header>

        <nav className="bg-slate-900/95 sticky top-0 z-[100] border-y border-white/5">
          <div className="max-w-7xl mx-auto px-4 flex flex-wrap justify-center md:justify-start">
             <NavLink to="/">Home</NavLink>
             <NavLink to="/about">About</NavLink>
             <NavLink to="/administration">Administration</NavLink>
             <NavLink to="/teachers">Teachers</NavLink>
             <NavLink to="/academics">Academics</NavLink>
             <NavLink to="/admission">Admission</NavLink>
             <NavLink to="/office-profiles">Office</NavLink>
             {!isAdmin && <NavLink to="/login">Login</NavLink>}
             <NavLink to="/corner" className="text-white bg-blue-600/40">Student Hub</NavLink>
          </div>
        </nav>

        <main className="flex-grow">
          <Routes>
            <Route path="/" element={<Home schoolData={schoolData} />} />
            <Route path="/about" element={<GenericPage title="About Us" content={schoolData.aboutContent} pdfUrl={schoolData.aboutPdfUrl} />} />
            <Route path="/administration" element={<AdministrationView schoolData={schoolData} />} />
            <Route path="/teachers" element={<FacultyView schoolData={schoolData} />} />
            <Route path="/academics" element={<AcademicsView schoolData={schoolData} />} />
            <Route path="/admission" element={<AdmissionView schoolData={schoolData} />} />
            <Route path="/corner" element={<StudentView schoolData={schoolData} />} />
            <Route path="/office-profiles" element={<OfficeProfilesPublic schoolData={schoolData} />} />
            <Route path="/login" element={isAdmin ? <Navigate to="/admin" /> : <Login schoolData={schoolData} updateSchoolData={updateSchoolData} />} />
            <Route path="/admin" element={isAdmin ? <AdminDashboard schoolData={schoolData} updateSchoolData={updateSchoolData} /> : <Navigate to="/login" />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>

        <Footer schoolData={schoolData} />
      </div>
    </HashRouter>
  );
};

export default App;

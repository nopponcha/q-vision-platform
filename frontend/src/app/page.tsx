"use client";
import { useEffect, useState, useMemo, useRef } from "react";
import { 
  Card, Title, Badge, Table, TableHead, TableRow, 
  TableHeaderCell, TableBody, TableCell, Text, Metric, Grid, Flex 
} from "@tremor/react";
import { 
  Activity, Beaker, CheckCircle2, AlertCircle, 
  ChevronRight, CalendarDays, Box, Clock, RefreshCcw
} from "lucide-react";
import { useTheme } from "next-themes";

export default function Dashboard() {
  const [activeProject, setActiveProject] = useState("E-Commerce");
  const [activeSprint, setActiveSprint] = useState(""); 
  const [activeFeature, setActiveFeature] = useState(""); 
  const [allReports, setAllReports] = useState([]); 
  const [featureHistory, setFeatureHistory] = useState([]); 
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  
  // สำหรับ Auto-Sync
  const [lastUpdated, setLastUpdated] = useState(new Date());

  const projects = ["E-Commerce", "Mobile-App"];

  // --- ฟังก์ชันจัดการเวลา (24H & THAI TIMEZONE) ---
  const formatThaiTime = (dateStr: string) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Bangkok',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(d).replace(',', '');
  };

  // 1. ฟังก์ชันดึงข้อมูลหลัก
  const fetchData = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch(`http://localhost:3000/api/v1/quality-reports/${activeProject}`, {
        cache: 'no-store' 
      });
      const data = await res.json();
      setAllReports(data);
      setLastUpdated(new Date());
      
      const sprints = Array.from(new Set(data.map((r: any) => r.sprintName))).filter(Boolean) as string[];
      if (sprints.length > 0 && !activeSprint) setActiveSprint(sprints[0]);
    } catch (e) { 
      console.error("Fetch Error:", e); 
    } finally {
      setTimeout(() => setIsSyncing(false), 500); // หน่วงเวลาไอคอนหมุนนิดหน่อยให้ดูสวยงาม
    }
  };

  // 2. ฟังก์ชันดึงข้อมูลประวัติ
  const fetchHistory = async () => {
    if (!activeProject || !activeSprint || !activeFeature) return;
    try {
      const res = await fetch(`http://localhost:3000/api/v1/quality-reports/${activeProject}/${activeSprint}/${activeFeature}/history`, {
        cache: 'no-store'
      });
      const data = await res.json();
      setFeatureHistory(data);
    } catch (e) { 
      console.error("History Fetch Error:", e); 
    }
  };

  // --- [NEW] ระบบ Auto-Sync ทุกๆ 30 วินาที ---
  useEffect(() => {
    const interval = setInterval(() => {
      fetchData();
      if (activeFeature) fetchHistory();
    }, 30000); // 30000ms = 30 วินาที

    return () => clearInterval(interval); // ล้าง interval เมื่อปิดหน้าจอ
  }, [activeProject, activeSprint, activeFeature]);

  useEffect(() => { setMounted(true); fetchData(); }, [activeProject]);
  useEffect(() => { fetchHistory(); }, [activeFeature, activeSprint]);

  const availableFeatures = useMemo(() => {
    return Array.from(new Set(allReports.filter((r: any) => r.sprintName === activeSprint).map((r: any) => r.featureName))).filter(Boolean) as string[];
  }, [allReports, activeSprint]);

  if (!mounted) return null;

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 font-sans text-slate-900 dark:text-slate-100">
      
      {/* --- SIDEBAR --- */}
      <aside className="w-72 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-5 hidden md:block overflow-y-auto shadow-xl">
        <div className="flex items-center gap-3 mb-10 text-indigo-600 dark:text-indigo-400">
          <Activity size={28} />
          <span className="text-xl font-bold tracking-tight">Q-Vision PRO</span>
        </div>
        
        <nav className="space-y-4">
          {projects.map(p => (
            <div key={p} className="space-y-1">
              <button 
                onClick={() => {setActiveProject(p); setActiveSprint(""); setActiveFeature("");}}
                className={`w-full flex items-center p-3 rounded-xl text-sm transition-all ${activeProject === p ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-bold" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"}`}
              >
                <Beaker size={18} className="mr-2"/> {p}
              </button>

              {activeProject === p && (
                <div className="ml-4 border-l-2 border-slate-100 dark:border-slate-800 pl-3 mt-2 space-y-4">
                  {Array.from(new Set(allReports.map(r => r.sprintName))).map(s => (
                    <div key={s}>
                      <button onClick={() => {setActiveSprint(s); setActiveFeature("");}} className={`flex items-center text-xs mb-2 transition-colors ${activeSprint === s ? "text-indigo-500 font-bold" : "text-slate-400 hover:text-slate-600"}`}>
                        <CalendarDays size={14} className="mr-1"/> {s}
                      </button>
                      
                      {activeSprint === s && (
                        <div className="ml-4 space-y-1 animate-in slide-in-from-left-2 duration-300">
                          {availableFeatures.map(f => (
                            <button 
                              key={f} 
                              onClick={() => setActiveFeature(f)} 
                              className={`w-full text-left text-[11px] p-2 rounded-lg transition-all ${activeFeature === f ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/40" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400"}`}
                            >
                              {f}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>
      </aside>

      {/* --- MAIN CONTENT --- */}
      <main className="flex-1 p-8 overflow-y-auto">
        <header className="flex justify-between items-start mb-10">
          <div>
            <Flex justifyContent="start" className="gap-2 text-[10px] text-slate-400 mb-2 uppercase tracking-[0.2em] font-bold">
              <span>{activeProject}</span> <ChevronRight size={12}/> <span>{activeSprint}</span> 
              {activeFeature && <><ChevronRight size={12}/> <span className="text-indigo-500">{activeFeature}</span></>}
            </Flex>
            <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">Feature <span className="text-indigo-600 font-outline-2">Insight</span></h1>
          </div>
          
          <div className="flex items-center gap-4">
            {/* แสดงเวลาที่อัปเดตล่าสุด */}
            <div className="text-right hidden sm:block">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Last Sync</p>
              <p className="text-xs font-mono text-indigo-500">{lastUpdated.toLocaleTimeString('en-GB')}</p>
            </div>

            <button 
              onClick={() => { fetchData(); fetchHistory(); }} 
              className={`p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm transition-all hover:scale-105 active:scale-95 ${isSyncing ? "text-indigo-500" : "text-slate-400"}`}
            >
               <RefreshCcw size={20} className={isSyncing ? "animate-spin" : ""} />
            </button>

            <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm transition-all hover:scale-105 active:scale-95">
               <Clock size={20} className={theme === "dark" ? "text-indigo-400" : "text-indigo-600"} />
            </button>
          </div>
        </header>

        {activeFeature ? (
          <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
            {/* --- TREND BAR CHART --- */}
            <Card className="dark:bg-slate-900 border-none ring-1 ring-slate-200 dark:ring-slate-800 p-8 rounded-[2rem] shadow-sm relative overflow-hidden">
              {/* ตกแต่งพื้นหลังเล็กน้อย */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full -mr-16 -mt-16 blur-3xl"></div>
              
              <Flex>
                <Title className="dark:text-white flex items-center gap-3 font-bold uppercase tracking-tight">
                  <Activity size={20} className="text-indigo-500"/> Stability Trend (10 History)
                </Title>
                <Badge color="indigo" variant="soft" className="rounded-full px-4 text-[10px] animate-pulse">LIVE AUTO-SYNC</Badge>
              </Flex>
              <div className="flex items-end gap-4 h-40 mt-10 px-4">
                {featureHistory.slice().reverse().map((h, i) => {
                  const successRate = (h.passed / (h.passed + h.failed)) * 100;
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-4 group relative">
                      <div 
                        className={`w-full rounded-xl transition-all duration-500 group-hover:scale-x-110 ${h.status === 'PASSED' ? 'bg-gradient-to-t from-emerald-600 to-emerald-400 shadow-lg' : 'bg-gradient-to-t from-rose-600 to-rose-400 shadow-lg'}`} 
                        style={{ height: `${successRate || 10}%`, minHeight: '30px' }}
                      >
                        <div className="opacity-0 group-hover:opacity-100 bg-slate-900 text-white text-[10px] p-2 rounded absolute -top-10 left-1/2 -translate-x-1/2 whitespace-nowrap z-20 shadow-2xl border border-slate-700">
                          P: {h.passed} | F: {h.failed}
                        </div>
                      </div>
                      <span className="text-[10px] text-slate-500 font-mono font-bold rotate-45 mt-4">
                        {formatThaiTime(h.createdAt).split(' ')[1]?.substring(0, 5)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </Card>

            {/* --- LOG TABLE --- */}
            <Card className="dark:bg-slate-900 border-none ring-1 ring-slate-200 dark:ring-slate-800 p-0 overflow-hidden rounded-[2rem] shadow-2xl">
              <div className="p-8 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20 flex justify-between items-center">
                <Title className="dark:text-white font-bold tracking-wide">Execution History Log</Title>
                <Text className="text-[10px] font-mono text-slate-500 uppercase">Showing last {featureHistory.length} executions</Text>
              </div>
              <Table>
                <TableHead className="bg-slate-50 dark:bg-slate-800/40">
                  <TableRow>
                    <TableHeaderCell className="dark:text-slate-200 pl-8">Execution Time</TableHeaderCell>
                    <TableHeaderCell className="dark:text-slate-200">Status</TableHeaderCell>
                    <TableHeaderCell className="dark:text-slate-200 text-center">Passed</TableHeaderCell>
                    <TableHeaderCell className="dark:text-slate-200 text-center">Failed</TableHeaderCell>
                    <TableHeaderCell className="dark:text-slate-200 text-right pr-8">Duration</TableHeaderCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {featureHistory.map((h) => (
                    <TableRow key={h.id} className="hover:bg-indigo-500/5 transition-colors group">
                      <TableCell className="dark:text-slate-300 font-mono text-sm pl-8 py-5">
                        {formatThaiTime(h.createdAt)}
                      </TableCell>
                      <TableCell>
                        <Badge color={h.status === 'PASSED' ? 'emerald' : 'rose'} variant="soft" className="font-bold text-[10px] px-3 py-1 rounded-full uppercase">
                          {h.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center text-emerald-500 font-bold font-mono text-xl">{h.passed}</TableCell>
                      <TableCell className="text-center text-rose-500 font-bold font-mono text-xl">{h.failed}</TableCell>
                      <TableCell className="dark:text-slate-400 text-right pr-8 font-mono">{h.duration.toFixed(2)}s</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </div>
        ) : (
          <div className="h-[60vh] flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[3rem] opacity-60">
            <div className="p-8 bg-indigo-500/10 rounded-full mb-6 animate-pulse">
              <Box size={60} className="text-indigo-500" />
            </div>
            <Title className="text-slate-400 font-medium italic dark:text-slate-500">Please select a feature from the sidebar</Title>
            <Text className="text-slate-400 mt-2 text-sm uppercase tracking-widest font-bold text-[10px]">Real-time dashboard • 24H Format</Text>
          </div>
        )}
      </main>
    </div>
  );
}
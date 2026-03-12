"use client";
import { useEffect, useState, useMemo } from "react";
import { 
  Card, Title, Badge, Table, TableHead, TableRow, 
  TableHeaderCell, TableBody, TableCell, Text, Metric, Grid, Flex, TextInput
} from "@tremor/react";
import { 
  Activity, Beaker, CheckCircle2, AlertCircle, 
  ChevronRight, CalendarDays, Box, Clock, RefreshCcw, Search, Filter, Timer, ShieldCheck, Zap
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
  const [lastUpdated, setLastUpdated] = useState(new Date());

  // MVP2 State: ค้นหาและกรอง
  const [searchTerm, setSearchTerm] = useState("");
  const [showOnlyFailed, setShowOnlyFailed] = useState(false);

  const projects = ["E-Commerce", "Mobile-App"];

  const formatThaiTime = (dateStr: string) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    return new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Bangkok',
      year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit',
      hour12: false,
    }).format(d).replace(',', '');
  };

  const fetchData = async () => {
    setIsSyncing(true);
    try {
      const res = await fetch(`http://localhost:3000/api/v1/quality-reports/${activeProject}`, { cache: 'no-store' });
      const data = await res.json();
      setAllReports(data);
      setLastUpdated(new Date());
      const sprints = Array.from(new Set(data.map((r: any) => r.sprintName))).filter(Boolean) as string[];
      if (sprints.length > 0 && !activeSprint) setActiveSprint(sprints[0]);
    } catch (e) { console.error("Fetch Error:", e); } finally {
      setTimeout(() => setIsSyncing(false), 500);
    }
  };

  const fetchHistory = async () => {
    if (!activeProject || !activeSprint || !activeFeature) return;
    try {
      const res = await fetch(`http://localhost:3000/api/v1/quality-reports/${activeProject}/${activeSprint}/${activeFeature}/history`, { cache: 'no-store' });
      const data = await res.json();
      setFeatureHistory(data);
    } catch (e) { console.error("History Fetch Error:", e); }
  };

  // --- LOGIC: Grouping & Summary Statistics ---
  const summaryStats = useMemo(() => {
    const sprintReports = allReports.filter((r: any) => r.sprintName === activeSprint);
    const latestMap = new Map();
    // ยุบรวมชื่อ Feature และเก็บตัวล่าสุดไว้
    [...sprintReports].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime())
      .forEach(r => latestMap.set(r.featureName, r));
    
    const latests = Array.from(latestMap.values());
    const total = latests.length;
    const failed = latests.filter(r => r.status === 'FAILED').length;
    const successRate = total > 0 ? (((total - failed) / total) * 100).toFixed(1) : "0";
    const avgDur = total > 0 ? (latests.reduce((acc, r) => acc + r.duration, 0) / total).toFixed(2) : "0";
    
    return { total, failed, successRate, avgDur, latests };
  }, [allReports, activeSprint]);

  // --- LOGIC: Filtered Features for Sidebar ---
  const filteredFeatures = useMemo(() => {
    return summaryStats.latests
      .filter((f: any) => f.featureName.toLowerCase().includes(searchTerm.toLowerCase()))
      .filter((f: any) => !showOnlyFailed || f.status === 'FAILED')
      .map((f: any) => ({ name: f.featureName, status: f.status }));
  }, [summaryStats.latests, searchTerm, showOnlyFailed]);

  useEffect(() => {
    const interval = setInterval(() => { fetchData(); if (activeFeature) fetchHistory(); }, 30000);
    return () => clearInterval(interval);
  }, [activeProject, activeSprint, activeFeature]);

  useEffect(() => { setMounted(true); fetchData(); }, [activeProject]);
  useEffect(() => { fetchHistory(); }, [activeFeature, activeSprint]);

  if (!mounted) return null;

  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 font-sans text-slate-900 dark:text-slate-100">
      
      {/* --- SIDEBAR --- */}
      <aside className="w-80 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 p-5 hidden md:block overflow-y-auto shadow-xl shrink-0">
        <div className="flex items-center gap-3 mb-8 text-indigo-600 dark:text-indigo-400">
          <Activity size={28} />
          <span className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">Q-Vision PRO</span>
        </div>

        {/* Search & Status Filter */}
        <div className="mb-6 space-y-2">
          <TextInput 
            icon={Search} 
            placeholder="Search API / Feature..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="rounded-xl border-none bg-slate-100 dark:bg-slate-800"
          />
          <button 
            onClick={() => setShowOnlyFailed(!showOnlyFailed)}
            className={`w-full flex items-center justify-center gap-2 p-2 rounded-lg text-[10px] font-bold transition-all border ${showOnlyFailed ? "bg-rose-500 border-rose-500 text-white shadow-lg shadow-rose-500/20" : "border-slate-200 dark:border-slate-700 text-slate-400"}`}
          >
            <Filter size={12} /> {showOnlyFailed ? "SHOWING ONLY FAILED" : "FILTER BY FAILED"}
          </button>
        </div>
        
        <nav className="space-y-4">
          {projects.map(p => (
            <div key={p} className="space-y-1">
              <button 
                onClick={() => {setActiveProject(p); setActiveSprint(""); setActiveFeature(""); setSearchTerm("");}}
                className={`w-full flex items-center p-3 rounded-xl text-sm transition-all ${activeProject === p ? "bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 font-bold" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"}`}
              >
                <Beaker size={18} className="mr-2"/> {p}
              </button>

              {activeProject === p && (
                <div className="ml-4 border-l-2 border-slate-100 dark:border-slate-800 pl-3 mt-2 space-y-4">
                  {Array.from(new Set(allReports.map((r: any) => r.sprintName))).map(s => (
                    <div key={s}>
                      <button onClick={() => {setActiveSprint(s); setActiveFeature("");}} className={`flex items-center text-xs mb-2 transition-colors ${activeSprint === s ? "text-indigo-500 font-bold" : "text-slate-400 hover:text-slate-600"}`}>
                        <CalendarDays size={14} className="mr-1"/> {s}
                      </button>
                      
                      {activeSprint === s && (
                        <div className="ml-4 space-y-1 animate-in slide-in-from-left-2 duration-300">
                          {filteredFeatures.length > 0 ? filteredFeatures.map(f => (
                            <button 
                              key={f.name} 
                              onClick={() => setActiveFeature(f.name)} 
                              className={`w-full text-left text-[11px] p-2 rounded-lg transition-all flex items-center justify-between ${activeFeature === f.name ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/40" : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 dark:text-slate-400"}`}
                            >
                              <span className="truncate mr-2">{f.name}</span>
                              <div className={`w-1.5 h-1.5 rounded-full ${f.status === 'PASSED' ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                            </button>
                          )) : <Text className="text-[10px] text-slate-400 italic py-2">No matching features</Text>}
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
        <header className="flex justify-between items-start mb-8">
          <div>
            {/* --- CLICKABLE BREADCRUMBS --- */}
            <Flex justifyContent="start" className="gap-2 text-[10px] text-slate-400 mb-2 uppercase tracking-[0.2em] font-bold">
              <button onClick={() => { setActiveSprint(""); setActiveFeature(""); }} className="hover:text-indigo-500 transition-colors uppercase">
                {activeProject}
              </button>
              {activeSprint && (
                <>
                  <ChevronRight size={12}/> 
                  <button onClick={() => setActiveFeature("")} className={`hover:text-indigo-500 transition-colors uppercase ${!activeFeature ? "text-slate-600 dark:text-slate-300" : ""}`}>
                    {activeSprint}
                  </button>
                </>
              )}
              {activeFeature && (
                <>
                  <ChevronRight size={12}/> 
                  <span className="text-indigo-500 uppercase">{activeFeature}</span>
                </>
              )}
            </Flex>
            <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">Quality <span className="text-indigo-600">Dashboard</span></h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Auto-Sync</p>
              <p className="text-xs font-mono text-indigo-500">{lastUpdated.toLocaleTimeString('en-GB')}</p>
            </div>
            <button onClick={() => { fetchData(); fetchHistory(); }} className={`p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm transition-all hover:scale-105 ${isSyncing ? "text-indigo-500" : "text-slate-400"}`}>
               <RefreshCcw size={20} className={isSyncing ? "animate-spin" : ""} />
            </button>
            <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")} className="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-sm transition-all hover:scale-105">
               <Clock size={20} className="text-indigo-600 dark:text-indigo-400" />
            </button>
          </div>
        </header>

        {/* --- KPI SUMMARY CARDS --- */}
        <Grid numItemsSm={2} numItemsLg={4} className="gap-6 mb-10 animate-in fade-in slide-in-from-top-4 duration-700">
          <Card decoration="top" decorationColor="indigo" className="dark:bg-slate-900 border-none shadow-lg py-5">
            <Text className="text-[10px] uppercase font-bold tracking-widest text-slate-400 mb-1">Total Unique Features</Text>
            <Flex justifyContent="start" alignItems="baseline" className="gap-2">
              <Metric className="dark:text-white font-black">{summaryStats.total}</Metric>
              <Zap size={18} className="text-indigo-500"/>
            </Flex>
          </Card>
          <Card decoration="top" decorationColor="emerald" className="dark:bg-slate-900 border-none shadow-lg py-5">
            <Text className="text-[10px] uppercase font-bold tracking-widest text-slate-400 mb-1">Sprint Stability</Text>
            <Flex justifyContent="start" alignItems="baseline" className="gap-2">
              <Metric className="text-emerald-500 font-black">{summaryStats.successRate}%</Metric>
              <ShieldCheck size={18} className="text-emerald-500"/>
            </Flex>
          </Card>
          <Card decoration="top" decorationColor="rose" className="dark:bg-slate-900 border-none shadow-lg py-5">
            <Text className="text-[10px] uppercase font-bold tracking-widest text-slate-400 mb-1">Current Fails</Text>
            <Flex justifyContent="start" alignItems="baseline" className="gap-2">
              <Metric className="text-rose-500 font-black">{summaryStats.failed}</Metric>
              <AlertCircle size={18} className={summaryStats.failed > 0 ? "text-rose-500 animate-pulse" : "text-slate-300"}/>
            </Flex>
          </Card>
          <Card decoration="top" decorationColor="amber" className="dark:bg-slate-900 border-none shadow-lg py-5">
            <Text className="text-[10px] uppercase font-bold tracking-widest text-slate-400 mb-1">Avg. Run Time</Text>
            <Flex justifyContent="start" alignItems="baseline" className="gap-2">
              <Metric className="dark:text-white font-black">{summaryStats.avgDur}s</Metric>
              <Timer size={18} className="text-amber-500"/>
            </Flex>
          </Card>
        </Grid>

        {activeFeature ? (
          <div className="space-y-8 animate-in fade-in zoom-in-95 duration-500">
            {/* --- TREND CHART --- */}
            <Card className="dark:bg-slate-900 border-none ring-1 ring-slate-200 dark:ring-slate-800 p-8 rounded-[2rem] shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 rounded-full -mr-16 -mt-16 blur-3xl"></div>
              <Flex>
                <Title className="dark:text-white flex items-center gap-3 font-bold uppercase tracking-tight">
                  <Activity size={20} className="text-indigo-500"/> History Trend: {activeFeature}
                </Title>
                <Badge color="indigo" variant="soft" className="rounded-full px-4 text-[10px]">LAST 10 RUNS</Badge>
              </Flex>
              <div className="flex items-end gap-4 h-44 mt-10 px-4">
                {featureHistory.slice(0, 10).reverse().map((h: any, i) => {
                  const successRate = (h.passed / (h.passed + h.failed)) * 100;
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-4 group relative">
                      <div 
                        className={`w-full rounded-xl transition-all duration-500 group-hover:scale-x-110 ${h.status === 'PASSED' ? 'bg-gradient-to-t from-emerald-600 to-emerald-400 shadow-lg' : 'bg-gradient-to-t from-rose-600 to-rose-400 shadow-lg'}`} 
                        style={{ height: `${successRate || 10}%`, minHeight: '35px' }}
                      />
                      <span className="text-[10px] text-slate-500 font-mono font-bold rotate-45 mt-5">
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
                <Title className="dark:text-white font-bold tracking-wide">Detailed Execution Log</Title>
                <Badge color="slate" variant="soft" className="text-[10px] font-mono">{featureHistory.length} ENTRIES</Badge>
              </div>
              <Table>
                <TableHead className="bg-slate-50 dark:bg-slate-800/40">
                  <TableRow>
                    <TableHeaderCell className="dark:text-slate-200 pl-8">Time (Bangkok)</TableHeaderCell>
                    <TableHeaderCell className="dark:text-slate-200">Status</TableHeaderCell>
                    <TableHeaderCell className="dark:text-slate-200 text-center">Passed</TableHeaderCell>
                    <TableHeaderCell className="dark:text-slate-200 text-center">Failed</TableHeaderCell>
                    <TableHeaderCell className="dark:text-slate-200 text-right pr-8">Duration</TableHeaderCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {featureHistory.map((h: any) => (
                    <TableRow key={h.id} className="hover:bg-indigo-500/5 transition-colors group">
                      <TableCell className="dark:text-slate-300 font-mono text-sm pl-8 py-5">{formatThaiTime(h.createdAt)}</TableCell>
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
          /* --- SPRINT OVERVIEW / EMPTY STATE --- */
          <div className="space-y-6">
             <div className="h-[45vh] flex flex-col items-center justify-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-[3rem] opacity-60 bg-white/50 dark:bg-slate-900/50">
                <div className="p-10 bg-indigo-500/10 rounded-full mb-6 text-indigo-500">
                  <Box size={70} />
                </div>
                <Title className="text-slate-500 font-bold dark:text-slate-400">Select an API from the sidebar</Title>
                <Text className="text-slate-400 mt-2 text-xs uppercase tracking-[0.3em] font-bold">Showing overview for {activeSprint}</Text>
              </div>
          </div>
        )}
      </main>
    </div>
  );
}
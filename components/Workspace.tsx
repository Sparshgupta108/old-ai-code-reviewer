"use client";
import dynamic from "next/dynamic";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";
import { Activity, ArrowDownRight, ArrowRight, ArrowUpRight, BookOpen, Braces, Bug, Check, ChevronDown, CircleHelp, Clock3, Code2, Command, ExternalLink, FileCode2, Filter, Github, GraduationCap, Layers3, LoaderCircle, Menu, Play, Search, ShieldCheck, Sparkles, Terminal, WandSparkles, X, Zap } from "lucide-react";
import type { RootState, AppDispatch } from "@/lib/store";
import { addTestCase, removeTestCase, resetCode, setCode, setLanguage, setReviewType, updateTestCase, type Language } from "@/lib/features/workspaceSlice";
import { categories, resources } from "@/data/learning";

const Editor = dynamic(() => import("@monaco-editor/react"), { ssr: false, loading: () => <div className="editor-loading">Loading editor…</div> });
type Tab = "Overview" | "Code Studio" | "Learning Hub" | "Documentation";
type RunResult = { id: number; passed: boolean; stdout: string; stderr: string; compileOutput: string; message: string };
type Execution = { results: RunResult[]; summary: { total: number; passed: number; failed: number } };
const navItems: { label: Tab; icon: typeof Layers3 }[] = [
 { label: "Overview", icon: Layers3 }, { label: "Code Studio", icon: Code2 }, { label: "Learning Hub", icon: GraduationCap }, { label: "Documentation", icon: BookOpen }
];
const languageNames: Record<Language, string> = { javascript: "JavaScript", python: "Python", java: "Java", cpp: "C++" };

export default function Workspace() {
 const dispatch = useDispatch<AppDispatch>();
 const { code, language, reviewType, testCases } = useSelector((state: RootState) => state.workspace);
 const [tab, setTab] = useState<Tab>("Overview");
 const [mobileNav, setMobileNav] = useState(false);
 const [review, setReview] = useState("");
 const [reviewError, setReviewError] = useState("");
 const [reviewLoading, setReviewLoading] = useState(false);
 const [execution, setExecution] = useState<Execution | null>(null);
 const [executionError, setExecutionError] = useState("");
 const [running, setRunning] = useState(false);
 const [query, setQuery] = useState("");
 const [category, setCategory] = useState("All");
 const [saved, setSaved] = useState<string[]>([]);
 const [completed, setCompleted] = useState<string[]>([]);
 const [toast, setToast] = useState("");
 const filteredResources = useMemo(() => resources.filter(item =>
  (category === "All" || item.category === category) &&
  (item.title + " " + item.description + " " + item.category).toLowerCase().includes(query.toLowerCase())
 ), [category, query]);
 const notify = (message: string) => { setToast(message); window.setTimeout(() => setToast(""), 2600); };
 const submitReview = async () => {
  if (!code.trim() || reviewLoading) return;
  setReviewLoading(true); setReviewError(""); setReview("");
  try {
   const response = await fetch("/api/review", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, language, reviewType }) });
   const data = await response.json();
   if (!response.ok) throw new Error(data.error || "Review failed.");
   setReview(data.review || "No review returned.");
  } catch (error) { setReviewError(error instanceof Error ? error.message : "Unable to reach the AI reviewer."); }
  finally { setReviewLoading(false); }
 };
 const runTests = async () => {
  if (!code.trim() || running) return;
  setRunning(true); setExecution(null); setExecutionError("");
  try {
   const response = await fetch("/api/execute", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ code, language, testCases }) });
   const data = await response.json();
   if (!response.ok) throw new Error(data.error || "Execution failed.");
   setExecution(data);
  } catch (error) { setExecutionError(error instanceof Error ? error.message : "Runner unavailable."); }
  finally { setRunning(false); }
 };
 const copyReview = async () => { if (!review) return; await navigator.clipboard.writeText(review); notify("Review copied to clipboard."); };
 const changeTab = (next: Tab) => { setTab(next); setMobileNav(false); };
 const title = tab === "Overview" ? "Your developer workspace" : tab;

 return <div className="app-shell">
  <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
   <a className="brand" href="#" onClick={() => changeTab("Overview")}><span className="brand-mark"><Braces size={21}/></span><span>dev<span className="brand-light">collab</span></span><span className="brand-ai">AI</span></a>
   <div className="side-caption">WORKSPACE</div>
   <nav className="side-nav">{navItems.map(item => { const Icon = item.icon; return <button key={item.label} onClick={() => changeTab(item.label)} className={`nav-link ${tab === item.label ? "active" : ""}`}><Icon size={17}/>{item.label}{tab === item.label && <span className="nav-dot"/>}</button>; })}</nav>
   <div className="side-divider"/>
   <div className="side-caption">QUICK ACCESS</div>
   <button className="nav-link" onClick={() => { changeTab("Code Studio"); document.getElementById("editor-panel")?.scrollIntoView({ behavior: "smooth" }); }}><Terminal size={17}/>Run code</button>
   <button className="nav-link" onClick={() => changeTab("Learning Hub")}><GraduationCap size={17}/>DSA roadmap</button>
   <div className="sidebar-promo"><div className="promo-orb"><Sparkles size={18}/></div><b>Make every commit count.</b><p>Write, review, test and learn — all in one workspace.</p><button onClick={() => changeTab("Learning Hub")}>Explore learning <ArrowUpRight size={14}/></button></div>
   <div className="sidebar-bottom"><a className="github-link" href="https://github.com/Sparshgupta108/old-ai-code-reviewer" target="_blank" rel="noreferrer"><Github size={15}/> GitHub repository <ExternalLink size={13}/></a><div className="profile-row"><div className="profile-avatar">S</div><div><b>Developer workspace</b><span>Personal edition</span></div><span className="online-dot"/></div></div>
  </aside>
  {mobileNav && <button className="mobile-backdrop" onClick={() => setMobileNav(false)} aria-label="Close navigation"/>}
  <main className="main-area">
   <header className="topbar"><button className="mobile-menu icon-btn" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle menu"><Menu size={19}/></button><div className="crumbs"><span>DevCollab</span><span>/</span><b>{tab}</b></div><div className="topbar-right"><span className="status-pill"><i/> Workspace ready</span><span className="top-divider"/><a className="icon-btn" href="https://nextjs.org/docs" target="_blank" rel="noreferrer" aria-label="Help and docs"><CircleHelp size={17}/></a><div className="top-avatar">S</div></div></header>
   <div className="page-content">
    <AnimatePresence mode="wait">
     {tab === "Overview" && <motion.div key="overview" className="page-stack" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:.2}}>
      <section className="hero-panel"><div className="hero-copy"><div className="eyebrow"><span/> YOUR AI-POWERED DEVELOPER WORKSPACE</div><h1>Build better.<br/><em>Ship smarter.</em></h1><p>One calm, focused space to write code, catch bugs, sharpen your skills and keep moving forward.</p><div className="hero-actions"><button className="btn-primary" onClick={() => changeTab("Code Studio")}><Code2 size={16}/> Open Code Studio <ArrowRight size={15}/></button><button className="btn-quiet" onClick={() => changeTab("Learning Hub")}>Explore learning paths <ArrowUpRight size={15}/></button></div><div className="hero-proof"><span><Check size={13}/> AI-assisted reviews</span><span><Check size={13}/> Sandbox execution</span><span><Check size={13}/> Curated resources</span></div></div><div className="hero-art"><div className="art-ring ring-a"/><div className="art-ring ring-b"/><div className="art-core"><Braces size={39}/></div><span className="float-chip chip-one"><Sparkles size={14}/> AI review</span><span className="float-chip chip-two"><Terminal size={14}/> Run tests</span><span className="float-chip chip-three"><GraduationCap size={14}/> Keep learning</span></div></section>
      <section className="stats-grid"><div className="stat-card"><span className="stat-icon purple"><Code2 size={17}/></span><small>SUPPORTED LANGUAGES</small><strong>04 <i>languages</i></strong><span>JavaScript · Python · Java · C++</span></div><div className="stat-card"><span className="stat-icon blue"><Sparkles size={17}/></span><small>AI REVIEW ENGINE</small><strong>Gemini <i>2.5 Flash</i></strong><span>Structured, learning-first feedback</span></div><div className="stat-card"><span className="stat-icon green"><ShieldCheck size={17}/></span><small>TEST LAB</small><strong>05 <i>test cases</i></strong><span>Custom input and expected output</span></div><div className="stat-card"><span className="stat-icon amber"><BookOpen size={17}/></span><small>LEARNING LIBRARY</small><strong>18 <i>resources</i></strong><span>Docs, tutorials and practice</span></div></section>
      <div className="section-title-row"><div><span className="section-eyebrow">GET INTO THE FLOW</span><h2>Your workspace</h2><p>Pick up where you want to make progress.</p></div></div>
      <section className="action-grid"><button className="action-card" onClick={() => changeTab("Code Studio")}><span className="action-icon purple"><Code2 size={20}/></span><span className="action-meta">01 · BUILD</span><b>Code Studio</b><p>Write in a familiar editor, run programs and validate your logic with test cases.</p><span className="action-cta">Open editor <ArrowRight size={15}/></span></button><button className="action-card" onClick={() => changeTab("Learning Hub")}><span className="action-icon blue"><GraduationCap size={20}/></span><span className="action-meta">02 · LEARN</span><b>Learning Hub</b><p>Follow topic paths and discover tutorials for frontend, backend, DSA and CS fundamentals.</p><span className="action-cta">Browse resources <ArrowRight size={15}/></span></button><button className="action-card" onClick={() => changeTab("Documentation")}><span className="action-icon green"><BookOpen size={20}/></span><span className="action-meta">03 · EXPLORE</span><b>Documentation</b><p>Reach trusted official references without losing your learning context.</p><span className="action-cta">Open library <ArrowRight size={15}/></span></button></section>
      <section className="bottom-note"><div className="note-symbol"><Zap size={18}/></div><div><b>A practical habit: review, test, then refactor.</b><p>Use AI as a pair-programming aid — understand every suggestion before you apply it.</p></div><button onClick={() => changeTab("Code Studio")}>Start a session <ArrowUpRight size={15}/></button></section>
     </motion.div>}
     {tab === "Code Studio" && <motion.div key="studio" className="page-stack" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}}>
      <section className="page-intro"><div><span className="section-eyebrow">DEVELOPER WORKBENCH</span><h1>Code Studio</h1><p>Write, review, execute and validate your solution — without switching tabs.</p></div><span className="live-badge"><i/> SANDBOX CONNECTED</span></section>
      <div className="studio-grid">
       <section className="panel editor-panel" id="editor-panel"><div className="panel-head"><div className="panel-title"><span className="panel-icon purple"><Code2 size={17}/></span><div><h3>Code editor</h3><p>Monaco editor · VS Code experience</p></div></div><div className="editor-tools"><select value={language} onChange={e => dispatch(setLanguage(e.target.value as Language))} aria-label="Programming language"><option value="javascript">JavaScript</option><option value="python">Python</option><option value="java">Java</option><option value="cpp">C++</option></select><button className="small-icon-btn" onClick={() => { dispatch(resetCode()); setReview(""); setExecution(null); }} title="Reset starter code"><WandSparkles size={15}/></button></div></div><div className="editor-wrap"><Editor height="440px" language={language === "cpp" ? "cpp" : language} theme="vs-dark" value={code} onChange={value => dispatch(setCode(value || ""))} options={{minimap:{enabled:false},fontSize:14,fontFamily:"var(--font-geist-mono)",fontLigatures:true,scrollBeyondLastLine:false,automaticLayout:true,wordWrap:"on",padding:{top:18,bottom:18},lineNumbers:"on",roundedSelection:true}}/></div><div className="editor-foot"><span><i/> {code.split("\n").length} lines</span><span>{languageNames[language]} · UTF-8</span></div><div className="editor-actions"><label className="review-mode">REVIEW MODE<select value={reviewType} onChange={e => dispatch(setReviewType(e.target.value))}><option>Interview-ready</option><option>Debug & explain</option><option>Beginner explanation</option><option>Performance & complexity</option><option>Security review</option></select></label><button className="btn-primary" onClick={submitReview} disabled={reviewLoading || !code.trim()}>{reviewLoading ? <LoaderCircle className="spin" size={16}/> : <Sparkles size={16}/>} {reviewLoading ? "Reviewing…" : "Review with AI"}</button><button className="btn-run" onClick={runTests} disabled={running || !code.trim()}>{running ? <LoaderCircle className="spin" size={15}/> : <Play size={15}/>} {running ? "Running…" : "Run tests"}</button></div></section>
       <section className="panel review-panel"><div className="panel-head"><div className="panel-title"><span className="panel-icon violet"><Sparkles size={17}/></span><div><h3>AI review</h3><p>Understand the why, not just the fix.</p></div></div><button className="small-icon-btn" onClick={copyReview} disabled={!review} title="Copy review"><Command size={15}/></button></div><div className="review-content">{reviewLoading ? <div className="state-empty"><LoaderCircle className="spin large-spin"/><b>Reviewing your code…</b><p>Checking correctness, edge cases, complexity and readability.</p></div> : reviewError ? <div className="error-state"><Bug size={22}/><b>Review could not finish</b><p>{reviewError}</p><button className="btn-quiet" onClick={submitReview}>Try again <ArrowRight size={14}/></button></div> : review ? <pre className="review-markdown">{review}</pre> : <div className="state-empty"><div className="empty-orb"><Sparkles size={25}/></div><b>Your code, with a second pair of eyes.</b><p>Run an AI review to get a summary, bug checks, complexity notes and practical next steps.</p><span className="hint-chip"><ShieldCheck size={13}/> AI suggestions are not a substitute for testing</span></div>}</div></section>
      </div>
      <section className="panel test-panel"><div className="panel-head"><div className="panel-title"><span className="panel-icon green"><Terminal size={17}/></span><div><h3>Test lab</h3><p>Custom input and expected output · up to 5 cases</p></div></div><button className="btn-run" onClick={runTests} disabled={running || !code.trim()}>{running ? <LoaderCircle className="spin" size={15}/> : <Play size={15}/>} Run all tests</button></div><div className="test-layout"><div className="test-cases"><div className="subhead"><b>Test cases</b><span>{testCases.length}/5</span></div>{testCases.map((test,index) => { const result = execution?.results?.find(item => item.id === test.id); return <div className="test-case" key={test.id}><div className="case-top"><b>CASE {String(index+1).padStart(2,"0")}</b>{result && <span className={result.passed ? "pass-tag" : "fail-tag"}>{result.passed ? "PASS" : "FAIL"}</span>}{testCases.length > 1 && <button onClick={() => dispatch(removeTestCase(test.id))} aria-label="Remove test case"><X size={13}/></button>}</div><label>STANDARD INPUT<textarea rows={2} value={test.input} onChange={e => dispatch(updateTestCase({id:test.id,field:"input",value:e.target.value}))} placeholder="e.g. 1 2 3"/></label><label>EXPECTED OUTPUT<textarea rows={2} value={test.expected} onChange={e => dispatch(updateTestCase({id:test.id,field:"expected",value:e.target.value}))} placeholder="e.g. 6"/></label></div>; })}<button className="add-test" onClick={() => dispatch(addTestCase())} disabled={testCases.length >= 5}>＋ Add test case</button></div><div className="output-panel"><div className="subhead"><b>Execution output</b>{execution && <span className={execution.summary.failed === 0 ? "pass-tag" : "fail-tag"}>{execution.summary.passed}/{execution.summary.total} PASSED</span>}</div>{running ? <div className="state-empty compact"><LoaderCircle className="spin large-spin"/><b>Running in sandbox…</b></div> : executionError ? <div className="error-state">{executionError}</div> : execution ? execution.results.map((result,index) => <div className="output-result" key={result.id}><div className="case-top"><b>Test case {index+1}</b><span className={result.passed ? "pass-tag" : "fail-tag"}>{result.passed ? "PASS" : "FAIL"}</span></div>{result.stdout && <><small>STDOUT</small><pre>{result.stdout}</pre></>}{result.compileOutput && <><small>COMPILE OUTPUT</small><pre className="error-pre">{result.compileOutput}</pre></>}{result.stderr && <><small>STDERR</small><pre className="error-pre">{result.stderr}</pre></>}<p>{result.message}</p></div>) : <div className="state-empty compact"><div className="terminal-glyph">$_</div><b>Waiting for your first run</b><p>Set your inputs and expected output, then run all tests.</p></div>}<p className="runner-disclaimer"><ShieldCheck size={13}/> Code is sent to an external execution sandbox. Never submit secrets or credentials.</p></div></div></section>
     </motion.div>}
     {(tab === "Learning Hub" || tab === "Documentation") && <motion.div key={tab} className="page-stack" initial={{opacity:0,y:10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}}>
      <section className="page-intro"><div><span className="section-eyebrow">{tab === "Learning Hub" ? "GROW YOUR ENGINEERING SKILLS" : "TRUSTED TECHNICAL REFERENCES"}</span><h1>{tab}</h1><p>{tab === "Learning Hub" ? "A curated library of tutorials, practice platforms and guided learning resources." : "Official documentation and trusted references, organized by the skills developers use every day."}</p></div><span className="resource-count"><BookOpen size={15}/>{resources.length} resources</span></section>
      <div className="library-toolbar"><div className="search-box"><Search size={17}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search React, DSA, APIs, databases…"/></div><div className="filter-wrap"><Filter size={15}/><select value={category} onChange={e => setCategory(e.target.value)} aria-label="Filter by category">{categories.map(item => <option key={item}>{item}</option>)}</select><ChevronDown size={14}/></div></div>
      <div className="category-chips">{categories.map(item => <button key={item} className={category === item ? "selected" : ""} onClick={() => setCategory(item)}>{item}</button>)}</div>
      <div className="resource-grid">{filteredResources.map((item,index) => <motion.article className="resource-card" key={item.title} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} transition={{delay:Math.min(index*.025,.2)}}><div className="resource-top"><span className={`resource-type ${item.type.toLowerCase()}`}>{item.type}</span><button className={saved.includes(item.title) ? "bookmark saved" : "bookmark"} onClick={() => setSaved(prev => prev.includes(item.title) ? prev.filter(x => x !== item.title) : [...prev,item.title])} aria-label="Bookmark resource"><BookOpen size={15}/></button></div><span className="resource-category">{item.category}</span><h3>{item.title}</h3><p>{item.description}</p><div className="resource-bottom"><span><Clock3 size={13}/>{item.level}</span><button onClick={() => setCompleted(prev => prev.includes(item.title) ? prev.filter(x => x !== item.title) : [...prev,item.title])} className={completed.includes(item.title) ? "completed-btn" : "complete-btn"}>{completed.includes(item.title) ? <><Check size={13}/> Completed</> : "Mark complete"}</button></div><a className="resource-open" href={item.href} target="_blank" rel="noreferrer">Open resource <ArrowUpRight size={14}/></a></motion.article>)}</div>
      {filteredResources.length === 0 && <div className="no-results"><Search size={24}/><b>No resources found</b><p>Try another keyword or choose a different category.</p><button className="btn-quiet" onClick={() => {setQuery("");setCategory("All");}}>Clear filters</button></div>}
      <div className="library-footnote"><ShieldCheck size={14}/> Resources link to external official documentation or learning platforms. Availability and course pricing may change.</div>
     </motion.div>}
    </AnimatePresence>
    <footer className="app-footer"><span>Made for curious minds and cleaner code.</span><span>DEVCOLLAB <i>✦</i> BUILD · REVIEW · LEARN</span></footer>
   </div>
  </main>
  <AnimatePresence>{toast && <motion.div className="toast" initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:12}}><Check size={15}/>{toast}</motion.div>}</AnimatePresence>
 </div>;
}

import { useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { motion, AnimatePresence } from "framer-motion";
import {
  Activity, ArrowDownToLine, ArrowRight, ArrowUpRight, BadgeCheck, Braces,
  Check, ChevronDown, CircleHelp, Clipboard, Code2, Command, Cpu, FileCode2,
  Github, Layers3, LoaderCircle, Menu, Moon, PanelLeftClose, Play, ScanSearch,
  ShieldCheck, Sparkles, WandSparkles, X, Zap
} from "lucide-react";
import { addTestCase, clearExecution, clearReview, executeCode, loadSample, removeTestCase, setCode, setLanguage, setReviewType, submitReview, updateTestCase } from "./store";

const fadeUp = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0 } };

function App() {
  const dispatch = useDispatch();
  const { code, language, reviewType, review, status, error, testCases, execution, executionStatus, executionError } = useSelector((state) => state.workspace);
  const [copied, setCopied] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const isLoading = status === "loading";
  const isExecuting = executionStatus === "loading";
  const canExecute = ["javascript", "python", "java", "cpp"].includes(language);
  const lineCount = useMemo(() => Math.max(1, code.split("\n").length), [code]);

  const copyReview = async () => {
    const text = review || error;
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch { setCopied(false); }
  };

  const runReview = () => {
    if (!code.trim() || isLoading) return;
    dispatch(submitReview());
  };

  const runCode = () => {
    if (!code.trim() || !canExecute || isExecuting) return;
    dispatch(executeCode());
  };

  return (
    <div className="app-shell">
      <div className="ambient ambient-a" /><div className="ambient ambient-b" /><div className="grid-glow" />
      <aside className={`sidebar ${mobileNav ? "sidebar-open" : ""}`}>
        <a className="brand" href="#"><span className="brand-symbol"><Braces size={20}/></span><span>dev<span>collab</span></span><span className="brand-beta">AI</span></a>
        <div className="side-label">WORKSPACE</div>
        <button className="nav-item active"><Layers3 size={17}/> Code review <span className="nav-active-dot"/></button>
        <button className="nav-item" onClick={() => document.getElementById("editor")?.focus()}><FileCode2 size={17}/> Editor</button>
        <button className="nav-item" onClick={() => document.getElementById("review-output")?.scrollIntoView({behavior:"smooth"})}><ScanSearch size={17}/> Review results</button>
        <button className="nav-item" onClick={() => document.getElementById("test-lab")?.scrollIntoView({behavior:"smooth"})}><Play size={17}/> Run & test</button>
        <button className="nav-item" onClick={() => document.getElementById("learning-hub")?.scrollIntoView({behavior:"smooth"})}><Layers3 size={17}/> Learning hub</button>
        <div className="side-divider"/>
        <div className="side-label">YOUR TOOLKIT</div>
        <div className="tool-card"><div className="tool-icon violet"><Sparkles size={16}/></div><div><b>AI powered</b><small>Gemini review engine</small></div><span className="online-dot"/></div>
        <div className="tool-card"><div className="tool-icon cyan"><ShieldCheck size={16}/></div><div><b>Developer-first</b><small>Clear, useful feedback</small></div></div>
        <div className="sidebar-bottom">
          <div className="profile-card"><div className="avatar">D</div><div><b>DevCollab Studio</b><small>Personal workspace</small></div><ChevronDown size={15}/></div>
          <a className="github-side" href="https://github.com/Sparshgupta108/old-ai-code-reviewer" target="_blank" rel="noreferrer"><Github size={15}/> View on GitHub <ArrowUpRight size={13}/></a>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <button className="mobile-menu icon-button" onClick={() => setMobileNav(!mobileNav)} aria-label="Toggle menu">{mobileNav ? <X size={19}/> : <Menu size={19}/>}</button>
          <div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><b>Code review</b></div>
          <div className="top-actions"><span className="system-status"><i/> All systems operational</span><span className="top-separator"/><button className="icon-button" aria-label="Help"><CircleHelp size={17}/></button><div className="mini-avatar">S</div></div>
        </header>

        <div className="content">
          <motion.section className="welcome-row" initial="hidden" animate="show" variants={fadeUp} transition={{duration:.55}}>
            <div><div className="eyebrow"><span className="eyebrow-pulse"/> YOUR AI DEVELOPMENT PARTNER</div><h1>Build boldly. <span>Review brilliantly.</span></h1><p>Turn your code into better code with thoughtful AI-powered feedback.</p></div>
            <div className="hero-orb"><div className="orb-ring ring-one"/><div className="orb-ring ring-two"/><div className="orb-core"><Braces size={27}/></div><Sparkles className="orb-spark spark-one" size={16}/><Sparkles className="orb-spark spark-two" size={12}/></div>
          </motion.section>

          <motion.section className="metric-grid" initial="hidden" animate="show" variants={{show:{transition:{staggerChildren:.08}}}}>
            <motion.div className="metric-card" variants={fadeUp}><div className="metric-top"><span>REVIEW ENGINE</span><span className="metric-icon purple"><Cpu size={16}/></span></div><div className="metric-value">Gemini <span>2.5 Flash</span></div><div className="metric-foot"><i/> Ready to analyse</div></motion.div>
            <motion.div className="metric-card" variants={fadeUp}><div className="metric-top"><span>SUPPORTED LANGUAGES</span><span className="metric-icon blue"><Code2 size={16}/></span></div><div className="metric-value">05 <span>languages</span></div><div className="metric-foot">JS · HTML · CSS · Python · Java</div></motion.div>
            <motion.div className="metric-card" variants={fadeUp}><div className="metric-top"><span>REVIEW MODES</span><span className="metric-icon mint"><ScanSearch size={16}/></span></div><div className="metric-value">03 <span>ways to improve</span></div><div className="metric-foot">Bugs · Interview · Learn</div></motion.div>
            <motion.div className="metric-card highlight-metric" variants={fadeUp}><div className="metric-top"><span>YOUR NEXT STEP</span><span className="metric-icon gold"><Zap size={16}/></span></div><div className="metric-value">Ship <span>smarter</span></div><div className="metric-foot">One review at a time <ArrowUpRight size={13}/></div></motion.div>
          </motion.section>

          <div className="section-heading"><div><span className="section-kicker">THE WORKBENCH</span><h2>Your review workspace</h2></div><div className="workspace-badge"><span/> LIVE WORKSPACE</div></div>

          <section className="workbench">
            <motion.article className="work-card editor-card" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.2,duration:.5}}>
              <div className="card-heading"><div className="heading-icon editor-heading-icon"><Code2 size={17}/></div><div><h3>Code editor</h3><p>Drop in your code and let’s make it shine.</p></div><span className="card-step">01</span></div>
              <div className="editor-controls">
                <label className="field-select"><span>LANGUAGE</span><select value={language} onChange={(e)=>dispatch(setLanguage(e.target.value))}><option value="javascript">JavaScript</option><option value="html">HTML</option><option value="css">CSS</option><option value="python">Python</option><option value="java">Java</option><option value="cpp">C++</option></select><ChevronDown size={14}/></label>
                <label className="field-select mode-select"><span>REVIEW MODE</span><select value={reviewType} onChange={(e)=>dispatch(setReviewType(e.target.value))}><option value="Interview-ready review">Interview-ready</option><option value="Bug review">Bug review</option><option value="Beginner explanation">Beginner friendly</option></select><ChevronDown size={14}/></label>
              </div>
              <div className="code-window">
                <div className="code-titlebar"><div className="traffic"><i/><i/><i/></div><span><FileCode2 size={13}/> playground.{language === "javascript" ? "js" : language === "python" ? "py" : language === "java" ? "java" : language === "cpp" ? "cpp" : language}</span><span className="editable-tag">EDITABLE</span></div>
                <div className="code-body"><div className="line-numbers">{Array.from({length:Math.max(lineCount,14)},(_,i)=><span key={i}>{i+1}</span>)}</div><textarea id="editor" spellCheck="false" value={code} onChange={(e)=>dispatch(setCode(e.target.value))} placeholder="// Paste your code here..." aria-label="Code editor"/></div>
                <div className="code-status"><span><i/> {lineCount} lines</span><span>UTF-8 <b>·</b> {language.toUpperCase()}</span></div>
              </div>
              <div className="editor-actions"><button className="text-button" onClick={()=>{dispatch(loadSample());dispatch(clearReview());}}><WandSparkles size={15}/> Load sample code</button><button className="review-button" onClick={runReview} disabled={isLoading || !code.trim()}>{isLoading ? <><LoaderCircle className="spin" size={16}/> Reviewing...</> : <><Sparkles size={16}/> Review my code <ArrowRight size={15}/></>}</button></div>
              {error && <div className="inline-error" role="alert">{error}</div>}
            </motion.article>

            <motion.article className="work-card results-card" id="review-output" initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{delay:.3,duration:.5}}>
              <div className="card-heading"><div className="heading-icon result-heading-icon"><Sparkles size={17}/></div><div><h3>AI review insights</h3><p>Clarity for your next commit.</p></div><span className="card-step">02</span></div>
              <div className="result-toolbar"><span><span className="ai-live"><i/> AI ANALYSIS</span></span><button className="copy-button" onClick={copyReview} disabled={!review && !error}>{copied ? <Check size={14}/> : <Clipboard size={14}/>} {copied ? "Copied" : "Copy review"}</button></div>
              <div className={`result-content ${review ? "has-review" : ""}`}>
                <AnimatePresence mode="wait">
                  {isLoading ? <motion.div key="loading" className="empty-state" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}><div className="loading-orbit"><Sparkles size={25}/></div><h4>Reading between the lines...</h4><p>Your AI reviewer is looking for bugs, opportunities and cleaner ways to write this code.</p><div className="loading-track"><i/></div></motion.div>
                  : review ? <motion.pre key="review" className="review-text" initial={{opacity:0,y:8}} animate={{opacity:1,y:0}}>{review}</motion.pre>
                  : error ? <motion.div key="error" className="empty-state"><div className="empty-icon error-icon"><Activity size={23}/></div><h4>Review couldn’t finish</h4><p>{error}</p><button className="text-button" onClick={runReview}>Try again <ArrowRight size={14}/></button></motion.div>
                  : <motion.div key="empty" className="empty-state" initial={{opacity:0}} animate={{opacity:1}}><div className="empty-illustration"><div className="empty-glow"/><div className="empty-code"><span>01</span><b>{"{ }"}</b><span>✦</span></div><Sparkles className="empty-spark s1" size={17}/><Sparkles className="empty-spark s2" size={12}/></div><h4>Your next “aha!” moment starts here.</h4><p>Submit your code to uncover bugs, get improvement ideas, and understand the why behind every suggestion.</p><div className="empty-hint"><Command size={13}/> Your insights will appear right here</div></motion.div>}
                </AnimatePresence>
              </div>
              <div className="result-footer"><span><ShieldCheck size={13}/> Built to help you learn</span><span>REVIEW · REFINE · REPEAT</span></div>
            </motion.article>
          </section>


          <motion.section className="test-lab-section" id="test-lab" initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.12}} transition={{duration:.45}}>
            <div className="section-heading"><div><span className="section-kicker">EXECUTION ENVIRONMENT</span><h2>Run code & test cases</h2></div><div className="workspace-badge"><span/> SANDBOX RUNNER</div></div>
            <div className="test-lab-card">
              <div className="test-lab-head"><div><div className="test-lab-title"><div className="heading-icon run-heading-icon"><Play size={16}/></div><div><h3>Test your solution</h3><p>Execute your program against custom input and expected output.</p></div></div></div><button className="run-code-button" onClick={runCode} disabled={!canExecute || isExecuting || !code.trim()}>{isExecuting ? <><LoaderCircle className="spin" size={15}/> Running...</> : <><Play size={15} fill="currentColor"/> Run all tests</>}</button></div>
              {!canExecute ? <div className="runner-notice"><CircleHelp size={16}/> Code execution is available for JavaScript, Python, Java and C++. HTML/CSS can still be reviewed by AI.</div> :
              <div className="test-cases-grid">
                <div className="test-inputs">
                  <div className="test-subhead"><b>Test cases</b><span>{testCases.length}/5 cases</span></div>
                  {testCases.map((test,index)=><div className="test-case" key={test.id}>
                    <div className="test-case-title"><span>CASE {String(index+1).padStart(2,"0")}</span>{testCases.length>1 && <button className="remove-case" onClick={()=>dispatch(removeTestCase(test.id))} aria-label="Remove test case"><X size={13}/></button>}</div>
                    <label>STANDARD INPUT<textarea value={test.input} onChange={(e)=>dispatch(updateTestCase({id:test.id,field:"input",value:e.target.value}))} placeholder="Enter program input..." rows={2}/></label>
                    <label>EXPECTED OUTPUT<textarea value={test.expected} onChange={(e)=>dispatch(updateTestCase({id:test.id,field:"expected",value:e.target.value}))} placeholder="Enter expected output..." rows={2}/></label>
                    {execution?.results?.[index] && <div className={`case-status ${execution.results[index].passed ? "passed" : "failed"}`}>{execution.results[index].passed ? <Check size={13}/> : <X size={13}/>} {execution.results[index].passed ? "Passed" : "Failed"}</div>}
                  </div>)}
                  <button className="add-case-button" onClick={()=>dispatch(addTestCase())} disabled={testCases.length>=5}>＋ Add test case</button>
                </div>
                <div className="execution-output">
                  <div className="output-head"><div><b>Execution output</b><small>STDOUT · STDERR · COMPILE</small></div>{execution?.summary && <span className={execution.summary.failed===0 ? "all-pass" : "some-fail"}>{execution.summary.passed}/{execution.summary.total} PASSED</span>}</div>
                  {isExecuting ? <div className="runner-empty"><LoaderCircle className="spin" size={24}/><b>Executing in a sandbox...</b><span>Compiling and running your test cases.</span></div>
                  : executionError ? <div className="execution-error">{executionError}</div>
                  : execution ? <div className="execution-results">{execution.results.map((result,index)=><div className="execution-result" key={index}><div className="execution-result-title"><b>Test case {index+1}</b><span className={result.passed ? "all-pass" : "some-fail"}>{result.passed ? "PASS" : "FAIL"}</span></div>{result.compileOutput && <pre className="terminal-error">{result.compileOutput}</pre>}{result.stdout && <><small>ACTUAL OUTPUT</small><pre>{result.stdout}</pre></>}{result.stderr && <><small>ERROR / STDERR</small><pre className="terminal-error">{result.stderr}</pre></>}{result.message && <p>{result.message}</p>}</div>)}</div>
                  : <div className="runner-empty"><div className="terminal-symbol">$_</div><b>Your output will appear here</b><span>Set input and expected output, then run all tests.</span></div>}
                  <div className="runner-footnote"><ShieldCheck size={13}/> Runs in an external sandbox with execution limits. Never paste secrets or private credentials.</div>
                </div>
              </div>}
            </div>
          </motion.section>

          <motion.section className="learning-section" id="learning-hub" initial={{opacity:0,y:18}} whileInView={{opacity:1,y:0}} viewport={{once:true,amount:.1}} transition={{duration:.45}}>
            <div className="section-heading"><div><span className="section-kicker">LEVEL UP YOUR SKILLS</span><h2>Recommended learning path</h2></div><div className="workspace-badge"><span/> GFG LEARNING PICKS</div></div>
            <div className="learning-grid">
              <a className="learning-card featured-learning" href="https://www.geeksforgeeks.org/courses/Data-Structures-With-Python" target="_blank" rel="noreferrer"><div className="learning-top"><span className="learning-tag">BEST FOR DSA</span><span className="learning-mark">GfG</span></div><div className="learning-icon python-icon">Py</div><h3>Data Structures & Algorithms in Python</h3><p>Build problem-solving foundations with Python, practice problems, quizzes and coding contests.</p><div className="learning-bottom"><span>Beginner → Advanced</span><b>Explore course <ArrowUpRight size={14}/></b></div></a>
              <a className="learning-card" href="https://www.geeksforgeeks.org/courses" target="_blank" rel="noreferrer"><div className="learning-top"><span className="learning-tag blue-tag">PLACEMENT PREP</span><span className="learning-mark">GfG</span></div><div className="learning-icon interview-icon"><BadgeCheck size={21}/></div><h3>Complete Interview Preparation</h3><p>Explore structured interview prep covering DSA, programming, CS fundamentals and practice.</p><div className="learning-bottom"><span>Interview focused</span><b>Explore course <ArrowUpRight size={14}/></b></div></a>
              <a className="learning-card" href="https://www.geeksforgeeks.org/courses" target="_blank" rel="noreferrer"><div className="learning-top"><span className="learning-tag mint-tag">DEVELOPMENT</span><span className="learning-mark">GfG</span></div><div className="learning-icon web-icon"><Code2 size={21}/></div><h3>Full Stack & Development Courses</h3><p>Explore React, Node.js, databases and project-based development learning tracks.</p><div className="learning-bottom"><span>Build real projects</span><b>Explore courses <ArrowUpRight size={14}/></b></div></a>
            </div>
            <p className="learning-disclaimer">Course listings, availability and pricing may change. Check the official GeeksforGeeks page before enrolling.</p>
          </motion.section>

          <section className="bottom-cards">
            <div className="tip-card"><div className="tip-icon"><Sparkles size={17}/></div><div><b>A little tip goes a long way</b><p>Choose “Beginner friendly” when you want the reasoning explained, not just the fix.</p></div><ArrowUpRight size={16}/></div>
            <div className="tip-card second-tip"><div className="tip-icon shield-tip"><BadgeCheck size={17}/></div><div><b>Your code. Your workflow.</b><p>Keep experimenting, learning, and building better habits with every review.</p></div><ArrowUpRight size={16}/></div>
          </section>
          <footer className="footer"><span>Made for curious minds and cleaner code.</span><span>DEVCOLLAB <i>✦</i> AI CODE REVIEW STUDIO</span></footer>
        </div>
      </main>
      {mobileNav && <button className="nav-backdrop" onClick={()=>setMobileNav(false)} aria-label="Close navigation"/>}
    </div>
  );
}
export default App;
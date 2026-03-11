
import React, { useState } from 'react';
import { LabNotebookEntry } from '../types';
import { generateIntegratedManuscript } from '../services/geminiService';
import { FileText, Book, Clock, Download, Sparkles, Loader2, GitCommit, ScrollText, Database } from 'lucide-react';

interface Props {
  notebook: LabNotebookEntry[];
}

export const ReportsModule: React.FC<Props> = ({ notebook }) => {
  const [viewMode, setViewMode] = useState<'notebook' | 'manuscript' | 'audit'>('notebook');
  const [manuscript, setManuscript] = useState<string>('');
  const [generating, setGenerating] = useState(false);

  const generatePaper = async () => {
    setGenerating(true);
    setViewMode('manuscript');
    try {
      const text = await generateIntegratedManuscript(notebook);
      setManuscript(text);
    } catch (e) {
      console.error(e);
    } finally {
      setGenerating(false);
    }
  };

  const downloadFile = (content: string, filename: string) => {
    const element = document.createElement("a");
    const file = new Blob([content], {type: 'text/markdown'});
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
  };

  return (
    <div className="space-y-6 h-full flex flex-col">
      {/* Header / Toolbar */}
      <div className="glass-panel p-6 rounded-xl bg-slate-900 border border-slate-800 flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-3">
             <ScrollText className="text-purple-400" size={32} />
             Research Documentation Hub
          </h2>
          <p className="text-slate-400 text-sm mt-1">
             Autonomous lab notebook logging and AI manuscript generation.
          </p>
        </div>

        <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
           <button 
             onClick={() => setViewMode('notebook')}
             className={`px-4 py-2 rounded-md text-sm font-bold flex items-center gap-2 transition-all ${viewMode === 'notebook' ? 'bg-slate-800 text-white shadow' : 'text-slate-400 hover:text-white'}`}
           >
             <Book size={16} /> Lab Notebook
           </button>
           <button 
             onClick={() => setViewMode('manuscript')}
             className={`px-4 py-2 rounded-md text-sm font-bold flex items-center gap-2 transition-all ${viewMode === 'manuscript' ? 'bg-purple-900/40 text-purple-300 shadow border border-purple-500/20' : 'text-slate-400 hover:text-white'}`}
           >
             <FileText size={16} /> Manuscript
           </button>
           <button 
             onClick={() => setViewMode('audit')}
             className={`px-4 py-2 rounded-md text-sm font-bold flex items-center gap-2 transition-all ${viewMode === 'audit' ? 'bg-slate-800 text-emerald-400 shadow' : 'text-slate-400 hover:text-white'}`}
           >
             <Database size={16} /> Audit Log
           </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 glass-panel rounded-xl overflow-hidden relative min-h-[500px]">
        
        {/* Notebook View */}
        {viewMode === 'notebook' && (
           <div className="h-full overflow-y-auto p-8 custom-scrollbar">
              <div className="max-w-4xl mx-auto relative border-l-2 border-slate-700 ml-6 space-y-8 pb-12">
                 {notebook.length === 0 && (
                     <div className="text-center text-slate-500 py-20 italic">
                        No experiments logged yet. Perform actions in the dashboard to populate the notebook.
                     </div>
                 )}
                 {notebook.map((entry, idx) => (
                    <div key={entry.id} className="relative pl-8 group animate-fadeIn" style={{ animationDelay: `${idx * 100}ms` }}>
                       {/* Timeline Dot */}
                       <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full border-2 bg-slate-900 border-slate-500 group-hover:border-purple-500 group-hover:bg-purple-900 transition-colors"></div>
                       
                       <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-3">
                             <span className="text-xs font-mono text-slate-500">{new Date(entry.timestamp).toLocaleTimeString()}</span>
                             <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${
                                entry.category === 'DISCOVERY' ? 'bg-blue-500/10 text-blue-400 border-blue-500/30' :
                                entry.category === 'OPTIMIZATION' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/30' :
                                entry.category === 'DOCKING' ? 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30' :
                                entry.category === 'CLINICAL' ? 'bg-teal-500/10 text-teal-400 border-teal-500/30' :
                                'bg-slate-800 text-slate-300 border-slate-700'
                             }`}>
                                {entry.category}
                             </span>
                          </div>
                          
                          <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700/50 hover:bg-slate-800 transition-colors">
                             <h4 className="text-lg font-bold text-white mb-1">{entry.title}</h4>
                             <p className="text-slate-300 text-sm whitespace-pre-line mb-3">{entry.details}</p>
                             
                             {/* Data Snapshot Toggle (Simple) */}
                             <details className="text-xs text-slate-500 cursor-pointer">
                                <summary className="hover:text-purple-400 transition-colors">View Data Snapshot</summary>
                                <pre className="mt-2 bg-slate-950 p-3 rounded border border-slate-800 overflow-x-auto font-mono text-slate-400">
                                   {JSON.stringify(entry.dataSnapshot, (key, value) => {
                                      // Truncate long strings/arrays for display
                                      if (Array.isArray(value) && value.length > 3) return `[Array(${value.length})]`;
                                      if (typeof value === 'string' && value.length > 100) return value.substring(0, 100) + '...';
                                      return value;
                                   }, 2)}
                                </pre>
                             </details>
                          </div>
                       </div>
                    </div>
                 ))}
              </div>
           </div>
        )}

        {/* Manuscript View */}
        {viewMode === 'manuscript' && (
           <div className="h-full flex flex-col">
               {/* Controls */}
               <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center">
                  <div className="text-sm text-slate-400">
                     Based on {notebook.length} experimental entries.
                  </div>
                  <div className="flex gap-2">
                     <button 
                        onClick={generatePaper}
                        disabled={generating || notebook.length === 0}
                        className="px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg text-sm font-bold flex items-center gap-2 disabled:opacity-50"
                     >
                        {generating ? <Loader2 className="animate-spin" size={16} /> : <Sparkles size={16} />}
                        {manuscript ? 'Regenerate' : 'Generate Paper'}
                     </button>
                     {manuscript && (
                        <button 
                            onClick={() => downloadFile(manuscript, 'Manuscript.md')}
                            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg text-sm font-bold flex items-center gap-2"
                        >
                            <Download size={16} /> Markdown
                        </button>
                     )}
                  </div>
               </div>

               {/* Editor/Preview */}
               <div className="flex-1 overflow-y-auto p-8 bg-slate-950">
                   {generating ? (
                       <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-4">
                           <Sparkles size={48} className="animate-pulse text-purple-500" />
                           <p>Synthesizing notebook entries into academic prose...</p>
                       </div>
                   ) : manuscript ? (
                       <article className="prose prose-invert max-w-3xl mx-auto prose-headings:text-purple-100 prose-a:text-purple-400">
                           <div className="whitespace-pre-wrap font-serif text-slate-300 leading-relaxed">
                              {manuscript}
                           </div>
                       </article>
                   ) : (
                       <div className="flex flex-col items-center justify-center h-full text-slate-600">
                           <FileText size={48} className="mb-4 opacity-20" />
                           <p>Click "Generate Paper" to transform your notebook into a manuscript.</p>
                       </div>
                   )}
               </div>
           </div>
        )}

        {/* Audit View */}
        {viewMode === 'audit' && (
            <div className="h-full overflow-y-auto p-6">
                <table className="w-full text-left text-xs font-mono text-slate-400">
                    <thead className="bg-slate-900 text-slate-200 uppercase tracking-wider">
                        <tr>
                            <th className="px-4 py-3">Timestamp</th>
                            <th className="px-4 py-3">ID</th>
                            <th className="px-4 py-3">Category</th>
                            <th className="px-4 py-3">Action Hash</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800">
                        {notebook.map((entry) => (
                            <tr key={entry.id} className="hover:bg-slate-900/50">
                                <td className="px-4 py-3 text-slate-300">{new Date(entry.timestamp).toISOString()}</td>
                                <td className="px-4 py-3">{entry.id}</td>
                                <td className="px-4 py-3">
                                    <span className="bg-slate-800 px-2 py-1 rounded">{entry.category}</span>
                                </td>
                                <td className="px-4 py-3 text-slate-600 truncate max-w-[100px]">
                                    {btoa(entry.id + entry.timestamp).substring(0, 16)}...
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                <div className="mt-8 flex justify-end">
                    <button 
                        onClick={() => downloadFile(JSON.stringify(notebook, null, 2), 'Audit_Log.json')}
                        className="px-4 py-2 border border-slate-700 text-slate-400 hover:text-white rounded-lg text-xs font-mono flex items-center gap-2"
                    >
                        <Download size={14} /> Export Raw JSON
                    </button>
                </div>
            </div>
        )}

      </div>
    </div>
  );
};

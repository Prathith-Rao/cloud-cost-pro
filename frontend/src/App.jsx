import { useState } from 'react';

function App() {
  const [analysis, setAnalysis] = useState(null);
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    
    const formData = new FormData();
    formData.append('file', file);

    try {
      // In development, this targets the backend running on port 3000
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      const data = await res.json();
      setAnalysis(data);
    } catch (err) {
      console.error("Upload failed", err);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 p-8 font-sans text-slate-900">
      <div className="mx-auto max-w-4xl">
        <header className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight">CloudCost <span className="text-blue-600">Pro</span></h1>
          <p className="text-slate-500 text-sm">Enterprise-grade cost estimation & usage analysis.</p>
        </header>

        {/* Upload Section */}
        <section className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 mb-8">
          <h2 className="text-lg font-semibold mb-4">Detailed Usage Upload</h2>
          <form onSubmit={handleFileUpload} className="flex flex-col gap-4">
            <div className="border-2 border-dashed border-slate-200 rounded-lg p-8 text-center hover:border-blue-400 transition-colors">
              <input 
                type="file" 
                accept=".csv"
                onChange={(e) => setFile(e.target.files[0])} 
                className="block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100" 
              />
              <p className="mt-2 text-xs text-slate-400">Upload a CSV with columns: projectName, instanceType, hoursRan</p>
            </div>
            <button 
              type="submit" 
              disabled={loading}
              className="bg-slate-900 text-white px-6 py-2 rounded-lg font-medium hover:bg-slate-800 transition-all disabled:opacity-50"
            >
              {loading ? "Processing..." : "Run Detailed Analysis"}
            </button>
          </form>
        </section>

        {/* Dashboard Results */}
        {analysis && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <p className="text-xs font-bold uppercase text-slate-400">Total Monthly Spend</p>
              <p className="text-3xl font-bold text-green-600">${analysis.summary.totalCost}</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <p className="text-xs font-bold uppercase text-slate-400">Total Entries Processed</p>
              <p className="text-3xl font-bold">{analysis.summary.totalEntries}</p>
            </div>
            <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
              <p className="text-xs font-bold uppercase text-slate-400">Top Cost Center</p>
              <p className="text-xl font-bold truncate">{analysis.summary.mostExpensiveProject}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
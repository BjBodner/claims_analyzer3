import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { 
  Search, 
  Download, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  Loader2, 
  Plus, 
  Layers,
  ExternalLink,
  ChevronRight,
  ShieldCheck,
  GitCompare,
  X,
  Maximize2,
  Minimize2
} from 'lucide-react';
import ReactDiffViewer from 'react-diff-viewer-continued';

const API_BASE = 'http://localhost:3001/api';

function App() {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [family, setFamily] = useState(null);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [distilling, setDistilling] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);
  
  // Comparison State
  const [comparisonMode, setComparisonMode] = useState(false);
  const [selectedForCompare, setSelectedForCompare] = useState([]); // Array of 2 member IDs
  const [diffData, setDiffData] = useState({ left: '', right: '', leftId: '', rightId: '' });
  const [isSplitView, setIsSplitView] = useState(true);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!query) return;
    
    setLoading(true);
    setError(null);
    setFamily(null);
    setSelectedMembers([]);
    setResults(null);

    try {
      const response = await axios.get(`${API_BASE}/family/${query}`);
      setFamily(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch patent family');
    } finally {
      setLoading(false);
    }
  };

  const toggleMember = (id) => {
    setSelectedMembers(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const handleDistill = async () => {
    if (selectedMembers.length === 0) return;

    setDistilling(true);
    setResults(null);
    try {
      const response = await axios.post(`${API_BASE}/distill`, {
        inputId: query,
        memberIds: selectedMembers
      });
      setResults(response.data.results);
    } catch (err) {
      setError('Distillation failed. Please try again.');
    } finally {
      setDistilling(false);
    }
  };

  const toggleCompareMember = (id) => {
    setSelectedForCompare(prev => {
      if (prev.includes(id)) return prev.filter(i => i !== id);
      if (prev.length >= 2) return [prev[1], id];
      return [...prev, id];
    });
  };

  const handleCompare = async () => {
    if (selectedForCompare.length !== 2) return;
    
    setLoading(true);
    try {
      const [leftId, rightId] = selectedForCompare;
      const [leftRes, rightRes] = await Promise.all([
        axios.get(`${API_BASE}/claims/${query}/${leftId}`),
        axios.get(`${API_BASE}/claims/${query}/${rightId}`)
      ]);
      
      setDiffData({
        left: leftRes.data,
        right: rightRes.data,
        leftId,
        rightId
      });
      setComparisonMode(true);
    } catch (err) {
      setError('Failed to fetch claims for comparison. Ensure they are distilled first.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-container">
      {/* Header */}
      <header className="animate-fade-in" style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '1rem', marginBottom: '1rem' }}>
          <div style={{ background: 'var(--primary)', color: 'white', padding: '0.75rem', borderRadius: '1rem' }}>
            <Layers size={32} />
          </div>
          <h1 style={{ fontSize: '2.5rem', background: 'linear-gradient(to right, var(--text-main), var(--primary))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Claims Analyzer
          </h1>
        </div>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem', maxWidth: '600px', margin: '0 auto' }}>
          Intelligent Patent Family Distiller. Extract, normalize, and analyze claims across jurisdictions with precision.
        </p>
      </header>

      {/* Search HUD */}
      <section className="glass-card animate-fade-in" style={{ padding: '2rem', marginBottom: '2rem' }}>
        <form onSubmit={handleSearch} className="input-group">
          <Search className="input-icon" size={20} />
          <input 
            type="text" 
            className="input-main" 
            placeholder="Enter PCT or Publication Number (e.g., WO2020227475A1)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ position: 'absolute', right: '6px', top: '6px', bottom: '6px' }}
            disabled={loading}
          >
            {loading ? <Loader2 className="animate-spin" size={18} /> : 'Explore Family'}
          </button>
        </form>
        <div style={{ marginTop: '1rem', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Examples:</span>
          {['WO2020227475A1', 'US12145846B2', 'WO9948028A2'].map(ex => (
            <button 
              key={ex} 
              className="btn" 
              style={{ padding: '0.25rem 0.75rem', fontSize: '0.8rem', border: '1px solid var(--border)', background: 'transparent' }}
              onClick={() => { setQuery(ex); }}
            >
              {ex}
            </button>
          ))}
        </div>
      </section>

      {error && (
        <div className="glass-card animate-fade-in" style={{ padding: '1rem', marginBottom: '2rem', background: '#fef2f2', borderColor: '#fee2e2', display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#b91c1c' }}>
          <AlertCircle size={20} />
          <span>{error}</span>
        </div>
      )}

      {/* Family Grid */}
      {family && (
        <div className="animate-fade-in">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '1.5rem' }}>
            <div>
              <h2 style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>Patent Family Members</h2>
              <p style={{ color: 'var(--text-muted)' }}>Found {family.length} members. Select versions to distill into Markdown.</p>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              {selectedForCompare.length === 2 && (
                <button 
                  className="btn" 
                  style={{ background: 'var(--accent)', color: 'white' }}
                  onClick={handleCompare}
                >
                  <GitCompare size={18} /> Compare Versions
                </button>
              )}
              <button 
                className="btn btn-primary" 
                onClick={handleDistill}
                disabled={selectedMembers.length === 0 || distilling}
              >
                {distilling ? (
                  <><Loader2 className="animate-spin" size={18} /> Distilling...</>
                ) : (
                  <><Download size={18} /> Distill Selected ({selectedMembers.length})</>
                )}
              </button>
            </div>
          </div>

          <div className="grid-cols-3">
            {Array.isArray(family) && family.map((member) => (
              <div 
                key={member.id} 
                className={`glass-card member-card ${selectedMembers.includes(member.id) ? 'selected' : ''}`}
                onClick={() => toggleMember(member.id)}
                style={{ 
                  padding: '1.5rem', 
                  cursor: 'pointer', 
                  transition: 'all 0.2s',
                  position: 'relative',
                  border: selectedMembers.includes(member.id) ? '2px solid var(--primary)' : '1px solid var(--border)',
                  background: selectedMembers.includes(member.id) ? 'rgba(37, 99, 235, 0.05)' : 'var(--surface)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div style={{ background: '#f1f5f9', padding: '0.5rem', borderRadius: '0.5rem' }}>
                    <FileText size={20} color="var(--primary)" />
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {results?.find(r => r.memberId === member.id)?.success && (
                      <CheckCircle2 size={20} color="var(--success)" />
                    )}
                    <button 
                      className={`btn ${selectedForCompare.includes(member.id) ? 'btn-primary' : ''}`}
                      style={{ padding: '0.4rem', border: '1px solid var(--border)', background: selectedForCompare.includes(member.id) ? 'var(--primary)' : 'transparent' }}
                      onClick={(e) => { e.stopPropagation(); toggleCompareMember(member.id); }}
                      title="Select for Comparison"
                    >
                      <GitCompare size={16} color={selectedForCompare.includes(member.id) ? 'white' : 'var(--text-muted)'} />
                    </button>
                  </div>
                </div>
                {selectedForCompare.includes(member.id) && (
                  <div className="compare-badge">{selectedForCompare.indexOf(member.id) + 1}</div>
                )}
                <h3 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>{member.id}</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <span style={{ fontSize: '0.75rem', background: '#e2e8f0', padding: '0.2rem 0.5rem', borderRadius: '1rem', fontWeight: '600' }}>
                    {member.country}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    {member.date}
                  </span>
                </div>
                <div style={{ marginTop: '1rem', fontSize: '0.85rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                   View Details <ChevronRight size={14} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Results Summary */}
      {results && (
        <div className="glass-card animate-fade-in" style={{ marginTop: '2rem', padding: '1.5rem', borderLeft: '4px solid var(--success)' }}>
          <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ShieldCheck color="var(--success)" /> Distillation Complete
          </h3>
          <ul style={{ listStyle: 'none' }}>
            {results.map(res => (
              <li key={res.memberId} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.9rem' }}>
                {res.success ? <CheckCircle2 size={14} color="var(--success)" /> : <AlertCircle size={14} color="var(--error)" />}
                <span style={{ fontWeight: '500' }}>{res.memberId}:</span>
                <span style={{ color: 'var(--text-muted)' }}>{res.success ? `Saved to ${res.path.split('/').pop()}` : res.error}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Comparison Theater */}
      {comparisonMode && (
        <div className="comparison-theater">
          <header className="theater-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
              <button className="btn" style={{ padding: '0.5rem' }} onClick={() => setComparisonMode(false)}>
                <X size={24} />
              </button>
              <h2 style={{ fontSize: '1.25rem' }}>Visual Comparison Theater</h2>
              <div style={{ display: 'flex', background: '#f1f5f9', padding: '0.25rem', borderRadius: '0.75rem', gap: '0.25rem' }}>
                <button 
                  className="btn" 
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', background: isSplitView ? 'white' : 'transparent', boxShadow: isSplitView ? 'var(--shadow-sm)' : 'none' }}
                  onClick={() => setIsSplitView(true)}
                >
                  <Maximize2 size={14} /> Side-by-Side
                </button>
                <button 
                  className="btn" 
                  style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', background: !isSplitView ? 'white' : 'transparent', boxShadow: !isSplitView ? 'var(--shadow-sm)' : 'none' }}
                  onClick={() => setIsSplitView(false)}
                >
                  <Minimize2 size={14} /> Inline
                </button>
              </div>
            </div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Comparing <span style={{ color: 'var(--text-main)', fontWeight: '600' }}>{diffData.leftId}</span> vs <span style={{ color: 'var(--text-main)', fontWeight: '600' }}>{diffData.rightId}</span>
            </div>
          </header>
          
          <main className="theater-body">
            <div className="diff-container">
              {isSplitView && (
                <div className="diff-header">
                  <div>{diffData.leftId} (Base)</div>
                  <div>{diffData.rightId} (Comparison)</div>
                </div>
              )}
              <ReactDiffViewer 
                oldValue={diffData.left} 
                newValue={diffData.right} 
                splitView={isSplitView}
                useDarkTheme={false}
                compareMethod="diffWords"
                styles={{
                  variables: {
                    light: {
                      diffViewerBackground: '#fff',
                      addedBackground: '#e6ffec',
                      addedColor: '#24292e',
                      removedBackground: '#ffeef0',
                      removedColor: '#24292e',
                      wordAddedBackground: '#acf2bd',
                      wordRemovedBackground: '#fdb8c0',
                    }
                  }
                }}
              />
            </div>
          </main>
        </div>
      )}

      <footer style={{ marginTop: '4rem', textAlign: 'center', borderTop: '1px solid var(--border)', padding: '2rem' }}>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          &copy; 2026 Patent Claims Analyzer &bull; Powered by EPO OPS & Gemini 3 Flash
        </p>
      </footer>

      <style dangerouslySetInnerHTML={{ __html: `
        .member-card:hover {
          transform: translateY(-4px);
          box-shadow: var(--shadow-lg);
          border-color: var(--primary);
        }
        .member-card.selected {
          box-shadow: 0 0 0 4px rgba(37, 99, 235, 0.1);
        }
        .animate-spin {
          animation: spin 1s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}} />
    </div>
  );
}

export default App;

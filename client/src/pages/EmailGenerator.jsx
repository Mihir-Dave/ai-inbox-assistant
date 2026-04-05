import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api/axios';

export default function EmailGenerator() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const [form, setForm] = useState({
    recipientName: '',
    recipientRole: '',
    companyName: '',
    purpose: '',
    senderName: user.name || ''
  });
  const [generatedEmail, setGeneratedEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setGeneratedEmail('');
    setLoading(true);

    try {
      const res = await API.post('/ai/generate-email', form);
      setGeneratedEmail(res.data.email);
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.clear();
        navigate('/login');
      }
      setError(err.response?.data?.message || 'Failed to generate email');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(generatedEmail);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <div className="app-container">
      {/* Navbar */}
      <nav className="app-navbar">
        <div className="app-brand">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
          AI Cold Emails
        </div>
        <div className="app-user-controls">
          <span className="user-greeting">Hi, {user.name}</span>
          <button className="btn-secondary" onClick={handleLogout}>Log out</button>
        </div>
      </nav>

      <main className="app-main">
        {/* Input Form */}
        <section className="app-card">
          <header className="card-header">
            <h3 className="card-title">Email Details</h3>
          </header>

          {error && <div className="error-box">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Recipient Name</label>
              <input className="form-input" name="recipientName" placeholder="e.g. John Smith" value={form.recipientName} onChange={handleChange} required />
            </div>

            <div className="form-group" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
              <div>
                <label className="form-label">Recipient Role</label>
                <input className="form-input" name="recipientRole" placeholder="e.g. Engineering Manager" value={form.recipientRole} onChange={handleChange} />
              </div>
              <div>
                <label className="form-label">Company Name</label>
                <input className="form-input" name="companyName" placeholder="e.g. Google" value={form.companyName} onChange={handleChange} required />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Purpose of Email</label>
              <textarea
                className="form-input"
                style={{ height: '120px', resize: 'vertical' }}
                name="purpose"
                placeholder="e.g. Apply for a frontend interface role and introduce my previous Next.js projects..."
                value={form.purpose}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Your Name</label>
              <input className="form-input" name="senderName" placeholder="Your name" value={form.senderName} onChange={handleChange} required />
            </div>

            <button className="btn-primary" type="submit" disabled={loading} style={{ marginTop: '8px' }}>
              {loading ? 'Generating...' : 'Generate Email'}
            </button>
          </form>
        </section>

        {/* Output Pane */}
        <section className="app-card">
          <header className="card-header">
            <h3 className="card-title">Generated Email</h3>
            {generatedEmail && (
              <button className="btn-secondary" onClick={handleCopy} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                {copied ? 'Copied!' : (
                  <>
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>
                    Copy
                  </>
                )}
              </button>
            )}
          </header>

          {loading && (
            <div className="output-empty">
              AI is drafting your email...
            </div>
          )}

          {!loading && !generatedEmail && (
            <div className="output-empty">
              Fill out the details on the left and click "Generate Email" to see your draft here.
            </div>
          )}

          {generatedEmail && !loading && (
            <div className="output-content">
              {generatedEmail}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
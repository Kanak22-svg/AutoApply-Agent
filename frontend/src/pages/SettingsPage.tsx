import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import apiClient from '../api/client';

const SettingsPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [apifyToken, setApifyToken] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.name);
      setEmail(user.email);
    }
    const fetchSettings = async () => {
      try {
        const res = await apiClient.get('/settings');
        if (res.data?.apify_token) {
          setApifyToken(res.data.apify_token);
        }
      } catch {
        // Settings may not exist yet
      }
    };
    fetchSettings();
  }, [user]);

  const handleSaveProfile = async () => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await apiClient.put('/users/me', { name, email });
      setSuccess('Profile updated successfully.');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to update profile.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await apiClient.put('/settings', { apify_token: apifyToken });
      setSuccess('Settings saved successfully.');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to save settings.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <h2 className="text-headline-xl text-on-surface mb-2">Settings</h2>
      <p className="text-body-lg text-on-surface-variant mb-8">
        Manage your profile, API keys, and preferences.
      </p>

      {error && (
        <div className="mb-4 p-4 bg-error-container text-on-error-container rounded-xl flex justify-between items-center">
          <span className="text-body-md">{error}</span>
          <button onClick={() => setError('')} className="material-symbols-outlined text-[18px]">close</button>
        </div>
      )}
      {success && (
        <div className="mb-4 p-4 bg-green-100 text-green-800 rounded-xl flex justify-between items-center">
          <span className="text-body-md">{success}</span>
          <button onClick={() => setSuccess('')} className="material-symbols-outlined text-[18px]">close</button>
        </div>
      )}

      {/* Profile Section */}
      <section className="bg-surface-container-lowest rounded-xl p-8 mb-6 shadow-sm border border-outline-variant/30">
        <h3 className="text-headline-md flex items-center gap-2 mb-6">
          <span className="material-symbols-outlined text-primary">person</span>
          Profile
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="form-field-container">
            <input
              type="text"
              className="form-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder=" "
            />
            <label className="form-field-label">Full Name</label>
          </div>
          <div className="form-field-container">
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder=" "
            />
            <label className="form-field-label">Email Address</label>
          </div>
        </div>
        <div className="flex justify-end mt-2">
          <button
            onClick={handleSaveProfile}
            disabled={saving}
            className="px-6 py-2.5 bg-primary text-on-primary rounded-xl font-label-lg flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px]">save</span>
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </div>
      </section>

      {/* API Keys Section */}
      <section className="bg-surface-container-lowest rounded-xl p-8 mb-6 shadow-sm border border-outline-variant/30">
        <h3 className="text-headline-md flex items-center gap-2 mb-2">
          <span className="material-symbols-outlined text-primary">key</span>
          API Keys
        </h3>
        <p className="text-body-md text-on-surface-variant mb-6">
          Configure API keys used for job search automation.
        </p>
        <div className="border-t border-outline-variant/30 pt-6">
          <div className="form-field-container">
            <input
              type="password"
              className="form-input"
              value={apifyToken}
              onChange={(e) => setApifyToken(e.target.value)}
              placeholder=" "
            />
            <label className="form-field-label">Apify API Token</label>
          </div>
          <p className="text-label-md text-outline -mt-4 mb-4">
            Used for automated job scraping from LinkedIn and other platforms.
          </p>
        </div>
        <div className="flex justify-end">
          <button
            onClick={handleSaveSettings}
            disabled={saving}
            className="px-6 py-2.5 bg-primary text-on-primary rounded-xl font-label-lg flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[18px]">save</span>
            {saving ? 'Saving...' : 'Save Settings'}
          </button>
        </div>
      </section>

      {/* Default Preferences */}
      <section className="bg-surface-container-lowest rounded-xl p-8 shadow-sm border border-outline-variant/30">
        <h3 className="text-headline-md flex items-center gap-2 mb-2">
          <span className="material-symbols-outlined text-primary">tune</span>
          Default Preferences
        </h3>
        <p className="text-body-md text-on-surface-variant mb-6">
          These defaults are used when starting a new job search. You can also configure them on the
          Job Search page.
        </p>
        <div className="border-t border-outline-variant/30 pt-6 text-center">
          <button
            onClick={() => navigate('/search')}
            className="px-8 py-3 border-2 border-outline-variant text-on-surface-variant rounded-xl font-label-lg hover:bg-surface-variant/30 transition-colors"
          >
            Configure Job Search Preferences
          </button>
        </div>
      </section>
    </div>
  );
};

export default SettingsPage;

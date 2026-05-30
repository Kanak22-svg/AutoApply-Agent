import React, { useEffect, useState, useRef, KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { JobPreference } from '../types';

const ROLE_SUGGESTIONS = [
  'Software Engineer',
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Data Scientist',
  'Data Analyst',
  'Data Engineer',
  'Machine Learning Engineer',
  'AI/ML Engineer',
  'DevOps Engineer',
  'Cloud Engineer',
  'Site Reliability Engineer',
  'iOS Developer',
  'Android Developer',
  'Mobile Developer',
  'Product Manager',
  'Product Designer',
  'UX Designer',
  'UI/UX Designer',
  'QA Engineer',
  'Test Automation Engineer',
  'Cybersecurity Analyst',
  'Security Engineer',
  'Solutions Architect',
  'Technical Lead',
  'Engineering Manager',
  'Blockchain Developer',
  'Embedded Systems Engineer',
  'Systems Engineer',
  'Network Engineer',
  'Database Administrator',
  'Business Analyst',
  'Project Manager',
  'Scrum Master',
  'Technical Writer',
];

const LOCATION_SUGGESTIONS = [
  'Bangalore, India',
  'Hyderabad, India',
  'Mumbai, India',
  'Pune, India',
  'Delhi, India',
  'Noida, India',
  'Gurugram, India',
  'Chennai, India',
  'Kolkata, India',
  'Ahmedabad, India',
  'Jaipur, India',
  'Chandigarh, India',
  'San Francisco, CA',
  'New York, NY',
  'Seattle, WA',
  'Austin, TX',
  'Boston, MA',
  'Chicago, IL',
  'Los Angeles, CA',
  'Denver, CO',
  'London, UK',
  'Berlin, Germany',
  'Amsterdam, Netherlands',
  'Toronto, Canada',
  'Singapore',
  'Dubai, UAE',
  'Sydney, Australia',
  'Remote',
];

const COMPANY_SUGGESTIONS = [
  'Google',
  'Microsoft',
  'Amazon',
  'Apple',
  'Meta',
  'Netflix',
  'Nvidia',
  'Adobe',
  'Salesforce',
  'Oracle',
  'IBM',
  'Intel',
  'Cisco',
  'SAP',
  'Uber',
  'Airbnb',
  'Spotify',
  'Twitter / X',
  'LinkedIn',
  'Stripe',
  'Shopify',
  'Atlassian',
  'Zoom',
  'Slack',
  'Figma',
  'Notion',
  'Coinbase',
  'Palantir',
  'Snowflake',
  'Databricks',
  'TCS',
  'Infosys',
  'Wipro',
  'HCL Technologies',
  'Tech Mahindra',
  'Flipkart',
  'Swiggy',
  'Zomato',
  'Razorpay',
  'PhonePe',
  'CRED',
  'Meesho',
  'Ola',
  'Paytm',
  'Dream11',
  'Freshworks',
  'Zoho',
];

const SALARY_PRESETS = [
  { label: '3 LPA', value: 300000 },
  { label: '5 LPA', value: 500000 },
  { label: '8 LPA', value: 800000 },
  { label: '10 LPA', value: 1000000 },
  { label: '12 LPA', value: 1200000 },
  { label: '15 LPA', value: 1500000 },
  { label: '20 LPA', value: 2000000 },
  { label: '25 LPA', value: 2500000 },
  { label: '30 LPA', value: 3000000 },
  { label: '40 LPA', value: 4000000 },
  { label: '50 LPA', value: 5000000 },
  { label: '$50K', value: 50000 },
  { label: '$80K', value: 80000 },
  { label: '$100K', value: 100000 },
  { label: '$120K', value: 120000 },
  { label: '$150K', value: 150000 },
  { label: '$200K', value: 200000 },
];

const defaultPrefs: JobPreference = {
  target_roles: [],
  locations: [],
  remote_preference: 'any',
  min_salary: undefined,
  experience_level: 'mid',
  preferred_companies: [],
  excluded_companies: [],
};

/* ------------------------------------------------------------------ */
/*  Chip Input Component                                               */
/* ------------------------------------------------------------------ */
interface ChipInputProps {
  values: string[];
  onChange: (v: string[]) => void;
  suggestions: string[];
  placeholder: string;
  chipClassName: string;
}

const ChipInput: React.FC<ChipInputProps> = ({
  values,
  onChange,
  suggestions,
  placeholder,
  chipClassName,
}) => {
  const [inputValue, setInputValue] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const filtered = suggestions.filter(
    (s) =>
      !values.includes(s) &&
      s.toLowerCase().includes(inputValue.toLowerCase())
  );

  const addChip = (val: string) => {
    const trimmed = val.trim();
    if (trimmed && !values.includes(trimmed)) {
      onChange([...values, trimmed]);
    }
    setInputValue('');
    setShowSuggestions(false);
  };

  const removeChip = (val: string) => {
    onChange(values.filter((v) => v !== val));
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if ((e.key === 'Enter' || e.key === ',') && inputValue.trim()) {
      e.preventDefault();
      addChip(inputValue);
    }
    if (e.key === 'Backspace' && !inputValue && values.length > 0) {
      removeChip(values[values.length - 1]);
    }
  };

  // Close suggestions on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <div
        className="flex flex-wrap gap-2 border border-outline-variant rounded-lg bg-surface-container-low min-h-[48px] px-3 py-2 cursor-text"
        onClick={() => inputRef.current?.focus()}
      >
        {values.map((v) => (
          <span
            key={v}
            className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${chipClassName}`}
          >
            {v}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                removeChip(v);
              }}
              className="ml-0.5 hover:opacity-70 focus:outline-none"
            >
              <span className="material-symbols-outlined text-[16px]">close</span>
            </button>
          </span>
        ))}
        <input
          ref={inputRef}
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          onKeyDown={handleKeyDown}
          placeholder={values.length === 0 ? placeholder : 'Add more...'}
          className="flex-1 min-w-[120px] bg-transparent outline-none text-sm text-on-surface placeholder:text-on-surface-variant"
        />
      </div>

      {/* Suggestions dropdown */}
      {showSuggestions && inputValue && filtered.length > 0 && (
        <div className="absolute z-20 mt-1 w-full max-h-48 overflow-y-auto rounded-lg border border-outline-variant bg-surface shadow-lg">
          {filtered.slice(0, 8).map((s) => (
            <button
              key={s}
              type="button"
              className="w-full text-left px-4 py-2 text-sm text-on-surface hover:bg-surface-container-low transition-colors"
              onMouseDown={(e) => {
                e.preventDefault();
                addChip(s);
              }}
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Main Page                                                          */
/* ------------------------------------------------------------------ */
const JobSearchPage: React.FC = () => {
  const navigate = useNavigate();
  const [prefs, setPrefs] = useState<JobPreference>(defaultPrefs);
  const [loading, setLoading] = useState(false);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchPrefs = async () => {
      try {
        const res = await apiClient.get('/preferences');
        if (res.data) {
          setPrefs({ ...defaultPrefs, ...res.data });
        }
      } catch {
        // Use defaults
      }
    };
    fetchPrefs();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      await apiClient.post('/preferences', prefs);
      setSuccess('Preferences saved successfully.');
    } catch {
      setError('Failed to save preferences.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    if (prefs.target_roles.length === 0) {
      setError('Please add at least one target role to search.');
      return;
    }
    setSearching(true);
    setError('');
    setSuccess('');
    try {
      const res = await apiClient.post('/jobs/search', prefs);
      const count = res.data?.length || 0;
      setSuccess(`Found ${count} jobs! Redirecting...`);
      setTimeout(() => {
        navigate('/jobs');
      }, 1000);
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to start job search.');
    } finally {
      setSearching(false);
    }
  };

  const formatSalary = (value: number | undefined) => {
    if (!value) return '';
    if (value >= 100000) return `${(value / 100000).toFixed(value % 100000 === 0 ? 0 : 1)} LPA`;
    if (value >= 1000) return `$${(value / 1000).toFixed(0)}K`;
    return value.toString();
  };

  return (
    <div>
      {/* Header */}
      <h1 className="text-headline-xl font-bold text-on-surface">Search Preferences</h1>
      <p className="text-on-surface-variant mt-1 mb-6">
        Configure how the AutoApply Agent scouts and selects opportunities for you.
      </p>

      {/* Alerts */}
      {error && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-lg bg-error-container px-4 py-3 text-on-error-container">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">error</span>
            <span className="text-sm">{error}</span>
          </div>
          <button onClick={() => setError('')} className="hover:opacity-70">
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      )}
      {success && (
        <div className="mb-4 flex items-center justify-between gap-3 rounded-lg bg-green-50 px-4 py-3 text-green-800">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px]">check_circle</span>
            <span className="text-sm">{success}</span>
          </div>
          <button onClick={() => setSuccess('')} className="hover:opacity-70">
            <span className="material-symbols-outlined text-[18px]">close</span>
          </button>
        </div>
      )}

      {/* Form Card */}
      <div className="bg-white rounded-xl shadow p-8 space-y-8">
        {/* 1. Target Roles */}
        <div>
          <label className="flex items-center gap-2 text-base font-semibold text-on-surface mb-2">
            <span className="material-symbols-outlined text-primary text-[20px]">work_outline</span>
            Target Roles <span className="text-error">*</span>
          </label>
          <ChipInput
            values={prefs.target_roles}
            onChange={(v) => setPrefs({ ...prefs, target_roles: v })}
            suggestions={ROLE_SUGGESTIONS}
            placeholder="Type or select roles..."
            chipClassName="bg-primary/10 text-primary"
          />
          <p className="text-xs text-on-surface-variant mt-1.5">
            Suggested: Software Engineer, Data Scientist, Product Manager, DevOps Engineer
          </p>
        </div>

        <hr className="border-outline-variant" />

        {/* 2. Locations */}
        <div>
          <label className="flex items-center gap-2 text-base font-semibold text-on-surface mb-2">
            <span className="material-symbols-outlined text-primary text-[20px]">location_on</span>
            Locations
          </label>
          <ChipInput
            values={prefs.locations}
            onChange={(v) => setPrefs({ ...prefs, locations: v })}
            suggestions={LOCATION_SUGGESTIONS}
            placeholder="Type or select locations..."
            chipClassName="bg-secondary/10 text-secondary"
          />
        </div>

        <hr className="border-outline-variant" />

        {/* 3. Work Type & Compensation */}
        <div>
          <h3 className="text-base font-semibold text-on-surface mb-4">Work Type & Compensation</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Work Arrangement */}
            <div>
              <label className="block text-sm font-medium text-on-surface-variant mb-1">
                Work Arrangement
              </label>
              <select
                value={prefs.remote_preference}
                onChange={(e) =>
                  setPrefs({
                    ...prefs,
                    remote_preference: e.target.value as JobPreference['remote_preference'],
                  })
                }
                className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
              >
                <option value="any">Any</option>
                <option value="remote">Remote Only</option>
                <option value="onsite">On-site</option>
                <option value="hybrid">Hybrid</option>
              </select>
            </div>

            {/* Experience Level */}
            <div>
              <label className="block text-sm font-medium text-on-surface-variant mb-1">
                Experience Level
              </label>
              <select
                value={prefs.experience_level}
                onChange={(e) => setPrefs({ ...prefs, experience_level: e.target.value })}
                className="w-full rounded-lg border border-outline-variant bg-surface-container-low px-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
              >
                <option value="intern">Internship</option>
                <option value="entry">Entry Level (0-2 yrs)</option>
                <option value="mid">Mid Level (2-5 yrs)</option>
                <option value="senior">Senior (5-10 yrs)</option>
                <option value="lead">Lead / Staff (10+ yrs)</option>
                <option value="executive">Executive / Director</option>
              </select>
            </div>

            {/* Minimum Salary */}
            <div>
              <label className="block text-sm font-medium text-on-surface-variant mb-1">
                Minimum Annual Salary
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant text-sm">$</span>
                <select
                  value={prefs.min_salary ?? ''}
                  onChange={(e) => {
                    const val = e.target.value;
                    setPrefs({
                      ...prefs,
                      min_salary: val ? Number(val) : undefined,
                    });
                  }}
                  className="w-full rounded-lg border border-outline-variant bg-surface-container-low pl-7 pr-3 py-2.5 text-sm text-on-surface focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary"
                >
                  <option value="">No minimum</option>
                  {SALARY_PRESETS.map((sp) => (
                    <option key={sp.value} value={sp.value}>
                      {sp.label} ({sp.value.toLocaleString()})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        <hr className="border-outline-variant" />

        {/* 4. Preferred Companies */}
        <div>
          <label className="flex items-center gap-2 text-base font-semibold text-on-surface mb-1">
            <span className="material-symbols-outlined text-primary text-[20px]">business</span>
            Preferred Companies
          </label>
          <p className="text-xs text-on-surface-variant mb-2">
            Jobs from these companies will be prioritized in results.
          </p>
          <ChipInput
            values={prefs.preferred_companies}
            onChange={(v) => setPrefs({ ...prefs, preferred_companies: v })}
            suggestions={COMPANY_SUGGESTIONS.filter(
              (c) => !prefs.excluded_companies.includes(c)
            )}
            placeholder="Type or select companies..."
            chipClassName="bg-green-100 text-green-700"
          />
        </div>

        {/* 5. Excluded Companies */}
        <div>
          <label className="flex items-center gap-2 text-base font-semibold text-on-surface mb-1">
            <span className="material-symbols-outlined text-error text-[20px]">block</span>
            Excluded Companies
          </label>
          <p className="text-xs text-on-surface-variant mb-2">
            Jobs from these companies will be hidden from results.
          </p>
          <ChipInput
            values={prefs.excluded_companies}
            onChange={(v) => setPrefs({ ...prefs, excluded_companies: v })}
            suggestions={COMPANY_SUGGESTIONS.filter(
              (c) => !prefs.preferred_companies.includes(c)
            )}
            placeholder="Type or select companies..."
            chipClassName="bg-error-container text-on-error-container"
          />
        </div>

        {/* Action Buttons */}
        <div className="border-t border-outline-variant pt-8 flex flex-wrap gap-3 justify-end">
          <button
            onClick={handleSave}
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 border-2 border-outline-variant rounded-xl text-sm font-medium text-on-surface hover:bg-surface-container-low transition-colors disabled:opacity-50"
          >
            <span className="material-symbols-outlined text-[20px]">save</span>
            {loading ? 'Saving...' : 'Save Preferences'}
          </button>
          <button
            onClick={handleSearch}
            disabled={searching}
            className="inline-flex items-center gap-2 px-6 py-2.5 bg-primary text-on-primary rounded-xl text-sm font-medium shadow-lg hover:shadow-xl hover:brightness-110 transition-all disabled:opacity-50"
          >
            {searching ? (
              <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                  fill="none"
                />
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                />
              </svg>
            ) : (
              <span className="material-symbols-outlined text-[20px]">bolt</span>
            )}
            {searching ? 'Searching...' : 'Search Jobs'}
          </button>
        </div>
      </div>

      {/* Agent Insight Bento Grid */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Insight card spanning 2 cols */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow p-6 border-l-4 border-primary">
          <h3 className="text-lg font-semibold text-on-surface mb-1">Agent Insight</h3>
          <p className="text-sm text-on-surface-variant mb-4">
            Based on your preferences, here is what the agent estimates.
          </p>
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-surface-container-low rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-primary">87%</p>
              <p className="text-xs text-on-surface-variant mt-1">Match Score Avg</p>
            </div>
            <div className="bg-surface-container-low rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-secondary">12</p>
              <p className="text-xs text-on-surface-variant mt-1">Est. Daily Apps</p>
            </div>
            <div className="bg-surface-container-low rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-tertiary">High</p>
              <p className="text-xs text-on-surface-variant mt-1">Market Comp</p>
            </div>
          </div>
        </div>

        {/* Right: Quick tip */}
        <div className="bg-white rounded-xl shadow p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="material-symbols-outlined text-primary text-[24px]">tips_and_updates</span>
              <h3 className="text-lg font-semibold text-on-surface">Quick Tip</h3>
            </div>
            <p className="text-sm text-on-surface-variant">
              Adding more target roles and locations increases your job match pool. The agent will
              prioritize roles that best match your resume.
            </p>
          </div>
          <div className="mt-4 text-xs text-on-surface-variant">
            {prefs.target_roles.length} roles &middot; {prefs.locations.length} locations configured
          </div>
        </div>
      </div>
    </div>
  );
};

export default JobSearchPage;

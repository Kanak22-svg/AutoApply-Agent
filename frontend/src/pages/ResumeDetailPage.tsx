import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import apiClient from '../api/client';
import { Resume, ParsedResumeData, ExperienceEntry, EducationEntry, ProjectEntry } from '../types';

const emptyParsedData: ParsedResumeData = {
  skills: [],
  experience: [],
  education: [],
  projects: [],
  summary: '',
};

const ResumeDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [resume, setResume] = useState<Resume | null>(null);
  const [parsedData, setParsedData] = useState<ParsedResumeData>(emptyParsedData);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [newSkill, setNewSkill] = useState('');

  useEffect(() => {
    const fetchResume = async () => {
      try {
        const res = await apiClient.get(`/resumes/${id}`);
        setResume(res.data);
        setParsedData(res.data.parsed_data || emptyParsedData);
      } catch {
        setError('Failed to load resume.');
      } finally {
        setLoading(false);
      }
    };
    fetchResume();
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    setError('');
    setSuccess('');
    try {
      await apiClient.put(`/resumes/${id}`, { parsed_data: parsedData });
      setSuccess('Resume data saved successfully.');
    } catch {
      setError('Failed to save resume data.');
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    if (newSkill.trim() && !parsedData.skills.includes(newSkill.trim())) {
      setParsedData({ ...parsedData, skills: [...parsedData.skills, newSkill.trim()] });
      setNewSkill('');
    }
  };

  const removeSkill = (skill: string) => {
    setParsedData({ ...parsedData, skills: parsedData.skills.filter((s) => s !== skill) });
  };

  const updateExperience = (index: number, field: keyof ExperienceEntry, value: string) => {
    const updated = [...parsedData.experience];
    updated[index] = { ...updated[index], [field]: value };
    setParsedData({ ...parsedData, experience: updated });
  };

  const addExperience = () => {
    setParsedData({
      ...parsedData,
      experience: [...parsedData.experience, { title: '', company: '', description: '' }],
    });
  };

  const removeExperience = (index: number) => {
    setParsedData({
      ...parsedData,
      experience: parsedData.experience.filter((_, i) => i !== index),
    });
  };

  const updateEducation = (index: number, field: keyof EducationEntry, value: string) => {
    const updated = [...parsedData.education];
    updated[index] = { ...updated[index], [field]: value };
    setParsedData({ ...parsedData, education: updated });
  };

  const addEducation = () => {
    setParsedData({
      ...parsedData,
      education: [...parsedData.education, { degree: '', school: '', dates: '' }],
    });
  };

  const removeEducation = (index: number) => {
    setParsedData({
      ...parsedData,
      education: parsedData.education.filter((_, i) => i !== index),
    });
  };

  const updateProject = (index: number, field: keyof ProjectEntry, value: string) => {
    const updated = [...parsedData.projects];
    if (field === 'technologies') {
      updated[index] = { ...updated[index], technologies: value.split(',').map((t) => t.trim()) };
    } else {
      updated[index] = { ...updated[index], [field]: value };
    }
    setParsedData({ ...parsedData, projects: updated });
  };

  const addProject = () => {
    setParsedData({
      ...parsedData,
      projects: [...parsedData.projects, { name: '', description: '', technologies: [] }],
    });
  };

  const removeProject = (index: number) => {
    setParsedData({
      ...parsedData,
      projects: parsedData.projects.filter((_, i) => i !== index),
    });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-20">
        <div className="h-10 w-10 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="pb-28">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <button
          onClick={() => navigate('/resumes')}
          className="p-2 rounded-full hover:bg-surface-container-highest transition-colors"
        >
          <span className="material-symbols-outlined text-on-surface text-xl">arrow_back</span>
        </button>
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <h1 className="text-headline-xl text-on-surface truncate">
            {resume?.file_url?.split('/').pop() || 'Resume Detail'}
          </h1>
          <span className="bg-surface-container-highest text-outline text-label-md px-3 py-1 rounded-full whitespace-nowrap">
            Last updated {resume ? new Date(resume.created_at).toLocaleDateString() : ''}
          </span>
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="mb-4 flex items-center gap-2 bg-error-container text-on-error-container rounded-xl px-4 py-3">
          <span className="material-symbols-outlined text-lg">error</span>
          <span className="text-body-md flex-1">{error}</span>
          <button onClick={() => setError('')} className="hover:opacity-70">
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>
      )}
      {success && (
        <div className="mb-4 flex items-center gap-2 bg-green-50 text-green-800 rounded-xl px-4 py-3">
          <span className="material-symbols-outlined text-lg">check_circle</span>
          <span className="text-body-md flex-1">{success}</span>
          <button onClick={() => setSuccess('')} className="hover:opacity-70">
            <span className="material-symbols-outlined text-lg">close</span>
          </button>
        </div>
      )}

      {/* Skills Section */}
      <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm mb-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-primary-fixed rounded-xl flex items-center justify-center">
              <span className="material-symbols-outlined text-primary">psychology</span>
            </div>
            <h2 className="text-headline-md text-on-surface">Core Skills</h2>
          </div>
          <button className="flex items-center gap-1.5 text-primary text-label-lg hover:bg-primary/10 px-4 py-2 rounded-full transition-colors">
            <span className="material-symbols-outlined text-lg">auto_awesome</span>
            AI Suggestions
          </button>
        </div>

        {/* Skill Chips */}
        <div className="flex flex-wrap gap-2 mb-6">
          {parsedData.skills.map((skill) => (
            <span
              key={skill}
              className="inline-flex items-center gap-1.5 bg-primary/5 border border-primary/20 text-primary rounded-full px-3 py-1.5 text-label-lg"
            >
              <span className="material-symbols-outlined text-sm">check_circle</span>
              {skill}
              <button
                onClick={() => removeSkill(skill)}
                className="hover:bg-primary/10 rounded-full p-0.5 transition-colors"
              >
                <span className="material-symbols-outlined text-sm">close</span>
              </button>
            </span>
          ))}
          {parsedData.skills.length === 0 && (
            <p className="text-body-md text-outline">No skills added yet.</p>
          )}

          {/* Add Skill Button */}
          <button
            onClick={() => document.getElementById('quick-add-skill')?.focus()}
            className="inline-flex items-center gap-1 border border-dashed border-outline-variant text-outline rounded-full px-3 py-1.5 text-label-lg hover:border-primary hover:text-primary transition-colors"
          >
            <span className="material-symbols-outlined text-sm">add</span>
            Add Skill
          </button>
        </div>

        {/* Quick Add Input */}
        <div className="form-field-container max-w-sm">
          <input
            id="quick-add-skill"
            type="text"
            className="form-input"
            placeholder=" "
            value={newSkill}
            onChange={(e) => setNewSkill(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                addSkill();
              }
            }}
          />
          <label htmlFor="quick-add-skill" className="form-field-label">
            Quick Add Skill
          </label>
        </div>
      </div>

      {/* Experience Section */}
      <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm mb-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-primary-fixed rounded-xl flex items-center justify-center">
              <span className="material-symbols-outlined text-primary">work</span>
            </div>
            <h2 className="text-headline-md text-on-surface">Experience</h2>
          </div>
        </div>

        {/* Timeline */}
        <div className="relative">
          {parsedData.experience.length > 0 && (
            <div className="absolute left-[7px] top-4 bottom-4 border-l-2 border-outline-variant/40" />
          )}

          {parsedData.experience.map((exp, idx) => (
            <div key={idx} className="relative pl-10 pb-8 group">
              {/* Timeline Dot */}
              <div className="absolute left-0 top-1 w-4 h-4 rounded-full bg-primary border-2 border-surface-container-lowest z-10" />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Job Title */}
                <div className="form-field-container">
                  <input
                    type="text"
                    className="form-input"
                    placeholder=" "
                    value={exp.title}
                    onChange={(e) => updateExperience(idx, 'title', e.target.value)}
                  />
                  <label className="form-field-label">Job Title</label>
                </div>

                {/* Company */}
                <div className="form-field-container">
                  <input
                    type="text"
                    className="form-input"
                    placeholder=" "
                    value={exp.company}
                    onChange={(e) => updateExperience(idx, 'company', e.target.value)}
                  />
                  <label className="form-field-label">Company</label>
                </div>

                {/* Duration */}
                <div className="form-field-container">
                  <input
                    type="text"
                    className="form-input"
                    placeholder=" "
                    value={exp.dates || ''}
                    onChange={(e) => updateExperience(idx, 'dates', e.target.value)}
                  />
                  <label className="form-field-label">Duration</label>
                </div>

                {/* Location (placeholder for extra field) */}
                <div className="form-field-container flex items-start">
                  <div className="flex-1" />
                  <button
                    onClick={() => removeExperience(idx)}
                    className="p-2 rounded-full text-outline hover:text-error hover:bg-error-container transition-colors opacity-0 group-hover:opacity-100"
                    title="Remove entry"
                  >
                    <span className="material-symbols-outlined text-xl">delete</span>
                  </button>
                </div>

                {/* Description */}
                <div className="form-field-container sm:col-span-2">
                  <textarea
                    className="form-input min-h-[80px] resize-y"
                    placeholder=" "
                    value={exp.description || ''}
                    onChange={(e) => updateExperience(idx, 'description', e.target.value)}
                  />
                  <label className="form-field-label">Description</label>
                </div>
              </div>
            </div>
          ))}
        </div>

        {parsedData.experience.length === 0 && (
          <p className="text-body-md text-outline mb-4">No experience entries.</p>
        )}

        {/* Add Experience Button */}
        <button
          onClick={addExperience}
          className="w-full py-3 border-2 border-dashed border-outline-variant rounded-xl text-label-lg text-outline hover:border-primary hover:text-primary transition-colors flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined text-lg">add</span>
          Add Experience Entry
        </button>
      </div>

      {/* Education & Projects - Two Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Education Section */}
        <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-primary-fixed rounded-xl flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">school</span>
              </div>
              <h2 className="text-headline-md text-on-surface">Education</h2>
            </div>
            <button
              onClick={addEducation}
              className="p-2 rounded-full text-primary hover:bg-primary/10 transition-colors"
              title="Add education"
            >
              <span className="material-symbols-outlined text-xl">add</span>
            </button>
          </div>

          <div className="space-y-4">
            {parsedData.education.map((edu, idx) => (
              <div
                key={idx}
                className="p-4 border border-outline-variant/30 rounded-lg group relative"
              >
                <button
                  onClick={() => removeEducation(idx)}
                  className="absolute top-2 right-2 p-1.5 rounded-full text-outline hover:text-error hover:bg-error-container transition-colors opacity-0 group-hover:opacity-100"
                >
                  <span className="material-symbols-outlined text-lg">close</span>
                </button>
                <div className="form-field-container">
                  <input
                    type="text"
                    className="form-input"
                    placeholder=" "
                    value={edu.degree}
                    onChange={(e) => updateEducation(idx, 'degree', e.target.value)}
                  />
                  <label className="form-field-label">Degree</label>
                </div>
                <div className="form-field-container">
                  <input
                    type="text"
                    className="form-input"
                    placeholder=" "
                    value={edu.school}
                    onChange={(e) => updateEducation(idx, 'school', e.target.value)}
                  />
                  <label className="form-field-label">School</label>
                </div>
                <div className="form-field-container !mb-0">
                  <input
                    type="text"
                    className="form-input"
                    placeholder=" "
                    value={edu.dates || ''}
                    onChange={(e) => updateEducation(idx, 'dates', e.target.value)}
                  />
                  <label className="form-field-label">Dates</label>
                </div>
              </div>
            ))}
            {parsedData.education.length === 0 && (
              <p className="text-body-md text-outline text-center py-4">No education entries.</p>
            )}
          </div>
        </div>

        {/* Projects Section */}
        <div className="bg-surface-container-lowest rounded-xl p-8 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 bg-primary-fixed rounded-xl flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">code</span>
              </div>
              <h2 className="text-headline-md text-on-surface">Projects</h2>
            </div>
            <button
              onClick={addProject}
              className="p-2 rounded-full text-primary hover:bg-primary/10 transition-colors"
              title="Add project"
            >
              <span className="material-symbols-outlined text-xl">add</span>
            </button>
          </div>

          <div className="space-y-4">
            {parsedData.projects.map((proj, idx) => (
              <div
                key={idx}
                className="p-4 border border-outline-variant/30 rounded-lg group relative"
              >
                <button
                  onClick={() => removeProject(idx)}
                  className="absolute top-2 right-2 p-1.5 rounded-full text-outline hover:text-error hover:bg-error-container transition-colors opacity-0 group-hover:opacity-100"
                >
                  <span className="material-symbols-outlined text-lg">close</span>
                </button>
                <div className="flex items-center gap-2 mb-3">
                  <span className="material-symbols-outlined text-primary text-lg">link</span>
                  <div className="form-field-container flex-1 !mb-0">
                    <input
                      type="text"
                      className="form-input"
                      placeholder=" "
                      value={proj.name}
                      onChange={(e) => updateProject(idx, 'name', e.target.value)}
                    />
                    <label className="form-field-label">Project Name</label>
                  </div>
                </div>
                <div className="form-field-container">
                  <input
                    type="text"
                    className="form-input"
                    placeholder=" "
                    value={proj.technologies?.join(', ') || ''}
                    onChange={(e) => updateProject(idx, 'technologies', e.target.value)}
                  />
                  <label className="form-field-label">Technologies (comma-separated)</label>
                </div>
                <div className="form-field-container !mb-0">
                  <textarea
                    className="form-input min-h-[60px] resize-y"
                    placeholder=" "
                    value={proj.description || ''}
                    onChange={(e) => updateProject(idx, 'description', e.target.value)}
                  />
                  <label className="form-field-label">Description</label>
                </div>
              </div>
            ))}
            {parsedData.projects.length === 0 && (
              <p className="text-body-md text-outline text-center py-4">No project entries.</p>
            )}
          </div>
        </div>
      </div>

      {/* Sticky Save Bar */}
      <div className="fixed bottom-0 left-60 right-0 z-40">
        <div className="bg-surface/90 backdrop-blur-md border-t border-outline-variant/30 px-8 py-4">
          <div className="flex justify-end items-center gap-3">
            <button
              onClick={() => navigate('/resumes')}
              className="px-6 py-2.5 text-label-lg text-on-surface hover:bg-surface-container-highest rounded-full transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="px-6 py-2.5 text-label-lg bg-primary text-on-primary rounded-full hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              <span className="material-symbols-outlined text-lg">save</span>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeDetailPage;

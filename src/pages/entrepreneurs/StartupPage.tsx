import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { Rocket, DollarSign, Target, Send, FileText, Plus, Trash2, Video, Users, Milestone, MapPin } from 'lucide-react';
// import { Input } from '../../components/ui/Input';
import { Card, CardBody } from '../../components/ui/Card';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../../services/api';
import toast from 'react-hot-toast';

export const StartupSubmissionPage: React.FC = () => {
  const { user } = useAuth();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    startupName: '',
    industry: '',
    pitchTitle: '',
    problemSolved: '',
    solution: '',
    fundingGoal: '', 
    equityOffered: '',
    videoLink: '',
    milestones: [''],
    teamSize: '',
    location: ''
  });

  const isFormValid = formData.startupName && formData.industry && formData.pitchTitle && formData.problemSolved && formData.solution && formData.fundingGoal && formData.equityOffered;

  const addMilestone = () => setFormData({ ...formData, milestones: [...formData.milestones, ''] });
  const removeMilestone = (index: number) => {
    const newMilestones = formData.milestones.filter((_, i) => i !== index);
    setFormData({ ...formData, milestones: newMilestones });
  };

  // Focus style string - Jo aapne black border manga
  const focusInputStyle = "focus:border-black focus:ring-0 border-gray-300 transition-all duration-200 outline-none";
const handleSubmit = async (e: React.FormEvent, status: 'draft' | 'published') => {
  e.preventDefault();

  // 1. Validation check
  if (!isFormValid && status === 'published') {
    toast.error("Sari zaroori fields bharein!");
    return;
  }

  setLoading(true);
  try {
   
    const payload = { 
      ...formData, 
      status, 
      fundingGoal: Number(formData.fundingGoal), 
      equityOffered: Number(formData.equityOffered) 
    };

    console.log("Submitting with Token:", localStorage.getItem('token'));

    const response = await apiClient.post('/pitches', payload); 
    
    if (response.status === 201 || response.status === 200) {
      toast.success(status === 'published' ? "Pitch Live ho gayi!" : "Draft Save ho gaya!");
    }
  } catch (error: any) {
    console.error("Submission Error:", error.response?.data);
    const msg = error.response?.data?.message || "Error saving pitch.";
    toast.error(msg);
  } finally {
    setLoading(false);
  }
};

  return (
    // Static Container: Height fix aur internal scroll
    <div className="h-screen flex flex-col bg-gray-50 overflow-hidden">
      <div className="flex-1 overflow-y-auto p-6 lg:p-10 custom-scrollbar">
        <div className="max-w-4xl mx-auto">
          
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-gray-900">Pitch Your Vision</h1>
            <p className="text-sm text-gray-500">Fill the details to connect with investors.</p>
          </div>

          <form className="space-y-6 pb-20">
            {/* Section 1: Basic Info */}
            {/* Updated Section 1: Basic Info with Team & Location */}
<Card className="border border-gray-200 shadow-sm rounded-xl">
  <CardBody className="p-6 space-y-4">
    <div className="flex items-center gap-2 mb-2 text-blue-600">
      <Rocket size={18} />
      <h2 className="text-sm font-bold uppercase tracking-wider">Identity</h2>
    </div>
    
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-1">
        <label className="text-xs font-semibold text-gray-600">Startup Name *</label>
        <input 
          className={`w-full p-2 text-sm bg-white border rounded-md ${focusInputStyle}`}
          placeholder="Nexus AI" 
          value={formData.startupName}
          onChange={(e) => setFormData({...formData, startupName: e.target.value})}
        />
      </div>
      <div className="space-y-1">
        <label className="text-xs font-semibold text-gray-600">Industry *</label>
        <select 
          className={`w-full p-2 text-sm bg-white border rounded-md ${focusInputStyle}`}
          value={formData.industry}
          onChange={(e) => setFormData({...formData, industry: e.target.value})}
        >
          <option value="">Select...</option>
          <option value="fintech">FinTech</option>
          <option value="saas">SaaS</option>
          <option value="ai">AI / ML</option>
          <option value="solar">Solar Energy</option>
        </select>
      </div>

      {/* Nayi Fields: Team Size aur Location */}
      <div className="space-y-1">
        <label className="text-xs font-semibold text-gray-600">Team Size *</label>
        <div className="flex items-center gap-2">
           <Users size={16} className="text-gray-400" />
           <input 
            type="number"
            className={`w-full p-2 text-sm bg-white border rounded-md ${focusInputStyle}`}
            placeholder="e.g. 5" 
            value={formData.teamSize}
            onChange={(e) => setFormData({...formData, teamSize: e.target.value})}
          />
        </div>
      </div>
      <div className="space-y-1">
        <label className="text-xs font-semibold text-gray-600">Location (City, Country) *</label>
        <div className="flex items-center gap-2">
           <MapPin size={16} className="text-gray-400" />
           <input 
            className={`w-full p-2 text-sm bg-white border rounded-md ${focusInputStyle}`}
            placeholder="e.g. Lahore, Pakistan" 
            value={formData.location || ''} 
            onChange={(e) => setFormData({...formData, location: e.target.value})}
          />
        </div>
      </div>
    </div>
  </CardBody>
</Card>

            {/* Section 2: Deep Dive (TextArea with Focus Style) */}
            <Card className="border border-gray-200 shadow-sm rounded-xl">
              <CardBody className="p-6 space-y-4">
                <div className="flex items-center gap-2 mb-2 text-purple-600">
                  <Target size={18} />
                  <h2 className="text-sm font-bold uppercase tracking-wider">The Pitch</h2>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-600">One-line Pitch *</label>
                    <input 
                      className={`w-full p-2 text-sm bg-white border rounded-md ${focusInputStyle}`}
                      value={formData.pitchTitle}
                      onChange={(e) => setFormData({...formData, pitchTitle: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-600">The Problem *</label>
                    <textarea 
                      rows={3}
                      className={`w-full p-3 text-sm bg-white border rounded-md ${focusInputStyle}`}
                      placeholder="Explain the problem..."
                      value={formData.problemSolved}
                      onChange={(e) => setFormData({...formData, problemSolved: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-600">The Solution *</label>
                    <textarea 
                      rows={3}
                      className={`w-full p-3 text-sm bg-white border rounded-md ${focusInputStyle}`}
                      placeholder="Explain your solution..."
                      value={formData.solution}
                      onChange={(e) => setFormData({...formData, solution: e.target.value})}
                    />
                  </div>
                </div>
              </CardBody>
            </Card>

            {/* Section 3: Finance */}
            <Card className="border border-gray-200 shadow-sm rounded-xl">
              <CardBody className="p-6 space-y-4">
                <div className="flex items-center gap-2 mb-2 text-green-600">
                  <DollarSign size={18} />
                  <h2 className="text-sm font-bold uppercase tracking-wider">Financials</h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-600">Goal ($) *</label>
                    <input 
                      type="number"
                      className={`w-full p-2 text-sm bg-white border rounded-md ${focusInputStyle}`}
                      value={formData.fundingGoal}
                      onChange={(e) => setFormData({...formData, fundingGoal: e.target.value})}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-gray-600">Equity (%) *</label>
                    <input 
                      type="number" 
                      className={`w-full p-2 text-sm bg-white border rounded-md ${focusInputStyle}`}
                      value={formData.equityOffered}
                      onChange={(e) => setFormData({...formData, equityOffered: e.target.value})}
                    />
                  </div>
                </div>
              </CardBody>
            </Card>

            {/* Bottom Buttons - Sticky-like feel */}
            <div className="flex justify-end gap-3 pt-4">
              <button 
                type="button" 
                onClick={(e) => handleSubmit(e, 'draft')}
                className="px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-md transition-all"
              >
                Save Draft
              </button>
              <button 
                type="button"
                onClick={(e) => handleSubmit(e, 'published')}
                disabled={!isFormValid || loading}
                className={`px-6 py-2 text-sm font-bold text-white rounded-md transition-all ${
                  isFormValid ? 'bg-black hover:bg-gray-800 shadow-md' : 'bg-gray-300 cursor-not-allowed'
                }`}
              >
                {loading ? '...' : 'Publish Pitch'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
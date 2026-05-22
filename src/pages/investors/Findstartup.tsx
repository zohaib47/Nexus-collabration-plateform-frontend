import React, { useState, useEffect } from 'react';
import { Search, Filter, MapPin, MessageCircle, Eye, Calendar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Input } from '../../components/ui/Input';
import { Card, CardBody } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { MeetingModal } from '../../components/meetings/MeetingModal'; 
import apiClient from '../../services/api';
import toast from 'react-hot-toast';

export const Findstartup: React.FC = () => {
  const navigate = useNavigate();
  const [pitches, setPitches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [industryFilter, setIndustryFilter] = useState('All');
  const [locationFilter, setLocationFilter] = useState('All');
  
  // Meeting Modal State
  const [selectedPitch, setSelectedPitch] = useState<any>(null);

  useEffect(() => {
    const fetchPitches = async () => {
      try {
        setLoading(true);
        const res = await apiClient.get('/pitches/all');
        setPitches(res.data);
      } catch (err) {
        toast.error("Failed to load pitches");
      } finally {
        setLoading(false);
      }
    };
    fetchPitches();
  }, []);

  const filteredPitches = pitches.filter(p => {
    const matchesSearch = p.startupName?.toLowerCase().includes(search.toLowerCase()) || 
                          p.pitchTitle?.toLowerCase().includes(search.toLowerCase());
    const matchesIndustry = industryFilter === 'All' || p.industry === industryFilter;
    const matchesLocation = locationFilter === 'All' || p.location === locationFilter;
    return matchesSearch && matchesIndustry && matchesLocation;
  });

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white p-6 rounded-2xl shadow-sm border">
        <h1 className="text-xl md:text-2xl font-bold text-gray-800">Discover Startup Pitches</h1>
        <div className="w-full md:w-96">
          <Input 
            placeholder="Search by name or title..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            startAdornment={<Search size={18} className="text-gray-400" />}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar */}
        <aside className="lg:col-span-1">
          <Card className="p-5 border-none shadow-sm sticky top-20">
            <h3 className="font-bold mb-4 flex items-center gap-2 text-gray-700">
              <Filter size={18} /> Filters
            </h3>
            <div className="space-y-4">
              <select onChange={(e) => setIndustryFilter(e.target.value)} className="w-full border-gray-200 p-2.5 rounded-xl text-sm">
                <option value="All">All Industries</option>
                <option value="fintech">FinTech</option>
                <option value="ai">AI</option>
              </select>
              <select onChange={(e) => setLocationFilter(e.target.value)} className="w-full border-gray-200 p-2.5 rounded-xl text-sm">
                <option value="All">All Locations</option>
                {[...new Set(pitches.map(p => p.location).filter(Boolean))].map((loc, i) => (
                  <option key={i} value={loc as string}>{loc as string}</option>
                ))}
              </select>
            </div>
          </Card>
        </aside>

        {/* Grid */}
        <main className="lg:col-span-3">
          {loading ? (
            <div className="text-center py-20">Loading...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredPitches.map((p) => (
                <Card key={p._id} className="border-none shadow-sm hover:shadow-lg transition-shadow">
                  <CardBody className="p-5 space-y-4 flex flex-col h-full">
                    <div className="flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-lg">{p.startupName}</h3>
                        <span className="text-[10px] bg-blue-50 text-blue-700 px-2 py-1 rounded-full uppercase font-bold">{p.industry}</span>
                      </div>
                      <button onClick={() => navigate(`/chat/${p.entrepreneurId?._id}`)} className="p-2 bg-gray-100 rounded-full hover:bg-blue-600 hover:text-white transition">
                        <MessageCircle size={18} />
                      </button>
                    </div>

                    <p className="text-sm text-gray-600 line-clamp-2 flex-grow">{p.pitchTitle}</p>

                    {/* Stats */}
                    <div className="grid grid-cols-3 gap-2 bg-gray-50 p-3 rounded-xl text-center">
                      <div><p className="text-[9px] text-gray-400 font-bold uppercase">Goal</p><p className="text-xs font-bold">{p.fundingGoal || "N/A"}</p></div>
                      <div><p className="text-[9px] text-gray-400 font-bold uppercase">Equity</p><p className="text-xs font-bold">{p.equityOffered || 0}%</p></div>
                      <div><p className="text-[9px] text-gray-400 font-bold uppercase">Team</p><p className="text-xs font-bold">{p.teamSize || 0}</p></div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-2 pt-2 mt-auto">
                      <Button onClick={() => navigate(`/pitch-details/${p._id}`)} className="flex-1 bg-white border border-gray-200 text-gray-700 hover:bg-gray-50">
                        <Eye size={16} className="mr-2" /> View
                      </Button>
                      <Button onClick={() => setSelectedPitch(p)} className="flex-1 bg-blue-600 hover:bg-blue-700">
                        <Calendar size={16} className="mr-2" /> Meet
                      </Button>
                    </div>
                  </CardBody>
                </Card>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Meeting Modal Trigger */}
      {selectedPitch && (
        <MeetingModal 
          entrepreneurId={selectedPitch.entrepreneurId?._id} 
          onClose={() => setSelectedPitch(null)} 
        />
      )}
    </div>
  );
};
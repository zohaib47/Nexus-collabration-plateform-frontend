import React, { useState, useEffect, useMemo } from 'react';
import { Search, Filter, Loader2, AlertCircle, MessageSquare, X, Send } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Input } from '../../components/ui/Input';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { InvestorCard } from '../../components/investor/InvestorCard';
import { entrepreneurService } from '../../services/entrepreneurService';
import apiClient from '../../services/api'; // 🔥 Database mein message bhejny ke liye apiClient
import toast from 'react-hot-toast';

export const FindInvestorsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStages, setSelectedStages] = useState<string[]>([]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [investors, setInvestors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // 🔥 Popup States
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [activeInvestor, setActiveInvestor] = useState<any>(null);
  const [quickMessage, setQuickMessage] = useState('');
  const [sendingMessage, setSendingMessage] = useState(false);

  useEffect(() => {
    const loadInvestors = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await entrepreneurService.getAllInvestors();
        setInvestors(data);
      } catch (err: any) {
        console.error("Error fetching investors:", err);
        setError("Unable to connect to the Nexus Backend. Please check your server or connection.");
        toast.error("Failed to load investors data");
      } finally {
        setLoading(false);
      }
    };
    loadInvestors();
  }, []);

  const allStages = useMemo(() => Array.from(new Set(investors.flatMap(i => i.investmentStage || []))), [investors]);
  const allInterests = useMemo(() => Array.from(new Set(investors.flatMap(i => i.investmentInterests || []))), [investors]);

  const filteredInvestors = useMemo(() => {
    return investors.filter(investor => {
      const matchesSearch = searchQuery === '' || 
        investor.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        investor.bio?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        investor.investmentInterests?.some((interest: string) => 
          interest.toLowerCase().includes(searchQuery.toLowerCase())
        );
      
      const matchesStages = selectedStages.length === 0 ||
        investor.investmentStage?.some((stage: string) => selectedStages.includes(stage));
      
      const matchesInterests = selectedInterests.length === 0 ||
        investor.investmentInterests?.some((interest: string) => selectedInterests.includes(interest));
      
      return matchesSearch && matchesStages && matchesInterests;
    });
  }, [searchQuery, selectedStages, selectedInterests, investors]);

  // 🔥 Message Icon Click Handler
  const handleOpenMessagePopup = (investor: any) => {
    setActiveInvestor(investor);
    setIsPopupOpen(true);
    setQuickMessage(''); // Reset text box
  };

  const handleSendMessage = async (e: React.FormEvent) => {
  e.preventDefault();
  if (!quickMessage.trim() || !activeInvestor) return;

  const receiverId = activeInvestor.id || activeInvestor._id;

  try {
    setSendingMessage(true);
    
    await apiClient.post('/messages/send', {
      receiverId: receiverId,
      content: quickMessage.trim(),
    });

    toast.success(`Message sent to ${activeInvestor.name || 'Investor'}!`);
    setIsPopupOpen(false); 
    setQuickMessage('');   
    

  } catch (err) {
    console.error("Error sending quick message:", err);
    toast.error("Failed to send message. Please try again.");
  } finally {
    setSendingMessage(false);
  }
};

  const toggleFilter = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, value: string) => {
    setList(prev => prev.includes(value) ? prev.filter(item => item !== value) : [...prev, value]);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-50/30">
        <Loader2 className="animate-spin text-primary-600 mb-4" size={48} />
        <p className="text-gray-500 font-bold tracking-widest uppercase text-xs">Syncing Nexus Database...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-md mx-auto mt-20 p-8 text-center bg-white rounded-3xl shadow-xl border border-red-100">
        <div className="bg-red-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <AlertCircle className="text-red-500" size={32} />
        </div>
        <h2 className="text-gray-900 font-black text-xl mb-2">Connection Error</h2>
        <p className="text-gray-500 text-sm mb-6">{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="w-full py-3 bg-primary-600 text-white rounded-xl font-bold shadow-lg shadow-primary-600/30 hover:bg-primary-700 transition-all"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-[1600px] mx-auto space-y-8 p-6 lg:p-10 animate-in fade-in duration-700 relative">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black text-gray-900 tracking-tight">Find Investors</h1>
          <p className="text-gray-500 mt-2 font-medium">Discover and connect with top-tier venture capitals and angels.</p>
        </div>
        <div className="bg-primary-600/10 px-4 py-2 rounded-2xl border border-primary-600/20">
             <span className="text-primary-700 font-black text-sm">{filteredInvestors.length} Matches Found</span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <aside className="lg:col-span-3 space-y-6">
          <div className="sticky top-24">
            <div className="bg-white border border-gray-100 shadow-sm rounded-2xl overflow-hidden">
              <div className="p-6 border-b border-gray-50">
                <h2 className="text-xl font-semibold text-gray-800 tracking-tight">Filters</h2>
              </div>
              <div className="p-6 space-y-8">
                <section>
                  <h3 className="text-sm font-medium text-gray-500 mb-4">Investment Stage</h3>
                  <div className="flex flex-wrap gap-2">
                    {allStages.map((stage) => {
                      const isActive = selectedStages.includes(stage);
                      return (
                        <button
                          key={stage}
                          onClick={() => toggleFilter(selectedStages, setSelectedStages, stage)}
                          className={`px-4 py-1.5 rounded-lg text-sm transition-all border ${
                            isActive 
                              ? 'bg-primary-50 border-primary-200 text-primary-700 font-medium' 
                              : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                          }`}
                        >
                          {stage}
                        </button>
                      );
                    })}
                  </div>
                </section>

                <section>
                  <h3 className="text-sm font-medium text-gray-500 mb-4">Investment Interests</h3>
                  <div className="flex flex-wrap gap-2">
                    {allInterests.map((interest) => {
                      const isActive = selectedInterests.includes(interest);
                      return (
                        <button
                          key={interest}
                          onClick={() => toggleFilter(selectedInterests, setSelectedInterests, interest)}
                          className={`px-4 py-1.5 rounded-lg text-sm transition-all border ${
                            isActive 
                              ? 'bg-blue-50 border-blue-200 text-blue-700 font-medium' 
                              : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300'
                          }`}
                        >
                          {interest}
                        </button>
                      );
                    })}
                  </div>
                </section>

                <section>
                  <h3 className="text-sm font-medium text-gray-500 mb-4">Location</h3>
                  <div className="space-y-3">
                    {['San Francisco, CA', 'New York, NY', 'Boston, MA'].map(loc => (
                      <div key={loc} className="flex items-center text-gray-600 hover:text-primary-600 cursor-pointer transition-colors group">
                        <Search size={14} className="text-gray-400 group-hover:text-primary-600 mr-3" />
                        <span className="text-sm">{loc}</span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            </div>
          </div>
        </aside>
        
        <main className="lg:col-span-9 space-y-8">
          <div className="bg-white p-2 rounded-[2rem] shadow-xl shadow-gray-200/40 overflow-hidden border border-gray-50">
            <Input
              placeholder="Search by name, expertise, or startup keywords..."
              value={searchQuery}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) => setSearchQuery(e.target.value)}
              startAdornment={<Search size={20} className="text-gray-400 ml-2" />}
              fullWidth
              className="border-none focus:ring-0 text-lg py-4"
            />
          </div>
          
          {filteredInvestors.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {filteredInvestors.map((investor, index) => {
                const safeKey = investor.id || investor._id || `inv-${index}`;
                
                return (
                  <div key={safeKey} className="relative group">
                     <InvestorCard investor={investor} />
                     <button 
                      onClick={() => handleOpenMessagePopup(investor)} // 🔥 POPUP Trigger here
                      className="absolute top-4 right-4 p-3 bg-white/80 backdrop-blur-md rounded-2xl shadow-lg border border-white/50 text-primary-600 hover:bg-primary-600 hover:text-white transition-all transform hover:scale-110"
                      title="Send Quick Message"
                     >
                       <MessageSquare size={20} />
                     </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-[3rem] border-2 border-dashed border-gray-100 p-20 text-center">
              <div className="bg-gray-50 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search size={40} className="text-gray-300" />
              </div>
              <h3 className="text-2xl font-black text-gray-900 mb-2">No Results Found</h3>
              <p className="text-gray-500 max-w-xs mx-auto mb-8">We couldn't find any investors matching your current criteria. Try expanding your search.</p>
              <button 
                onClick={() => {setSearchQuery(''); setSelectedStages([]); setSelectedInterests([]);}}
                className="px-8 py-3 bg-gray-900 text-white rounded-2xl font-bold hover:bg-black transition-all"
              >
                Reset All Filters
              </button>
            </div>
          )}
        </main>
      </div>

      {/* 🔥 PRE-BUILD MODAL / POPUP COMPONENT (Royal Smooth Finish) */}
      {isPopupOpen && activeInvestor && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-md animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-[2.5rem] shadow-2xl border border-gray-100 overflow-hidden transform transition-all scale-100 animate-in zoom-in-95 duration-200">
            
            {/* Modal Header */}
            <div className="p-6 bg-gradient-to-r from-gray-900 to-slate-800 text-white flex items-center justify-between">
              <div>
                <span className="text-xs text-primary-300 font-bold tracking-widest uppercase">Direct Pitch</span>
                <h3 className="text-xl font-bold tracking-tight">Message to {activeInvestor.name}</h3>
              </div>
              <button 
                onClick={() => setIsPopupOpen(false)}
                className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-all"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleSendMessage} className="p-6 space-y-4 bg-white">
              <div className="text-sm text-gray-500 bg-gray-50 p-4 rounded-2xl border border-gray-100">
                💡 <strong>Tip:</strong> Keep your first contact brief. Introduce yourself and mention why your startup aligns with their investment interests.
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Your Message</label>
                <textarea
                  rows={4}
                  required
                  value={quickMessage}
                  onChange={(e) => setQuickMessage(e.target.value)}
                  placeholder="Type your introductory message here..."
                  className="w-full p-4 border border-gray-200 rounded-2xl text-gray-800 focus:outline-none focus:ring-2 focus:ring-primary-500/20 focus:border-primary-500 transition-all resize-none placeholder-gray-400 text-sm"
                />
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPopupOpen(false)}
                  className="w-1/3 py-3 border border-gray-200 text-gray-600 rounded-xl font-semibold text-sm hover:bg-gray-50 transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendingMessage || !quickMessage.trim()}
                  className="w-2/3 py-3 bg-gray-900 text-white rounded-xl font-bold text-sm shadow-lg shadow-gray-900/20 hover:bg-black transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {sendingMessage ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Sending...</span>
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      <span>Send Message</span>
                    </>
                  )}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}
    </div>
  );
};
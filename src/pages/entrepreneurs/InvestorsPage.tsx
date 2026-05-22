import React, { useState, useEffect } from 'react';
import { Search, Filter, MapPin, Loader2, AlertCircle } from 'lucide-react';
import { Input } from '../../components/ui/Input';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { InvestorCard } from '../../components/investor/InvestorCard';
import { entrepreneurService } from '../../services/entrepreneurService';

export const InvestorsPage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStages, setSelectedStages] = useState<string[]>([]);
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [investors, setInvestors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadInvestors = async () => {
      try {
        setLoading(true);
        setError(null);
        
        const data = await entrepreneurService.getAllInvestors();
        setInvestors(data);
      } catch (err: any) {
        console.error("Error fetching investors:", err);
        setError("Backend se connection nahi ho saka. Token ya Server check karein.");
      } finally {
        setLoading(false);
      }
    };
    loadInvestors();
  }, []);

  const allStages = Array.from(new Set(investors.flatMap(i => i.investmentStage || [])));
  const allInterests = Array.from(new Set(investors.flatMap(i => i.investmentInterests || [])));

  const filteredInvestors = investors.filter(investor => {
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

  const toggleFilter = (list: string[], setList: React.Dispatch<React.SetStateAction<string[]>>, value: string) => {
    setList(prev => prev.includes(value) ? prev.filter(item => item !== value) : [...prev, value]);
  };


  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-64">
        <Loader2 className="animate-spin text-primary-600 mb-2" size={40} />
        <p className="text-gray-500 font-medium tracking-wide">Syncing with Nexus Backend...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center bg-red-50 rounded-xl border border-red-200 m-4">
        <AlertCircle className="mx-auto text-red-500 mb-4" size={40} />
        <h2 className="text-red-800 font-bold text-lg">Connection Failed</h2>
        <p className="text-red-600">{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="mt-4 px-6 py-2 bg-red-600 text-white rounded-lg font-bold hover:bg-red-700"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in p-4 lg:p-8">
      <div>
        <h1 className="text-3xl font-extrabold text-gray-900">Find Investors</h1>
        <p className="text-gray-600">Real-time matching for your startup based on Nexus database</p>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">

        {/* Sidebar Filters */}
        <div className="space-y-6">
          <Card className="shadow-md">
            <CardHeader className="border-b bg-gray-50/50 pb-4">
              <div className="flex items-center gap-2 text-gray-800">
                <Filter size={18} className="text-primary-600" />
                <h2 className="text-lg font-bold">Smart Filters</h2>
              </div>
            </CardHeader>
            <CardBody className="space-y-8 pt-4">
              <div>
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Investment Stage</h3>
                <div className="space-y-2">
                  {allStages.map(stage => (
                    <label key={stage} className="flex items-center space-x-3 cursor-pointer p-1 hover:bg-primary-50 rounded-md transition-all group">
                      <input 
                        type="checkbox" 
                        checked={selectedStages.includes(stage)}
                        onChange={() => toggleFilter(selectedStages, setSelectedStages, stage)}
                        className="w-4 h-4 rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                      />
                      <span className="text-sm font-medium text-gray-600 group-hover:text-primary-700">{stage}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Interests</h3>
                <div className="flex flex-wrap gap-2">
                  {allInterests.map(interest => (
                    <div 
                      key={interest} 
                      onClick={() => toggleFilter(selectedInterests, setSelectedInterests, interest)}
                      className="cursor-pointer transform hover:scale-105 transition-transform"
                    >
                      <Badge variant={selectedInterests.includes(interest) ? 'primary' : 'gray'}>
                        {interest}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest mb-4">Regions</h3>
                <div className="space-y-2">
                  {['San Francisco, CA', 'New York, NY', 'Boston, MA'].map(loc => (
                    <div key={loc} className="flex items-center text-sm font-medium text-gray-500 hover:text-primary-600 cursor-pointer p-1 transition-colors">
                      <MapPin size={14} className="mr-2" />
                      {loc}
                    </div>
                  ))}
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
        
        {/* Results Area */}
        
        <div className="lg:col-span-3 space-y-6">
          <div className="flex flex-col sm:flex-row items-center gap-4 bg-white p-2 rounded-xl shadow-sm border border-gray-100">
            <div className="w-full">
              <Input
                placeholder="Search by name, expertise, or keywords..."
                value={searchQuery}
                onChange={(e: any) => setSearchQuery(e.target.value)}
                startAdornment={<Search size={20} className="text-gray-400" />}
                className="border-none focus:ring-0 text-lg"
                fullWidth
              />
            </div>
            <div className="whitespace-nowrap bg-primary-50 px-4 py-2 rounded-lg text-sm font-bold text-primary-700">
              {filteredInvestors.length} Investors Match
            </div>
          </div>
          
          {filteredInvestors.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredInvestors.map(investor => (
                <InvestorCard
                  key={investor.id}
                  investor={investor}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border-2 border-dashed border-gray-100 p-20 text-center shadow-inner">
              <div className="bg-gray-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Search size={32} className="text-gray-300" />
              </div>
              <p className="text-gray-500 text-xl font-medium">No investors found matching these criteria.</p>
              <button 
                onClick={() => {setSearchQuery(''); setSelectedStages([]); setSelectedInterests([]);}}
                className="mt-6 text-primary-600 font-black hover:text-primary-800 transition-colors uppercase text-sm tracking-widest"
              >
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
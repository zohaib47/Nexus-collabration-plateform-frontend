import React, { useState, useEffect } from 'react';
import { Search, Filter, MapPin } from 'lucide-react';
import { Input } from '../../components/ui/Input';
import { Card, CardHeader, CardBody } from '../../components/ui/Card';
import { EntrepreneurCard } from '../../components/entrepreneur/EntrepreneurCard';
import apiClient from '../../services/api';

export const EntrepreneursPage: React.FC = () => {
  const [entrepreneurs, setEntrepreneurs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);
  const [selectedFundingRange, setSelectedFundingRange] = useState<string[]>([]);

  useEffect(() => {
    const fetchEntrepreneurs = async () => {
      try {
        setLoading(true);
        const res = await apiClient.get('/users/entrepreneurs');
        setEntrepreneurs(res.data);
      } catch (err) {
        console.error("Error fetching entrepreneurs:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchEntrepreneurs();
  }, []);

  const allIndustries = Array.from(new Set(entrepreneurs.map(e => e.industry).filter(Boolean)));
  const fundingRanges = ['< $500K', '$500K - $1M', '$1M - $5M', '> $5M'];

  const filteredEntrepreneurs = entrepreneurs.filter(entrepreneur => {
    const matchesSearch = searchQuery === '' || 
      entrepreneur.fullName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entrepreneur.startupName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entrepreneur.industry?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entrepreneur.pitchSummary?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesIndustry = selectedIndustries.length === 0 ||
      selectedIndustries.includes(entrepreneur.industry);
    
    const matchesFunding = selectedFundingRange.length === 0 || 
      selectedFundingRange.some(range => {
        const amount = parseInt((entrepreneur.fundingNeeded || '0').replace(/[^0-9]/g, ''));
        switch (range) {
          case '< $500K': return amount < 500;
          case '$500K - $1M': return amount >= 500 && amount <= 1000;
          case '$1M - $5M': return amount > 1000 && amount <= 5000;
          case '> $5M': return amount > 5000;
          default: return true;
        }
      });
    
    return matchesSearch && matchesIndustry && matchesFunding;
  });

  const toggleIndustry = (industry: string) => {
    setSelectedIndustries(prev => prev.includes(industry) ? prev.filter(i => i !== industry) : [...prev, industry]);
  };
  
  const toggleFundingRange = (range: string) => {
    setSelectedFundingRange(prev => prev.includes(range) ? prev.filter(r => r !== range) : [...prev, range]);
  };

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">Find Startups</h1>
          <p className="text-gray-500 mt-1">Discover promising ventures curated for your portfolio</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500 bg-gray-100 px-4 py-2 rounded-full">
           <Filter size={16} />
           <span>Showing <strong>{filteredEntrepreneurs.length}</strong> results</span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        <div className="space-y-6">
          <Card className="p-4 shadow-sm border-gray-100">
            <h2 className="text-lg font-medium text-gray-900 mb-4">Filters</h2>
            <div className="space-y-6">
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-2">Industry</h3>
                {allIndustries.map(industry => (
                  <button key={industry} onClick={() => toggleIndustry(industry)} className={`block w-full text-left px-3 py-2 rounded-md text-sm ${selectedIndustries.includes(industry) ? 'bg-primary-50 text-primary-700' : 'text-gray-700 hover:bg-gray-50'}`}>
                    {industry}
                  </button>
                ))}
              </div>
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-2">Funding Range</h3>
                {fundingRanges.map(range => (
                  <button key={range} onClick={() => toggleFundingRange(range)} className={`block w-full text-left px-3 py-2 rounded-md text-sm ${selectedFundingRange.includes(range) ? 'bg-primary-50 text-primary-700' : 'text-gray-700 hover:bg-gray-50'}`}>
                    {range}
                  </button>
                ))}
              </div>
            </div>
          </Card>
        </div>
        
        <div className="lg:col-span-3 space-y-6">
          <Input placeholder="Search startups by name, industry, or keywords..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} startAdornment={<Search size={18} />} fullWidth />
          
          {loading ? (
             <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[1,2,3,4].map((i) => <div key={i} className="h-64 bg-gray-100 animate-pulse rounded-2xl" />)}
             </div>
          ) : filteredEntrepreneurs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredEntrepreneurs.map(e => (
                <EntrepreneurCard 
                   key={e.id} 
                   entrepreneur={{
                     ...e,
                     pitchSummary: e.pitchSummary || "This entrepreneur hasn't provided a pitch summary yet.",
                     fundingNeeded: e.fundingNeeded || "N/A"
                   }} 
                />
              ))}
            </div>
          ) : (
            <div className="h-96 flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-3xl bg-gray-50/50">
              <div className="text-4xl mb-4">🔍</div>
              <h3 className="text-lg font-semibold text-gray-900">No results found</h3>
              <p className="text-gray-500 text-sm mt-1">Try adjusting your filters or search terms.</p>
              <button onClick={() => {setSearchQuery(''); setSelectedIndustries([]); setSelectedFundingRange([]);}} className="mt-4 text-primary-600 font-medium hover:underline">
                Clear all filters
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
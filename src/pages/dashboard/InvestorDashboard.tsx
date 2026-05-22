import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Users, PieChart, Filter, Search, PlusCircle, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { EntrepreneurCard } from '../../components/entrepreneur/EntrepreneurCard';
import { useAuth } from '../../context/AuthContext';
import apiClient from '../../services/api'; // Axios instance
import toast from 'react-hot-toast';

export const InvestorDashboard: React.FC = () => {
  const { user } = useAuth();
  const [startups, setStartups] = useState<any[]>([]); 
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndustries, setSelectedIndustries] = useState<string[]>([]);
  
  if (!user) return null;

  // Data Fetching
  useEffect(() => {
    const fetchStartups = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get('/pitches/all');
        setStartups(response.data);
      } catch (error) {
        toast.error("Startups load karne mein masla aaya");
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    fetchStartups();
  }, []);

  const filteredStartups = startups.filter(startup => {
    const matchesSearch = searchQuery === '' || 
      startup.entrepreneurName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      startup.startupName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      startup.industry?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      startup.pitchSummary?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesIndustry = selectedIndustries.length === 0 || 
      selectedIndustries.includes(startup.industry);
    
    return matchesSearch && matchesIndustry;
  });
  

  const industries = Array.from(new Set(startups.map(s => s.industry)));

  const toggleIndustry = (industry: string) => {
    setSelectedIndustries(prevSelected => 
      prevSelected.includes(industry)
        ? prevSelected.filter(i => i !== industry)
        : [...prevSelected, industry]
    );
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header section... */}
      
      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
         <Card className="bg-primary-50">
            <CardBody>
                <p className="text-sm text-primary-700">Total Startups</p>
                <h3 className="text-xl font-semibold">{startups.length}</h3>
            </CardBody>
         </Card>
         {/* ... baqi stats cards ... */}
      </div>

      {/* Featured Startups Grid */}
      <Card>
        <CardHeader>
          <h2 className="text-lg font-medium text-gray-900">Featured Startups</h2>
        </CardHeader>
        
        <CardBody>
          {loading ? (
            <div className="flex justify-center py-10"><Loader2 className="animate-spin" /></div>
          ) : filteredStartups.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredStartups.map(startup => (
                <EntrepreneurCard
                  key={startup._id} // MongoDB ID
                  entrepreneur={startup}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <p>No startups found.</p>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
};
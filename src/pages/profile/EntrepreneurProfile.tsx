import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MessageCircle, Users, Calendar, Building2, MapPin, UserCircle, FileText, DollarSign, Send } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';
import { Entrepreneur } from '../../types';
import toast from 'react-hot-toast';
import apiClient from '../../services/api'; 
import { EditProfileModal } from "../../components/profile/EditProfileModal";

export const EntrepreneurProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user: currentUser } = useAuth();
  const profileId = id || currentUser?.id;
  
  const [currentProfile, setCurrentProfile] = useState<any | null>(null); // Type loose flexibility for instant UI rendering
  const [loading, setLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [hasRequestedCollaboration, setHasRequestedCollaboration] = useState<boolean>(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!profileId) return;
      try {
        setLoading(true);
        const res = await apiClient.get(`/users/${profileId}`);
        setCurrentProfile(res.data);
        
        if (currentUser?.role === 'investor') {
          const collabCheck = await apiClient.get(`/collaborations/check/${currentUser.id}/${profileId}`);
          setHasRequestedCollaboration(collabCheck.data.exists);
        }
      } catch (err: any) {
        console.error("Backend Fetch Error:", err);
        toast.error("Could not fetch profile data");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [profileId, currentUser]);

  const isCurrentUser = currentUser?.id === currentProfile?.id || currentUser?.id === currentProfile?._id;
  const isInvestor = currentUser?.role === 'investor';

  const handleSendRequest = async () => {
    if (isInvestor && currentUser && profileId) {
      try {
        await apiClient.post(`/collaborations/request`, {
          investorId: currentUser.id,
          entrepreneurId: profileId,
          message: `I'm interested in learning more about ${currentProfile?.startupName || 'your startup'} and would like to explore potential investment opportunities.`
        });
        setHasRequestedCollaboration(true);
        toast.success("Collaboration request sent!");
      } catch (err) {
        toast.error("Failed to send request");
      }
    }
  };

  // FIX: Pure atomic shallow copying execution framework
  const handleProfileUpdate = (updatedUser: any) => {
    setCurrentProfile((prev: any) => ({
      ...prev,
      ...updatedUser
    }));
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-32">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!currentProfile) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Profile not found</h2>
        <p className="text-gray-600 mt-2">The requested database entry does not exist.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 animate-fade-in bg-gray-50/50">
      
      <Card className="border border-gray-200/80 shadow-sm">
        <CardBody className="sm:flex sm:items-start sm:justify-between p-6">
          <div className="sm:flex sm:space-x-6 items-center">
            <Avatar
              src={currentProfile.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentProfile.fullName || 'User')}&background=random`}
              alt={currentProfile.fullName}
              size="xl"
              className="mx-auto sm:mx-0 ring-4 ring-white shadow"
            />
            
            <div className="mt-4 sm:mt-0 text-center sm:text-left space-y-1.5">
              <h1 className="text-2xl font-bold text-gray-900 tracking-tight">{currentProfile.fullName}</h1>
              <p className="text-gray-600 font-medium flex items-center justify-center sm:justify-start text-sm">
                <Building2 size={16} className="mr-1.5 text-gray-400" />
                Founder at <span className="text-gray-900 ml-1 font-semibold">{currentProfile.startupName || 'Stealth Startup'}</span>
              </p>
              
              <div className="flex flex-wrap gap-2 justify-center sm:justify-start pt-1">
                <Badge variant="primary" className="bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-0.5 rounded-md text-xs font-semibold">{currentProfile.industry || 'Technology'}</Badge>
                <Badge variant="gray" className="flex items-center text-xs"><MapPin size={12} className="mr-1" />{currentProfile.location || 'Remote'}</Badge>
                <Badge variant="accent" className="bg-amber-50 text-amber-700 border border-amber-200 flex items-center text-xs"><Calendar size={12} className="mr-1" />Founded {currentProfile.foundedYear || '2026'}</Badge>
                <Badge variant="secondary" className="flex items-center text-xs"><Users size={12} className="mr-1" />{currentProfile.teamSize || '1'} team members</Badge>
              </div>
            </div>
          </div>
          
          <div className="mt-6 sm:mt-0 flex gap-2 justify-center">
            {isCurrentUser ? (
              <Button variant="outline" leftIcon={<UserCircle size={18} />} onClick={() => setIsModalOpen(true)} className="border-gray-300 hover:bg-gray-50 text-gray-700 font-medium shadow-sm">
                Edit Profile
              </Button>
            ) : (
              <>
                <Link to={`/chat/${currentProfile.id || currentProfile._id}`}>
                  <Button variant="outline" leftIcon={<MessageCircle size={18} />}>Message</Button>
                </Link>
                {isInvestor && (
                  <Button leftIcon={<Send size={18} />} disabled={hasRequestedCollaboration} onClick={handleSendRequest}>
                    {hasRequestedCollaboration ? 'Request Sent' : 'Request Collaboration'}
                  </Button>
                )}
              </>
            )}
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card className="border border-gray-200/80 shadow-sm">
            <CardHeader className="border-b border-gray-100 bg-white py-4 px-6"><h2 className="text-lg font-bold text-gray-900">About</h2></CardHeader>
            <CardBody className="p-6">
              <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">{currentProfile.bio || "No biography added yet."}</p>
            </CardBody>
          </Card>
          
          {/* Startup Overview Card with Fallbacks */}
          <Card className="border border-gray-200/80 shadow-sm">
            <CardHeader className="border-b border-gray-100 bg-white py-4 px-6"><h2 className="text-lg font-bold text-gray-900">Startup Overview</h2></CardHeader>
            <CardBody className="p-6 space-y-5">
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">Problem Statement</h3>
                <p className="text-gray-600 text-sm mt-1.5 leading-relaxed">{currentProfile.problemStatement || "No problem statement provided."}</p>
              </div>
              <hr className="border-gray-100" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">Solution</h3>
                <p className="text-gray-600 text-sm mt-1.5 leading-relaxed">{currentProfile.solution || "No solution roadmap provided."}</p>
              </div>
              <hr className="border-gray-100" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">Market Opportunity</h3>
                <p className="text-gray-600 text-sm mt-1.5 leading-relaxed">{currentProfile.marketOpportunity || "No market research details provided."}</p>
              </div>
              <hr className="border-gray-100" />
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">Competitive Advantage</h3>
                <p className="text-gray-600 text-sm mt-1.5 leading-relaxed">{currentProfile.competitiveAdvantage || "No custom benchmarks provided."}</p>
              </div>
            </CardBody>
          </Card>

          <Card className="border border-gray-200/80 shadow-sm">
            <CardHeader className="border-b border-gray-100 bg-white py-4 px-6 flex justify-between items-center">
              <h2 className="text-lg font-bold text-gray-900">Team</h2>
              <span className="text-xs text-gray-500 font-medium">{currentProfile.teamSize || 1} members</span>
            </CardHeader>
            <CardBody className="p-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center p-3.5 border border-gray-200/70 rounded-xl bg-white shadow-sm max-w-sm">
                  <Avatar src={currentProfile.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentProfile.fullName)}`} size="md" className="mr-3 shadow-inner" alt=''/>
                  <div>
                    <h3 className="text-sm font-bold text-gray-900">{currentProfile.fullName}</h3>
                    <p className="text-xs text-gray-500 font-medium mt-0.5">Founder & CEO</p>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>
        
        <div className="space-y-6">
          <Card className="border border-gray-200/80 shadow-sm">
            <CardHeader className="border-b border-gray-100 bg-white py-4 px-6"><h2 className="text-lg font-bold text-gray-900">Funding</h2></CardHeader>
            <CardBody className="p-6 space-y-4">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Current Round</p>
                <div className="flex items-center text-2xl font-extrabold text-amber-600 mt-1">
                  <DollarSign size={24} className="-mr-1 stroke-[2.5]" />
                  <span>{currentProfile.fundingNeeded || '0'}</span>
                </div>
              </div>
              <div className="pt-2 border-t border-gray-100">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Valuation</p>
                <p className="text-sm font-bold text-gray-800 mt-0.5">{currentProfile.valuation || 'Undisclosed'}</p>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      <EditProfileModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        user={{
          id: currentProfile.id || currentProfile._id || '',
          fullName: currentProfile.fullName || '',
          startupName: currentProfile.startupName || '',
          bio: currentProfile.bio || '',
          avatarUrl: currentProfile.avatarUrl || '',
          industry: currentProfile.industry || '',
          location: currentProfile.location || '',
          foundedYear: currentProfile.foundedYear || '',
          teamSize: currentProfile.teamSize || '',
          fundingNeeded: currentProfile.fundingNeeded || '',
          valuation: currentProfile.valuation || '',
          problemStatement: currentProfile.problemStatement || '',
          solution: currentProfile.solution || '',
          marketOpportunity: currentProfile.marketOpportunity || '',
          competitiveAdvantage: currentProfile.competitiveAdvantage || ''
        }}
        onUpdate={handleProfileUpdate}
      />
    </div>
  );
};
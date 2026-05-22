import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { MessageCircle, Building2, MapPin, UserCircle, BarChart3, Briefcase, DollarSign } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { useAuth } from '../../context/AuthContext';
import toast from 'react-hot-toast';
import apiClient from '../../services/api'; 
import { EditProfileModal } from "../../components/profile/EditProfileModal"; 

export const InvestorProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user: currentUser } = useAuth();
  const profileId = id || currentUser?.id;
  
  const [currentProfile, setCurrentProfile] = useState<any | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!profileId) return;
      try {
        setLoading(true);
        const res = await apiClient.get(`/users/${profileId}`);
        setCurrentProfile(res.data);
      } catch (err: any) {
        console.error("Backend Fetch Error:", err);
        toast.error("Could not fetch investor profile");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [profileId]);

  // 🔥 FIXED: Direct state mutation update takay modal save hotay hi Cloudinary image UI par live show ho jaye
  const handleProfileUpdate = (updatedUser: any) => {
    setCurrentProfile((prev: any) => ({
      ...prev,
      ...updatedUser,
      avatarUrl: updatedUser?.avatarUrl || prev?.avatarUrl // explicitly linking the incoming dynamic image URL
    }));
  };

  const isCurrentUser = currentUser?.id === currentProfile?.id || currentUser?.id === currentProfile?._id;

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
        <h2 className="text-2xl font-bold text-gray-900">Investor not found</h2>
        <p className="text-gray-600 mt-2">The profile you're looking for doesn't exist.</p>
      </div>
    );
  }

  // Fallback avatar link generator in case URL is temporarily blank
  const defaultAvatar = `https://ui-avatars.com/api/?name=${encodeURIComponent(currentProfile?.fullName || 'User')}&background=random`;

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 animate-fade-in bg-gray-50/50">
      {/* Header */}
      <Card className="border border-gray-200/80 shadow-sm">
        <CardBody className="sm:flex sm:items-start sm:justify-between p-6">
          <div className="sm:flex sm:space-x-6 items-center">
            {/* 🔥 UPDATED: Dynamic live Cloudinary image with fallback handling */}
            <Avatar
              src={currentProfile.avatarUrl || defaultAvatar}
              alt={currentProfile.fullName}
              size="xl"
              status={currentProfile.isOnline ? 'online' : 'offline'}
              className="mx-auto sm:mx-0 ring-4 ring-white shadow object-cover"
            />
            <div className="mt-4 sm:mt-0 text-center sm:text-left space-y-1.5">
              <h1 className="text-2xl font-bold text-gray-900">{currentProfile.fullName}</h1>
              <p className="text-gray-600 font-medium flex items-center justify-center sm:justify-start text-sm">
                <Building2 size={16} className="mr-1.5 text-gray-400" />
                Investor • {currentProfile.totalInvestments || 0} investments
              </p>
              <div className="flex flex-wrap gap-2 justify-center sm:justify-start pt-1">
                <Badge variant="primary" className="flex items-center text-xs">
                  <MapPin size={12} className="mr-1" />
                  {currentProfile.location || 'San Francisco, CA'}
                </Badge>
              </div>
            </div>
          </div>
          
          <div className="mt-6 sm:mt-0 flex gap-2 justify-center">
            {isCurrentUser ? (
              <Button variant="outline" leftIcon={<UserCircle size={18} />} onClick={() => setIsModalOpen(true)}>Edit Profile</Button>
            ) : (
              <Link to={`/chat/${currentProfile.id || currentProfile._id}`}>
                <Button variant="outline" leftIcon={<MessageCircle size={18} />}>Message</Button>
              </Link>
            )}
          </div>
        </CardBody>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border border-gray-200/80 shadow-sm">
            <CardHeader className="border-b border-gray-100 bg-white py-4 px-6"><h2 className="text-lg font-bold text-gray-900">About</h2></CardHeader>
            <CardBody className="p-6"><p className="text-gray-600 text-sm">{currentProfile.bio || "No bio available."}</p></CardBody>
          </Card>

          <Card className="border border-gray-200/80 shadow-sm">
            <CardHeader className="border-b border-gray-100 bg-white py-4 px-6"><h2 className="text-lg font-bold text-gray-900">Investment Interests</h2></CardHeader>
            <CardBody className="p-6 space-y-4">
              <div>
                <h3 className="text-xs font-bold uppercase text-gray-500">Industries</h3>
                <div className="flex flex-wrap gap-2 mt-2">
                  {currentProfile.investmentInterests && currentProfile.investmentInterests.length > 0 ? (
                    currentProfile.investmentInterests.map((item: string, i: number) => <Badge key={i} variant="primary">{item}</Badge>)
                  ) : (
                    <span className="text-xs text-gray-400 italic">No business sectors specified</span>
                  )}
                </div>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <Card className="border border-gray-200/80 shadow-sm">
            <CardHeader className="border-b border-gray-100 bg-white py-4 px-6"><h2 className="text-lg font-bold text-gray-900">Investment Details</h2></CardHeader>
            <CardBody className="p-6 space-y-4">
              <div>
                <p className="text-xs font-semibold text-gray-400 uppercase">Investment Range</p>
                <p className="text-lg font-bold text-gray-900">
                  {currentProfile.minimumInvestment || '$0'} - {currentProfile.maximumInvestment || 'Unspecified'}
                </p>
              </div>
            </CardBody>
          </Card>

          <Card className="border border-gray-200/80 shadow-sm">
            <CardHeader className="border-b border-gray-100 bg-white py-4 px-6"><h2 className="text-lg font-bold text-gray-900">Stats</h2></CardHeader>
            <CardBody className="p-6 space-y-3">
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span className="text-sm">Avg. ROI</span>
                <span className="font-bold">{currentProfile.avgRoi || 'N/A'}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded">
                <span className="text-sm">Exits</span>
                <span className="font-bold">{currentProfile.successfulExits || 0}</span>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      <EditProfileModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        user={currentProfile}
        onUpdate={handleProfileUpdate}
      />
    </div>
  );
};
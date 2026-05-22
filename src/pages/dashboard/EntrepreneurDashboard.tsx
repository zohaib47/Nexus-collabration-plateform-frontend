import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Users, Bell, Calendar, TrendingUp, AlertCircle, PlusCircle, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import { Card, CardBody, CardHeader } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { CollaborationRequestCard } from '../../components/collaboration/CollaborationRequestCard';
import { InvestorCard } from '../../components/investor/InvestorCard';
import { useAuth } from '../../context/AuthContext';
import { CollaborationRequest, Investor, DashboardStats } from '../../types';
import { entrepreneurService } from '../../services/entrepreneurService';
// import { ChatMessage } from '../../components/chat/ChatMessage';

export const EntrepreneurDashboard: React.FC = () => {
  const { user } = useAuth();
  
  // States for API data
  const [collaborationRequests, setCollaborationRequests] = useState<CollaborationRequest[]>([]);
  const [recommendedInvestors, setRecommendedInvestors] = useState<Investor[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      if (!user?.id) return;
      
      setLoading(true);
      try {
        // Vite environment mein async/await use karna best hai API calls ke liye
        const [requestsData, investorsData, statsData] = await Promise.all([
          entrepreneurService.getRequests(user.id),
          entrepreneurService.getRecommendedInvestors(),
          entrepreneurService.getStats()
        ]);

        setCollaborationRequests(requestsData);
        setRecommendedInvestors(investorsData.slice(0, 3));
        setStats(statsData);
      } catch (error) {
        console.error("Dashboard data load error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user?.id]);

  const handleRequestStatusUpdate = async (requestId: string, status: 'accepted' | 'rejected') => {
    try {
      // Backend par update bhejna zaroori hai
      await entrepreneurService.updateRequestStatus(requestId, status);
      
      // UI update (Optimistic update ya refetch)
      setCollaborationRequests(prevRequests => 
        prevRequests.map(req => 
          req.id === requestId ? { ...req, status } : req
        )
      );
    } catch (error) {
      toast.error("Dashboard load nahi ho saka. Backend routes check karein.");
      console.error("Status update failed:", error);

    }
  };

  if (!user) return null;

  // Loading state handling for better UX
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-primary-600 mb-2" />
        <p className="text-gray-500">Syncing your dashboard...</p>
      </div>
    );
  }

  const pendingRequests = collaborationRequests.filter(req => req.status === 'pending');

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header section remains mostly same for UI consistency */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome, {user.fullName}</h1>
          <p className="text-gray-600">Here's what's happening with your startup today</p>
        </div>
        <Link to="/investors">
          <Button leftIcon={<PlusCircle size={18} />}>Find Investors</Button>
        </Link>
      </div>
      
      {/* Summary cards with Dynamic Data */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pending Requests */}
<Card className="bg-white/70 backdrop-blur-md border border-white/40 shadow-xl rounded-[2rem] overflow-hidden transition-all hover:scale-[1.02]">          <CardBody>
            <div className="flex items-center">
              <div className="p-3 bg-primary-100 rounded-full mr-4">
                <Bell size={20} className="text-primary-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-primary-700">Pending Requests</p>
                <h3 className="text-xl font-semibold text-primary-900">{pendingRequests.length}</h3>
              </div>
            </div>
          </CardBody>
        </Card>
        
        {/* Connections Card */}
          <Card className="bg-secondary/70 backdrop-blur-md border border-white/40 shadow-xl rounded-[2rem] overflow-hidden transition-all hover:scale-[1.02]">
          <CardBody>
            <div className="flex items-center">
              <div className="p-3 bg-secondary-100 rounded-full mr-4">
                <Users size={20} className="text-secondary-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-secondary-700">Total Connections</p>
                <h3 className="text-xl font-semibold text-secondary-900">
                  {collaborationRequests.filter(req => req.status === 'accepted').length}
                </h3>
              </div>
            </div>
          </CardBody>
        </Card>
        
        {/* Upcoming Meetings (Stat from Backend) */}
        <Card className="bg-accent-50 backdrop-blur-md border border-white/40 shadow-xl rounded-[2rem] overflow-hidden transition-all hover:scale-[1.02]">
          <CardBody>
            <div className="flex items-center">
              <div className="p-3 bg-accent-100 rounded-full mr-4">
                <Calendar size={20} className="text-accent-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-accent-700">Upcoming Meetings</p>
                <h3 className="text-xl font-semibold text-accent-900">{stats?.upcomingMeetings || 0}</h3>
              </div>
            </div>
          </CardBody>
        </Card>
        
        {/* Profile Views (Stat from Backend) */}
        <Card className="bg-success-50 backdrop-blur-md border border-white/40 shadow-xl rounded-[2rem] overflow-hidden transition-all hover:scale-[1.02]">
          <CardBody>
            <div className="flex items-center">
              <div className="p-3 bg-green-100 rounded-full mr-4">
                <TrendingUp size={20} className="text-success-700" />
              </div>
              <div>
                <p className="text-sm font-medium text-success-700">Profile Views</p>
                <h3 className="text-xl font-semibold text-success-900">{stats?.profileViews || 0}</h3>
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Collaboration requests list */}
        <div className="lg:col-span-2 space-y-4">
          <Card>
            <CardHeader className="flex justify-between items-center">
              <h2 className="text-lg font-medium text-gray-900">Collaboration Requests</h2>
              <Badge variant="primary">{pendingRequests.length} pending</Badge>
            </CardHeader>
            <CardBody>
              {collaborationRequests.length > 0 ? (
                <div className="space-y-4">
                  {collaborationRequests.map(request => (
                    <CollaborationRequestCard
                      key={request.id}
                      request={request}
                      onStatusUpdate={handleRequestStatusUpdate}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                   {/* Empty State UI */}
                   <AlertCircle size={40} className="mx-auto text-gray-400 mb-2" />
                   <p className="text-gray-600">No requests found.</p>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
        
        {/* Recommended Investors Section */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="flex justify-between items-center">
              <h2 className="text-lg font-medium text-gray-900">Recommended Investors</h2>
              <Link to="/investors" className="text-sm font-medium text-primary-600 hover:text-primary-500">View all</Link>
            </CardHeader>
            <CardBody className="space-y-4">
              {recommendedInvestors.map(investor => (
                <InvestorCard key={investor.id} investor={investor} showActions={false} />
              ))}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
};
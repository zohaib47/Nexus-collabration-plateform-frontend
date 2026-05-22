import React, { useState, useEffect } from 'react';
import { Users, PieChart, Calendar, Loader2, TrendingUp } from 'lucide-react';
import { Card, CardBody } from '../../components/ui/Card';
import apiClient from '../../services/api';

interface DashboardData {
  startups: any[];
  meetings: any[];
  entrepreneurs: string[];
}

export const InvestorDashboard: React.FC = () => {
  const [data, setData] = useState<DashboardData>({ startups: [], meetings: [], entrepreneurs: [] });
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [pitchesRes, meetingsRes] = await Promise.all([
          apiClient.get('/pitches/all'),
          apiClient.get('/meetings/my-calendar') // Fix: Using correct endpoint
        ]);
        
        // Filter: Sirf PENDING meetings dikhayenge
        const pending = meetingsRes.data.filter((m: any) => m.status === 'PENDING');
        
        setData({
          startups: pitchesRes.data,
          meetings: pending,
          entrepreneurs: [...new Set(pitchesRes.data.map((p: any) => p.entrepreneurId?._id))].filter(Boolean) as string[]
        });
      } catch (err) {
        console.error("Error loading dashboard:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const stats = [
    { title: "Total Pitches", count: data.startups.length, icon: PieChart, color: "text-blue-600" },
    { title: "Total Entrepreneurs", count: data.entrepreneurs.length, icon: Users, color: "text-purple-600" },
    { title: "Pending Meetings", count: data.meetings.length, icon: Calendar, color: "text-amber-600" },
    { title: "Active Deals", count: "0", icon: TrendingUp, color: "text-green-600" },
  ];

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin" size={40} /></div>;

  return (
    <div className="p-6 space-y-8 bg-gray-50 min-h-screen">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <Card key={i} className="hover:shadow-lg transition-all border-l-4 border-l-blue-500">
            <CardBody className="flex items-center justify-between p-5">
              <div>
                <p className="text-sm font-medium text-gray-500">{stat.title}</p>
                <h3 className="text-2xl font-bold mt-1">{stat.count}</h3>
              </div>
              <div className={`p-3 rounded-full bg-gray-100 ${stat.color}`}>
                <stat.icon size={24} />
              </div>
            </CardBody>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold mb-4">Latest Startup Pitches</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
             {data.startups
               .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
               .slice(0, 4)
               .map((p: any) => {
                 const isNew = (new Date().getTime() - new Date(p.createdAt).getTime()) < (24 * 60 * 60 * 1000);
                 return (
                   <Card key={p._id} className="p-4 border relative hover:shadow-md transition">
                      {isNew && <span className="absolute top-2 right-2 bg-red-500 text-white text-[8px] font-bold px-1.5 py-0.5 rounded animate-pulse">NEW</span>}
                      <div className="flex justify-between items-center">
                        <span className="font-bold">{p.startupName}</span>
                        <span className="text-[10px] bg-gray-200 px-2 rounded-full uppercase">{p.industry}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-2 line-clamp-2">{p.pitchSummary || "No summary provided"}</p>
                      <p className="text-[10px] text-gray-400 mt-2 font-semibold">By: {p.entrepreneurId?.fullName || "Founder"}</p>
                   </Card>
                 );
               })}
          </div>
        </div>

        <Card className="p-6">
          <h3 className="font-bold mb-4 flex items-center gap-2">
            <Calendar size={18} /> Upcoming Meetings
          </h3>
          {data.meetings.length > 0 ? (
            <div className="space-y-4">
               {data.meetings.map((m: any) => (
                  <div key={m._id} className="text-sm border-b pb-2">
                     <p className="font-semibold">{m.title || "New Meeting"}</p>
                     <p className="text-xs text-gray-500">{new Date(m.startTime).toLocaleString()}</p>
                  </div>
               ))}
            </div>
          ) : (
            <p className="text-sm text-gray-400">No pending meetings found.</p>
          )}
        </Card>
      </div>
    </div>
  );
};
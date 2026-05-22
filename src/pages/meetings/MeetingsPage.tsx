import React, { useEffect, useState } from 'react';
import { meetingService } from '../../services/meetingService';
import { MeetingCard } from '../../components/meetings/MeetingCard';
import { useAuth } from '../../context/AuthContext';

export const MeetingsPage: React.FC = () => {
  const [meetings, setMeetings] = useState([]);
  const { user } = useAuth(); // AuthContext se user role milega

  const fetchMeetings = async () => {
    const res = await meetingService.getMeetings();
    setMeetings(res.data);
  };

  useEffect(() => { fetchMeetings(); }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Your Meetings</h1>
      <div className="grid gap-4">
        {meetings.map((m: any) => (
          <MeetingCard key={m._id} meeting={m} role={user?.role} onUpdate={fetchMeetings} />
        ))}
      </div>
    </div>
  );
};
import React from 'react';
import { meetingService } from '../../services/meetingService';
import { Button } from '../ui/Button';

export const MeetingCard = ({ meeting, role, onUpdate }: any) => {
  const handleUpdate = async (status: string) => {
    await meetingService.updateStatus(meeting._id, status);
    onUpdate(); // List refresh karein
  };

  return (
    <div className="border p-4 rounded-lg shadow-sm flex justify-between items-center">
      <div>
        <h3 className="font-bold">{meeting.purpose}</h3>
        <p className="text-sm text-gray-500">Status: <span className="font-bold">{meeting.status}</span></p>
      </div>

      <div className="flex gap-2">
        {/* Entrepreneur: Accept/Reject buttons */}
        {role === 'entrepreneur' && meeting.status === 'pending' && (
          <>
            <Button onClick={() => handleUpdate('scheduled')} className="bg-green-600">Accept</Button>
            <Button onClick={() => handleUpdate('cancelled')} className="bg-red-600">Reject</Button>
          </>
        )}
        
        {/* Scheduled hai toh Join Button */}
        {meeting.status === 'scheduled' && (
          <Button onClick={() => window.open(meeting.meetLink)}>Join Meeting</Button>
        )}
      </div>
    </div>
  );
};
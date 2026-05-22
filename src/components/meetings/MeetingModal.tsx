import { useState } from 'react';
import { Button } from '../../components/ui/Button'
import { meetingService } from '../../services/meetingService';
import toast from 'react-hot-toast';

export const MeetingModal = ({ entrepreneurId, onClose }: any) => {
  // Fields ko DTO ke mutabiq set karein
  const [formData, setFormData] = useState({ 
    startTime: '', 
    endTime: '', 
    title: '', 
    description: '' 
  });

  const handleSubmit = async () => {
    try {
      // Backend DTO ke mutabiq data structure
      await meetingService.requestMeeting({
        inviteeId: entrepreneurId,
        startTime: new Date(formData.startTime).toISOString(),
        endTime: new Date(formData.endTime).toISOString(),
        title: formData.title,
        description: formData.description
      });
      onClose();
    } catch (error: any) {
  // Yeh line aapko batayegi ke kahan masla hai
  console.log("Backend error details:", error.response?.data?.message);
  toast.error(JSON.stringify(error.response?.data?.message)); 
}
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
      <div className="bg-white p-6 rounded-lg w-96 space-y-3">
        <h3 className="font-bold">Schedule Meeting</h3>
        <input 
          type="text" 
          placeholder="Meeting Title" 
          onChange={(e) => setFormData({...formData, title: e.target.value})} 
          className="w-full border p-2 rounded" 
        />
        <label className="text-xs">Start Time</label>
        <input 
          type="datetime-local" 
          onChange={(e) => setFormData({...formData, startTime: e.target.value})} 
          className="w-full border p-2 rounded" 
        />
        <label className="text-xs">End Time</label>
        <input 
          type="datetime-local" 
          onChange={(e) => setFormData({...formData, endTime: e.target.value})} 
          className="w-full border p-2 rounded" 
        />
        <textarea 
          placeholder="Description" 
          onChange={(e) => setFormData({...formData, description: e.target.value})} 
          className="w-full border p-2 rounded" 
        />
        <Button onClick={handleSubmit} className="mt-4 w-full">Send Request</Button>
      </div>
    </div>
  );
};
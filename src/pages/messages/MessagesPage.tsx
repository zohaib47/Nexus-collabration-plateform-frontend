import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom'; 
import { useAuth } from '../../context/AuthContext';
import { ChatUserList } from '../../components/chat/ChatUserList';
import { ChatBox } from '../../components/chat/ChatBox';
import { User, ChatConversation } from '../../types';
import apiClient from '../../services/api'; 

export const MessagesPage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams(); 
  const recipientId = searchParams.get('recipientId'); 
  
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [selectedPartner, setSelectedPartner] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Helper function to mark notifications as read
  const markNotificationsAsRead = async (partnerId: string) => {
    try {
      await apiClient.patch(`/messages/read/${partnerId}`);
    } catch (err) {
      console.error("Failed to mark notifications as read:", err);
    }
  };

  // Helper to handle selection
  const handleSelectPartner = (partner: User) => {
    setSelectedPartner(partner);
    markNotificationsAsRead(partner.id); // Chat khulte hi read mark karo
  };

  useEffect(() => {
    const fetchConversations = async () => {
      try {
        setLoading(true);
        const res = await apiClient.get('/messages/conversations');
        const incomingData = Array.isArray(res.data) ? res.data : (res.data?.conversations || []);
        setConversations(incomingData);

        if (recipientId) {
          const existingChat = incomingData.find((c: any) => {
            const pId = c.otherUser?.id || c.otherUser?._id;
            return pId === recipientId;
          });
          
          if (existingChat) {
            handleSelectPartner(existingChat.otherUser);
          } else {
            const userRes = await apiClient.get(`/users/${recipientId}`).catch(() => 
              apiClient.get(`/users/profile/${recipientId}`)
            );
            if (userRes && userRes.data) {
              handleSelectPartner(userRes.data);
            }
          }
        }
      } catch (err) {
        console.error("Error loading chats:", err);
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchConversations();
  }, [user, recipientId]);

  if (!user) return <div className="p-10 text-center font-semibold text-gray-500">Please Login</div>;

  return (
    <div className="flex h-[calc(100vh-8rem)] bg-white rounded-2xl shadow-sm border overflow-hidden animate-in fade-in duration-500">
      <div className="w-1/3 border-r overflow-y-auto bg-white">
        <div className="p-5 border-b bg-gray-50/60 font-bold text-gray-800 text-lg tracking-tight">All Chats</div>
        {loading ? (
          <div className="p-6 text-sm text-gray-400 font-medium animate-pulse">Loading conversations...</div>
        ) : (
          <ChatUserList 
            conversations={conversations} 
            onSelectPartner={handleSelectPartner} // Updated to use our helper
          />
        )}
      </div>

      <div className="w-2/3 bg-gray-50/30">
        {selectedPartner ? (
          <ChatBox currentUser={user} partner={selectedPartner} />
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-gray-400 p-8 text-center space-y-3">
             <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center border shadow-inner text-2xl">📩</div>
             <div>
               <p className="font-semibold text-gray-700">No Chat Selected</p>
               <p className="text-xs text-gray-400 mt-1 max-w-xs">Select a professional from the list to start collaborating.</p>
             </div>
          </div>
        )}
      </div>
    </div>
  );
};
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

  // 1. Conversations Load Karne Ka Hook
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        setLoading(true);
        // 🔥 FIXED: axios ko apiClient se replace kiya taake JWT Token sath jaye
        const res = await apiClient.get('/messages/conversations');
        const incomingData = Array.isArray(res.data) ? res.data : (res.data?.conversations || []);
        setConversations(incomingData);

        // 🔥 AGAR URL MEIN RECIPIENT ID HAI: Toh direct chat kholo!
        if (recipientId) {
          // Check karein kya ye banda pehle se active chat list mein hai?
          // Dono keys (otherUser aur partner) ko check kar letay hain safe side ke liye
          const existingChat = incomingData.find((c: any) => {
            const pId = c.otherUser?.id || c.otherUser?._id || c.partner?.id || c.partner?._id;
            return pId === recipientId;
          });
          
          if (existingChat) {
            setSelectedPartner(existingChat.otherUser || (existingChat as any).partner);
          } else {
            // Agar bilkul pehli baar baat ho rahi hai, toh backend se investor/user ki detail mangwayein
            // 🔥 FIXED: Nest.js ke routing structure ke mutabiq profile ya base user endpoint use karein
            const userRes = await apiClient.get(`/users/${recipientId}`).catch(() => 
              apiClient.get(`/users/profile/${recipientId}`)
            );
            
            if (userRes && userRes.data) {
              setSelectedPartner(userRes.data);
            }
          }
        }
      } catch (err) {
        console.error("Error loading chats:", err);
        setConversations([]); 
      } finally {
        setLoading(false);
      }
    };

    if (user) fetchConversations();
  }, [user, recipientId]); // Jab user badle ya url ka recipientId badle, tab refresh ho

  if (!user) return <div className="p-10 text-center font-semibold text-gray-500">Please Login</div>;

  return (
    <div className="flex h-[calc(100vh-8rem)] bg-white rounded-2xl shadow-sm border overflow-hidden animate-in fade-in duration-500">
      
      {/* Left Side: List of Chats */}
      <div className="w-1/3 border-r overflow-y-auto bg-white">
        <div className="p-5 border-b bg-gray-50/60 font-bold text-gray-800 text-lg tracking-tight">All Chats</div>
        {loading ? (
          <div className="p-6 text-sm text-gray-400 font-medium animate-pulse">Loading conversations...</div>
        ) : (
          <ChatUserList 
            conversations={conversations} 
            onSelectPartner={(p: User) => setSelectedPartner(p)} 
          />
        )}
      </div>

      {/* Right Side: Chat Message Window */}
      <div className="w-2/3 bg-gray-50/30">
        {selectedPartner ? (
          <ChatBox currentUser={user} partner={selectedPartner} />
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-gray-400 p-8 text-center space-y-3">
             <div className="w-16 h-16 rounded-full bg-gray-50 flex items-center justify-center border shadow-inner text-2xl">
               📩
             </div>
             <div>
               <p className="font-semibold text-gray-700">No Chat Selected</p>
               <p className="text-xs text-gray-400 mt-1 max-w-xs">Select a professional from the list or send a direct pitch to start collaborating.</p>
             </div>
          </div>
        )}
      </div>

    </div>
  );
};
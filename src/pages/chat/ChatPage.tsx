import React, { useState, useEffect, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { Send, Phone, Video, Info, Smile, MessageCircle } from 'lucide-react';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { ChatMessage } from '../../components/chat/ChatMessage';
import { ChatUserList } from '../../components/chat/ChatUserList';
import { useAuth } from '../../context/AuthContext';
import { Message } from '../../types';
import apiClient from '../../services/api'; // 🔥 API Client use karein

export const ChatPage: React.FC = () => {
  const { userId } = useParams<{ userId: string }>();
  const { user: currentUser } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [conversations, setConversations] = useState<any[]>([]);
  const [chatPartner, setChatPartner] = useState<any>(null); // State for partner
  const messagesEndRef = useRef<null | HTMLDivElement>(null);
  
  // 1. Fetch Conversations
  useEffect(() => {
    const fetchConversations = async () => {
      try {
        const res = await apiClient.get('/messages/conversations');
        setConversations(res.data);
      } catch (err) { console.error(err); }
    };
    if (currentUser) fetchConversations();
  }, [currentUser]);
  
  // 2. Fetch Messages & Partner Details
  useEffect(() => {
    const fetchData = async () => {
      if (currentUser && userId) {
        // Fetch Messages
        const msgRes = await apiClient.get(`/messages/chat/${userId}`);
        setMessages(msgRes.data);
        
        // Fetch Partner Details
        const userRes = await apiClient.get(`/users/${userId}`);
        setChatPartner(userRes.data);
      }
    };
    fetchData();
  }, [currentUser, userId]);
  
  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);
  
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !currentUser || !userId) return;
    
    try {
      const res = await apiClient.post('/messages/send', {
        receiverId: userId,
        content: newMessage
      });
      
      setMessages([...messages, res.data]);
      setNewMessage('');
    } catch (err) { console.error("Error sending message:", err); }
  };
  
  if (!currentUser) return null;
  
  return (
    <div className="flex h-[calc(100vh-4rem)] bg-white border border-gray-200 rounded-lg overflow-hidden animate-fade-in">
      <div className="hidden md:block w-1/3 lg:w-1/4 border-r border-gray-200">
       <ChatUserList 
  conversations={conversations} 
  onSelectPartner={(partner) => {
    window.location.href = `/chat/${partner.id}`; 
  }} 
/>
      </div>
      
      <div className="flex-1 flex flex-col">
        {chatPartner ? (
          <>
            <div className="border-b p-4 flex justify-between items-center">
              <div className="flex items-center">
                <Avatar src={chatPartner.avatarUrl} alt={chatPartner.fullName} size="md" className="mr-3" />
                <h2 className="text-lg font-medium">{chatPartner.fullName}</h2>
              </div>
            </div>
            
            <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
              <div className="space-y-4">
                {messages.map(message => (
  <ChatMessage
    key={message.id}
    message={message}
    isCurrentUser={message.senderId === currentUser.id}
    partner={chatPartner} // <--- Yeh missing tha, ab add ho gaya
  />
))}
                <div ref={messagesEndRef} />
              </div>
            </div>
            
            <div className="border-t p-4">
              <form onSubmit={handleSendMessage} className="flex space-x-2">
                <Input value={newMessage} onChange={(e) => setNewMessage(e.target.value)} placeholder="Type a message..." fullWidth />
                <Button type="submit" disabled={!newMessage.trim()}><Send size={18} /></Button>
              </form>
            </div>
          </>
        ) : (
          <div className="h-full flex items-center justify-center text-gray-500">Select a conversation</div>
        )}
      </div>
    </div>
  );
};
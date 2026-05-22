import React, { useState, useEffect, useRef } from 'react';
import { Message, User } from '../../types';
import { ChatMessage } from './ChatMessage'; 
import apiClient from '../../services/api'; // 🔥 FIXED: Aapka custom apiClient import kar liya

interface ChatBoxProps {
  currentUser: User;
  partner: User;
}

export const ChatBox: React.FC<ChatBoxProps> = ({ currentUser, partner }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  // Partner ID ko clean variable mein save kar letay hain
  const partnerId = partner?.id || (partner as any)?._id;

  const fetchMessages = async () => {
    // 🔥 SAFE CHECK: Agar partner ya uski ID hi nahi ha tou request na bhein
    if (!partnerId || partnerId === 'undefined') return;

    try {
      const res = await apiClient.get(`/messages/chat/${partnerId}`);
      
      // 🔥 FIXED: Check karein ke data array ha ya nahi taake .map() crash na kare
      if (Array.isArray(res.data)) {
        setMessages(res.data);
      } else if (res.data && Array.isArray(res.data.messages)) {
        setMessages(res.data.messages);
      } else {
        setMessages([]); // Agar backend se object ya null aaye, toh array set ho
      }

      // Read mark karne wali API
      await apiClient.patch(`/messages/read/${partnerId}`).catch(() => {
        // Agar patch fail bhi ho jaye tou chat crash na ho
      });

    } catch (err) {
      console.error("Messages load nahi ho sakay:", err);
      setMessages([]); // Error ki soorat mein bhi array set rkhna ha
    }
  };

  useEffect(() => {
    fetchMessages();
    const interval = setInterval(fetchMessages, 5000); // 5 sec polling
    return () => clearInterval(interval);
  }, [partnerId]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!text.trim() || !partnerId) return;
    try {
      const res = await apiClient.post('/messages/send', {
        receiverId: partnerId,
        content: text.trim()
      });

      // Agar backend response array nahi balkay single new message object de raha ha
      if (res.data && !Array.isArray(res.data)) {
        setMessages((prev) => [...prev, res.data]);
      } else {
        fetchMessages(); // Agar direct state update na ho, toh refresh kar lein
      }
      
      setText("");
    } catch (err) {
      console.error("Message nahi bheja ja saka:", err);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white animate-in fade-in duration-300">
      
      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-4 bg-gray-50/50">
        {Array.isArray(messages) && messages.length > 0 ? (
          messages.map((m, index) => {
            const safeMsgKey = m.id || (m as any)._id || `msg-${index}`;
            const isMe = m.senderId === currentUser?.id || m.senderId === (currentUser as any)?._id;
            
            return (
              <ChatMessage 
                key={safeMsgKey} 
                message={m} 
                isCurrentUser={isMe}
                partner={partner}
              />
            );
          })
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-2">
            <p className="text-sm font-medium">No messages yet.</p>
            <p className="text-xs text-gray-400/80">Say hello to start the conversation!</p>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Input Area */}
      <div className="p-4 border-t bg-white flex gap-2">
        <input 
          className="flex-1 border p-2 rounded-full px-4 outline-none focus:border-blue-500 transition-colors text-sm text-gray-700"
          placeholder="Type your message..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
        />
        <button 
          onClick={sendMessage} 
          disabled={!text.trim()}
          className="bg-blue-600 text-white px-6 py-2 rounded-full hover:bg-blue-700 font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Send
        </button>
      </div>

    </div>
  );
};
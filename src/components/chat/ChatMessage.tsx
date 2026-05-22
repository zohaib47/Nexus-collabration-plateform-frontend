import React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { Message, User } from '../../types';
import { Avatar } from '../ui/Avatar';

interface ChatMessageProps {
  message: Message;
  isCurrentUser: boolean;
  partner: User; 
}

export const ChatMessage: React.FC<ChatMessageProps> = ({ message, isCurrentUser, partner }) => {
  return (
    <div className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'} mb-4 animate-fade-in`}>
      {!isCurrentUser && (
        <Avatar
          src={partner.avatarUrl}
          alt={partner.fullName}
          size="sm"
          className="mr-2 self-end"
        />
      )}
      
      <div className={`flex flex-col ${isCurrentUser ? 'items-end' : 'items-start'}`}>
        <div className={`max-w-xs sm:max-w-md px-4 py-2 rounded-lg ${
          isCurrentUser
            ? 'bg-blue-600 text-white rounded-br-none'
            : 'bg-gray-100 text-gray-800 rounded-bl-none'
        }`}>
          <p className="text-sm">{message.content}</p>
        </div>
        
        <span className="text-[10px] text-gray-500 mt-1">
          {formatDistanceToNow(new Date(message.createdAt), { addSuffix: true })}
        </span>
      </div>
      
      {isCurrentUser && (
        <div className="w-8 ml-2" /> // Hum apni photo chat bubble ke sath nahi dikhate aksar
      )}
    </div>
  );
};
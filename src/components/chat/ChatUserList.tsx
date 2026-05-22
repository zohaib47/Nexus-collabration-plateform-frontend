import React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { ChatConversation, User } from '../../types';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { useAuth } from '../../context/AuthContext';

interface ChatUserListProps {
  conversations: ChatConversation[];
  onSelectPartner: (partner: User) => void; 
}

export const ChatUserList: React.FC<ChatUserListProps> = ({ conversations, onSelectPartner }) => {
  const { user: currentUser } = useAuth();
  
  if (!currentUser) return null;

  return (
    <div className="bg-white w-full overflow-y-auto">
      <div className="py-2">
        <div className="space-y-1">
        {Array.isArray(conversations) && conversations.length > 0 ? (
    conversations.map(conversation => {

              const otherUser = (conversation as any).otherUser as User; 
              
              if (!otherUser) return null;
              
              const lastMessage = conversation.lastMessage;
              
              return (
                <div
                  key={conversation.id}
                  className="px-4 py-3 flex cursor-pointer transition-colors duration-200 hover:bg-blue-50 border-b border-gray-100"
                  onClick={() => onSelectPartner(otherUser)} // Yahan se partner select hoga
                >
                  <Avatar
                    src={otherUser.avatarUrl}
                    alt={otherUser.fullName}
                    size="md"
                    status={otherUser.isOnline ? 'online' : 'offline'}
                    className="mr-3 flex-shrink-0"
                  />
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline">
                      <h3 className="text-sm font-semibold text-gray-900 truncate">
                        {otherUser.fullName}
                      </h3>
                      
                      {lastMessage && (
                        <span className="text-[10px] text-gray-500">
                          {formatDistanceToNow(new Date(lastMessage.createdAt), { addSuffix: false })}
                        </span>
                      )}
                    </div>
                    
                    <div className="flex justify-between items-center mt-1">
                      {lastMessage && (
                        <p className="text-xs text-gray-600 truncate pr-2">
                          {lastMessage.senderId === currentUser.id ? 'You: ' : ''}
                          {lastMessage.content}
                        </p>
                      )}
                      
                      {lastMessage && !lastMessage.isRead && lastMessage.senderId !== currentUser.id && (
                        <Badge variant="primary" size="sm" rounded>New</Badge>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="px-4 py-8 text-center text-gray-500 text-sm">
      No conversations found
    </div>
          )}
        </div>
      </div>
    </div>
  );
};
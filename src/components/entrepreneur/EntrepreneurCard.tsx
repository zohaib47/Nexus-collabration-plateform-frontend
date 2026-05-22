import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageCircle, ExternalLink } from 'lucide-react';
import { Entrepreneur } from '../../types';
import { Card, CardBody, CardFooter } from '../ui/Card';
import { Avatar } from '../ui/Avatar';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

interface EntrepreneurCardProps {
  entrepreneur: Entrepreneur;
  showActions?: boolean;
}

export const EntrepreneurCard: React.FC<EntrepreneurCardProps> = ({
  entrepreneur,
  showActions = true
}) => {
  const navigate = useNavigate();
  
  const handleViewProfile = (e: React.MouseEvent) => {
    e.stopPropagation(); 
    const id = entrepreneur.id || entrepreneur._id; 
    if (id) {
      navigate(`/profile/entrepreneur/${id}`);
    }
  };
  
  const handleMessage = (e: React.MouseEvent) => {
    e.stopPropagation(); 
    const id = entrepreneur.id || entrepreneur._id;
    if (id) {
      navigate(`/messages?recipientId=${id}`); 
    }
  };
  
  return (
    <Card 
      hoverable 
      className="transition-all duration-300 h-full flex flex-col justify-between" 
      onClick={handleViewProfile} 
    >
      <div className="flex-1">
        <CardBody>
          <div className="flex items-start">
            <Avatar
  src={
    (typeof entrepreneur.entrepreneurId === 'object' && entrepreneur.entrepreneurId !== null)
      ? (entrepreneur.entrepreneurId.avatarUrl || '/default-avatar.png')
      : '/default-avatar.png'
  }
  alt={entrepreneur.fullName}
  size="lg"
  status={entrepreneur.isOnline ? 'online' : 'offline'}
  className="mr-4"
/>
            
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-gray-900 mb-1">{entrepreneur.fullName}</h3>
              <p className="text-sm text-gray-500 mb-2">{entrepreneur.startupName}</p>
              
              <div className="flex flex-wrap gap-2 mb-3">
                <Badge variant="primary" size="sm">{entrepreneur.industry}</Badge>
                <Badge variant="gray" size="sm">{entrepreneur.location}</Badge>
                <Badge variant="accent" size="sm">Founded {entrepreneur.foundedYear}</Badge>
              </div>
            </div>
          </div>
          
          <div className="mt-3">
            <h4 className="text-sm font-medium text-gray-900 mb-1">Pitch Summary</h4>
            <p className="text-sm text-gray-600 line-clamp-3">{entrepreneur.pitchSummary}</p>
          </div>
          
          <div className="mt-3 flex justify-between items-center">
            <div>
              <span className="text-xs text-gray-500">Funding Need</span>
              <p className="text-sm font-medium text-gray-900">{entrepreneur.fundingNeeded}</p>
            </div>
            <div>
              <span className="text-xs text-gray-500">Team Size</span>
              <p className="text-sm font-medium text-gray-900">{entrepreneur.teamSize} people</p>
            </div>
          </div>
        </CardBody>
      </div>
      
      {/* Footer ka style fix kiya taake ye alag rahe */}
      {showActions && (
        <CardFooter className="border-t border-gray-100 bg-gray-50 flex justify-between gap-2 p-4">
          <Button
            variant="outline"
            size="sm"
            className="flex-1" // Button ko space lene dein
            leftIcon={<MessageCircle size={16} />}
            onClick={handleMessage} // Click sirf yahan ruk jayega
          >
            Message
          </Button>
          
          <Button
            variant="primary"
            size="sm"
            className="flex-1"
            rightIcon={<ExternalLink size={16} />}
            onClick={handleViewProfile} // Click sirf yahan ruk jayega
          >
            View Profile
          </Button>
        </CardFooter>
      )}
    </Card>
  );
};
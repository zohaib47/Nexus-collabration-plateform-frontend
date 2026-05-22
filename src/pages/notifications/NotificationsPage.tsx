import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import { Card, CardBody } from '../../components/ui/Card';
import { Avatar } from '../../components/ui/Avatar';
import apiClient from '../../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

interface Notification {
  _id: string;
  type: 'message' | 'connection' | 'investment' | 'pitch_like';
  sender: { id: string; name: string; avatar?: string };
  recipient: string;
  content: string;
  createdAt: string;
  unread: boolean;
}

interface GroupedNotification {
  senderId: string;
  senderName: string;
  senderAvatar?: string;
  type: string;
  count: number;
  latestCreatedAt: string;
  unread: boolean;
}

export const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      console.log("Fetching notifications from /notifications...");
      console.log("DEBUG: Current User Object:", user);
      console.log("DEBUG: User ID:", user?._id);
      console.log("DEBUG: User ID (Alternate):", user?.id); 
      
      const response = await apiClient.get('/notifications');
      console.log("API Response Data:", response.data);

      if (!user?._id) {
        console.warn("User ID missing in AuthContext");
      }

      // Filter check
      const filtered = response.data.filter((n: Notification) => {
        const isMatch = n.recipient === user?._id;
        if (!isMatch) console.log("Filtered out notification for recipient:", n.recipient);
        return isMatch;
      });

      console.log("Filtered Notifications (My Data):", filtered);
      setNotifications(filtered);
      
    } catch (error: any) {
      console.error("CRITICAL ERROR in fetchNotifications:", error.response || error);
      toast.error("Notifications load nahi ho saki. Console check karein.");
    } finally {
      setLoading(false);
    }
  };

  const groupedNotifications: GroupedNotification[] = notifications.reduce((acc: GroupedNotification[], curr) => {
    // Check if sender object exists
    if (!curr.sender) {
        console.warn("Notification without sender found:", curr);
        return acc;
    }

    const existing = acc.find(n => n.senderId === curr.sender.id && n.type === curr.type);
    if (existing) {
      existing.count += 1;
      // Compare dates to get the latest
      if (new Date(curr.createdAt) > new Date(existing.latestCreatedAt)) {
          existing.latestCreatedAt = curr.createdAt;
      }
    } else {
      acc.push({
        senderId: curr.sender.id,
        senderName: curr.sender.name,
        senderAvatar: curr.sender.avatar,
        type: curr.type,
        count: 1,
        latestCreatedAt: curr.createdAt,
        unread: curr.unread
      });
    }
    return acc;
  }, []);

  console.log("Final Grouped Data:", groupedNotifications);

  const getLabelText = (item: GroupedNotification) => {
    const { count, senderName, type } = item;
    const suffix = count > 1 ? 's' : '';
    switch (type) {
      case 'message': return `${count} message${suffix} from ${senderName}`;
      case 'connection': return `${count} connection request${suffix} from ${senderName}`;
      case 'investment': return `${count} investment interest${suffix} from ${senderName}`;
      case 'pitch_like': return `${count} like${suffix} on your pitch from ${senderName}`;
      default: return `${count} notification${suffix} from ${senderName}`;
    }
  };

  if (loading) return <div className="flex justify-center p-10"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Notifications</h1>
      <div className="space-y-3">
        {groupedNotifications.length === 0 ? (
          <p className="text-center text-gray-400">Koi notifications nahi hain. (Check Console logs)</p>
        ) : (
          groupedNotifications.map((item, idx) => (
            <Card key={idx} className="hover:shadow-sm">
              <CardBody className="flex items-center gap-4 p-4">
                <Avatar src={item.senderAvatar || `https://ui-avatars.com/api/?name=${item.senderName}`} alt={item.senderName} size="md" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{getLabelText(item)}</p>
                  <p className="text-xs text-gray-400">Latest: {new Date(item.latestCreatedAt).toLocaleString()}</p>
                </div>
              </CardBody>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
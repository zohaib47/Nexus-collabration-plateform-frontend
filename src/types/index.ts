export type UserRole = 'entrepreneur' | 'investor';

export interface User {
  id: string;
  _id: string; 
  fullName: string;
  email: string;
  role: UserRole;
  avatarUrl: string;
  bio: string;
  isOnline?: boolean;
  createdAt: string;


  
}

export interface Entrepreneur extends User {
  role: 'entrepreneur';
  startupName: string;
  pitchSummary: string;
  fundingNeeded: string;
  industry: string;
  location: string;
  foundedYear: number;
  teamSize: number;
   id: string;
  _id: string;
  entrepreneurId?: string |User;
  fullName: string;
  email: string;
  bio: string;
  avatarUrl: string;
  valuation: string;
  problemStatement: string;
  solution: string;
  marketOpportunity: string;
  competitiveAdvantage: string;
  isOnline: boolean;

}
export interface DashboardStats {
  upcomingMeetings: number;
  profileViews: number;
  totalPendingRequests?: number;
  totalConnections?: number;
}

export interface Investor extends User {
  role: 'investor';
  investmentInterests: string[];
  investmentStage: string[];
  portfolioCompanies: string[];
  totalInvestments: number;
  minimumInvestment: string;
  maximumInvestment: string;
}

export interface Message {
  id: string;
  _id: string;
  senderId: string;
  receiverId: string;
  content: string;
  isRead: boolean;
  createdAt: Date | string;
  
}
interface ChatMessageProps {
  message: Message;
  isCurrentUser: boolean;
  partner?: any; 
}

export interface ChatConversation {
  id: string;
  participants: string[];
  lastMessage?: Message;
  updatedAt: string;
}

export interface CollaborationRequest {
  id: string;
  investorId: string;
  entrepreneurId: string;
  message: string;
  status: 'pending' | 'accepted' | 'rejected';
  createdAt: string;
}

export interface Document {
  id: string;
  name: string;
  type: string;
  size: string;
  lastModified: string;
  shared: boolean;
  url: string;
  ownerId: string;
}

// Naye types jo login/register ke liye chahiye
export interface LoginCredentials {
  email: string;
  password: string; 
  role: UserRole;
}

export interface RegisterCredentials extends LoginCredentials {
  fullName: string;
}


export interface AuthContextType {
  user: User | null;
  login: (creds: LoginCredentials) => Promise<any>;
  register: (data: RegisterCredentials) => Promise<void>;
  logout: () => void;
  updateProfile: (userId: string, updates: Partial<User>) => Promise<void>;
  refreshUser: () => Promise<void>; // <--- Yeh line zaroori hai
  isAuthenticated: boolean;
  isLoading: boolean;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (token: string, newPassword: string) => Promise<void>;
}

export interface AuthResponse {
  user: {
    fullName: string;
    role: 'entrepreneur' | 'investor';
    email: string;
    id?: string;
  };
  access_token: string;
}

export interface StartupPitch {
  entrepreneurId: string;
  startupName: string;
  industry: string;
  pitchTitle: string;
  pitchSummary: string;
  problemSolved: string;
  solution: string;
  fundingGoal: number;
  equityOffered: number;
  website?: string;
  status: 'draft' | 'published';
}

// export interface Entrepreneur {
//   id: string;
//   _id?: string;
//   fullName: string;
//   email?: string;
//   bio?: string;
//   avatarUrl?: string;
//   valuation?: string;
//   problemStatement?: string;
//   solution?: string;
//   marketOpportunity?: string;
//   competitiveAdvantage?: string;
//   isOnline?: boolean;
// }

// Global user profile state representation
export interface AuthUser {
  id: string;
  _id?: string;
  fullName: string;
  email: string;
  role: 'entrepreneur' | 'investor';
}
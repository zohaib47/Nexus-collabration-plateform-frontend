import React, { useState, useRef, useEffect } from 'react';
import { Button } from '../ui/Button'; 
import { Input } from '../ui/Input';
import { Camera, X, Crop as CropIcon } from 'lucide-react';
import apiClient from '../../services/api';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext';

// React Image Crop Imports
import ReactCrop, { Crop, PixelCrop, centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';

interface EditProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: {
    id: string;
    _id?: string; // MongoDB fallback ID support
    fullName: string;
    role?: string;
    startupName?: string;
    bio: string;
    avatarUrl: string;
    industry?: string;
    location?: string;
    foundedYear?: string | number;
    teamSize?: string | number;
    fundingNeeded?: string;
    valuation?: string;
    problemStatement?: string;
    solution?: string;
    marketOpportunity?: string;
    competitiveAdvantage?: string;
    totalInvestments?: string | number;
    investmentBackground?: string;
    companiesWorkedWith?: string | number;
  };
  onUpdate: (updatedUser: any) => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({ isOpen, onClose, user, onUpdate }) => {
  const { updateProfile } = useAuth(); 
  
  // Checking if the logged-in user is an investor
  const isInvestor = user?.role === 'investor';

  // 🔥 FIXED 1: ID support for both 'id' or '_id' fields securely
  const userId = user?.id || user?._id || '';

  const [formData, setFormData] = useState({
    id: userId,
    fullName: user?.fullName || '',
    startupName: user?.startupName || '',
    bio: user?.bio || '',
    avatarUrl: user?.avatarUrl || '',
    industry: user?.industry || '',
    location: user?.location || '',
    foundedYear: user?.foundedYear?.toString() || '',
    teamSize: user?.teamSize?.toString() || '',
    fundingNeeded: user?.fundingNeeded || '',
    valuation: user?.valuation || '',
    problemStatement: user?.problemStatement || '',
    solution: user?.solution || '',
    marketOpportunity: user?.marketOpportunity || '',
    competitiveAdvantage: user?.competitiveAdvantage || '',
    totalInvestments: user?.totalInvestments?.toString() || '',
    investmentBackground: user?.investmentBackground || '',
    companiesWorkedWith: user?.companiesWorkedWith?.toString() || ''
  });

  const [loading, setLoading] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // --- CROP STATES & REFS ---
  const [imgSrc, setImgSrc] = useState<string>('');
  const [crop, setCrop] = useState<Crop>();
  const [completedCrop, setCompletedCrop] = useState<PixelCrop | null>(null);
  const [showCropOverlay, setShowCropOverlay] = useState<boolean>(false);
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    if (user) {
      const currentId = user.id || user._id || '';
      setFormData({
        id: currentId,
        fullName: user.fullName || '',
        startupName: user.startupName || '',
        bio: user.bio || '',
        avatarUrl: user.avatarUrl || '',
        industry: user.industry || '',
        location: user.location || '',
        foundedYear: user.foundedYear?.toString() || '',
        teamSize: user.teamSize?.toString() || '',
        fundingNeeded: user.fundingNeeded || '',
        valuation: user.valuation || '',
        problemStatement: user.problemStatement || '',
        solution: user.solution || '',
        marketOpportunity: user.marketOpportunity || '',
        competitiveAdvantage: user.competitiveAdvantage || '',
        totalInvestments: user.totalInvestments?.toString() || '',
        investmentBackground: user.investmentBackground || '',
        companiesWorkedWith: user.companiesWorkedWith?.toString() || ''
      });
    }
  }, [user]);

  if (!isOpen) return null;

  const onImageLoad = (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { width, height } = e.currentTarget;
    const initialCrop = centerCrop(
      makeAspectCrop({ unit: '%', width: 90 }, 1, width, height),
      width,
      height
    );
    setCrop(initialCrop);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.addEventListener('load', () => {
        setImgSrc(reader.result?.toString() || '');
        setShowCropOverlay(true);
      });
      reader.readAsDataURL(file);
    }
  };

  const getCroppedImgFile = (image: HTMLImageElement, pixelCrop: PixelCrop): Promise<File> => {
    const canvas = document.createElement('canvas');
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;
    const ctx = canvas.getContext('2d');

    if (!ctx) return Promise.reject(new Error('Canvas context error'));

    ctx.drawImage(
      image,
      pixelCrop.x * scaleX,
      pixelCrop.y * scaleY,
      pixelCrop.width * scaleX,
      pixelCrop.height * scaleY,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height
    );

    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (!blob) {
          reject(new Error('Canvas is empty'));
          return;
        }
        const file = new File([blob], 'avatar.jpeg', { type: 'image/jpeg' });
        resolve(file);
      }, 'image/jpeg', 0.95);
    });
  };

  const handleApplyCrop = async () => {
    if (imageRef.current && completedCrop) {
      try {
        const croppedFile = await getCroppedImgFile(imageRef.current, completedCrop);
        setSelectedFile(croppedFile);
        setFormData(prev => ({ ...prev, avatarUrl: URL.createObjectURL(croppedFile) }));
        setShowCropOverlay(false);
        toast.success("Image cropped locally!");
      } catch (err) {
        toast.error("Error cropping image");
      }
    }
  };

  const handleSave = async () => {
    // 🔥 Safety Check
    const targetId = formData.id || user?.id || user?._id;
    if (!targetId) {
      toast.error("User ID is missing. Cannot perform update.");
      return;
    }

    setLoading(true);

    try {
      // 1. FormData banayein (JSON ki jagah)
      const payload = new FormData();

      // 2. Text fields append karein (sirf wo jo khaali nahi hain)
      if (formData.fullName) payload.append('fullName', formData.fullName);
      if (formData.bio) payload.append('bio', formData.bio);
      if (formData.location) payload.append('location', formData.location);

      if (!isInvestor) {
        if (formData.startupName) payload.append('startupName', formData.startupName);
        if (formData.industry) payload.append('industry', formData.industry);
        if (formData.foundedYear) payload.append('foundedYear', formData.foundedYear.toString());
        if (formData.teamSize) payload.append('teamSize', formData.teamSize.toString());
        if (formData.fundingNeeded) payload.append('fundingNeeded', formData.fundingNeeded);
        if (formData.valuation) payload.append('valuation', formData.valuation);
        if (formData.problemStatement) payload.append('problemStatement', formData.problemStatement);
        if (formData.solution) payload.append('solution', formData.solution);
        if (formData.marketOpportunity) payload.append('marketOpportunity', formData.marketOpportunity);
        if (formData.competitiveAdvantage) payload.append('competitiveAdvantage', formData.competitiveAdvantage);
      } else {
        if (formData.totalInvestments) payload.append('totalInvestments', formData.totalInvestments.toString());
        if (formData.investmentBackground) payload.append('investmentBackground', formData.investmentBackground);
        if (formData.companiesWorkedWith) payload.append('companiesWorkedWith', formData.companiesWorkedWith.toString());
      }

      // 3. 🔥 MAIN FIX: Sirf actual FILE bhejein, Blob string nahi!
      if (selectedFile) {
        payload.append('avatar', selectedFile); 
      }

      // 4. API Call with multipart/form-data headers
      const response = await apiClient.patch(`/users/profile/${targetId}`, payload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      const updatedData = response.data?.user || response.data?.data || response.data;
      
      // 5. Sync Local Storage
      const storedUserRaw = localStorage.getItem('business_nexus_user');
      const currentUser = storedUserRaw ? JSON.parse(storedUserRaw) : {};
      const updatedUserForStorage = { ...currentUser, ...updatedData };
      localStorage.setItem('business_nexus_user', JSON.stringify(updatedUserForStorage));

      // 6. Update Auth Context
      if (updateProfile) {
        updateProfile(targetId, {
          fullName: updatedData.fullName || formData.fullName,
          avatarUrl: updatedData.avatarUrl, // Ab backend se Cloudinary ka link aayega
        });
      }

      // 7. Parent UI Update Callback
      onUpdate({
        ...updatedData,
        id: targetId,
        _id: targetId 
      });

      toast.success("Profile updated successfully on Cloudinary!");
      onClose();
    } catch (e: any) {
      console.error("Save error details:", e);
      toast.error(e.response?.data?.message || "Failed to save data. Check backend console logs.");
    } finally {
      setLoading(false);
    }
  };
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 z-50 backdrop-blur-sm overflow-y-auto">
      {/* --- CROP OVERLAY --- */}
      {showCropOverlay && (
        <div className="fixed inset-0 bg-black/85 flex items-center justify-center p-4 z-[60]">
          <div className="bg-white p-6 rounded-xl max-w-md w-full flex flex-col space-y-4">
            <h3 className="text-md font-bold text-gray-900 flex items-center gap-2">
              <CropIcon size={16} /> Crop Your Avatar
            </h3>
            <div className="max-h-[40vh] overflow-auto border rounded bg-gray-50 flex justify-center">
              <ReactCrop crop={crop} onChange={(c) => setCrop(c)} onComplete={(c) => setCompletedCrop(c)} aspect={1} circularCrop>
                <img ref={imageRef} src={imgSrc} alt="Crop src" onLoad={onImageLoad} className="max-w-full h-auto" />
              </ReactCrop>
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" size="sm" onClick={() => setShowCropOverlay(false)}>Cancel</Button>
              <Button size="sm" onClick={handleApplyCrop}>Apply</Button>
            </div>
          </div>
        </div>
      )}

      {/* Main Modal Box */}
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative p-6 space-y-6 my-8">
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
          <X size={20} />
        </button>

        <div>
          <h2 className="text-xl font-bold text-gray-900">Edit Profile</h2>
          <p className="text-xs text-gray-500">Update your profile info and overview details perfectly.</p>
        </div>

        {/* Avatar Setup */}
        <div className="flex flex-col items-center space-y-2 pb-4 border-b">
          <div className="relative group w-20 h-20 shadow rounded-full">
            <img 
              src={formData.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(formData.fullName || 'User')}&background=random`} 
              alt="Avatar" 
              className="w-20 h-20 rounded-full object-cover border-2 border-primary-500"
            />
            <button type="button" onClick={() => fileInputRef.current?.click()} className="absolute inset-0 bg-black/40 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
              <Camera className="text-white" size={20} />
            </button>
          </div>
          <input type="file" ref={fileInputRef} onChange={handleFileSelect} accept="image/*" className="hidden" />
        </div>

        {/* Basic Fields Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input label="Full Name" value={formData.fullName} onChange={(e: any) => setFormData({...formData, fullName: e.target.value})} />
          <Input label="Location" value={formData.location} onChange={(e: any) => setFormData({...formData, location: e.target.value})} />

          {/* Conditional Input Fields Rendering */}
          {!isInvestor ? (
            <>
              {/* Entrepreneur Specific Fields */}
              <Input label="Startup Name" value={formData.startupName} onChange={(e: any) => setFormData({...formData, startupName: e.target.value})} />
              <Input label="Industry" value={formData.industry} onChange={(e: any) => setFormData({...formData, industry: e.target.value})} />
              <Input label="Founded Year" type="number" value={formData.foundedYear} onChange={(e: any) => setFormData({...formData, foundedYear: e.target.value})} />
              <Input label="Team Size" type="number" value={formData.teamSize} onChange={(e: any) => setFormData({...formData, teamSize: e.target.value})} />
              <Input label="Funding Needed ($)" value={formData.fundingNeeded} onChange={(e: any) => setFormData({...formData, fundingNeeded: e.target.value})} />
              <Input label="Valuation ($)" value={formData.valuation} onChange={(e: any) => setFormData({...formData, valuation: e.target.value})} />
            </>
          ) : (
            <>
              {/* Investor Specific Fields */}
              <Input label="Total Investment Amount ($)" value={formData.totalInvestments} onChange={(e: any) => setFormData({...formData, totalInvestments: e.target.value})} />
              <Input label="Companies Worked With" type="number" value={formData.companiesWorkedWith} onChange={(e: any) => setFormData({...formData, companiesWorkedWith: e.target.value})} />
            </>
          )}
        </div>

        {/* Textareas */}
        <div className="space-y-4 pt-4 border-t">
          <div className="flex flex-col space-y-1">
            <label className="text-xs font-bold text-gray-700 uppercase">Bio</label>
            <textarea className="border border-gray-300 rounded-lg p-2 text-sm w-full focus:outline-primary-500" rows={3} value={formData.bio} onChange={(e) => setFormData({...formData, bio: e.target.value})} />
          </div>

          {!isInvestor ? (
            <>
              {/* Entrepreneur Specific Textareas */}
              <div className="flex flex-col space-y-1">
                <label className="text-xs font-bold text-gray-700 uppercase">Problem Statement</label>
                <textarea className="border border-gray-300 rounded-lg p-2 text-sm w-full focus:outline-primary-500" rows={3} value={formData.problemStatement} onChange={(e) => setFormData({...formData, problemStatement: e.target.value})} />
              </div>
              <div className="flex flex-col space-y-1">
                <label className="text-xs font-bold text-gray-700 uppercase">Solution</label>
                <textarea className="border border-gray-300 rounded-lg p-2 text-sm w-full focus:outline-primary-500" rows={3} value={formData.solution} onChange={(e) => setFormData({...formData, solution: e.target.value})} />
              </div>
              <div className="flex flex-col space-y-1">
                <label className="text-xs font-bold text-gray-700 uppercase">Market Opportunity</label>
                <textarea className="border border-gray-300 rounded-lg p-2 text-sm w-full focus:outline-primary-500" rows={3} value={formData.marketOpportunity} onChange={(e) => setFormData({...formData, marketOpportunity: e.target.value})} />
              </div>
              <div className="flex flex-col space-y-1">
                <label className="text-xs font-bold text-gray-700 uppercase">Competitive Advantage</label>
                <textarea className="border border-gray-300 rounded-lg p-2 text-sm w-full focus:outline-primary-500" rows={3} value={formData.competitiveAdvantage} onChange={(e) => setFormData({...formData, competitiveAdvantage: e.target.value})} />
              </div>
            </>
          ) : (
            <>
              {/* Investor Specific Textareas */}
              <div className="flex flex-col space-y-1">
                <label className="text-xs font-bold text-gray-700 uppercase">Investment Background / Strategy</label>
                <textarea className="border border-gray-300 rounded-lg p-2 text-sm w-full focus:outline-primary-500" rows={4} value={formData.investmentBackground} onChange={(e) => setFormData({...formData, investmentBackground: e.target.value})} placeholder="Tell us about your previous investment tracks or target market strategy..." />
              </div>
            </>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex gap-3 justify-end pt-4 border-t">
          <Button variant="outline" onClick={onClose} disabled={loading}>Cancel</Button>
          <Button onClick={handleSave} disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </div>
    </div>
  );
};
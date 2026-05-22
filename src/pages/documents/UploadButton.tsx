import React, { useRef, useState } from 'react';
import { Upload, Loader2 } from 'lucide-react';
import { Button } from '../../components/ui/Button';
import apiClient from '../../services/api';
import toast from 'react-hot-toast';

export const UploadButton = ({ userId, onUploadSuccess }: { userId: string, onUploadSuccess: () => void }) => {
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);


  // components/documents/UploadButton.tsx

const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (!file) return;

  const formData = new FormData();
  
  // 1. File attach karein (Postman mein 'file' key use karte hain)
  formData.append('file', file);
  
  // 2. Text fields attach karein (Yeh backend ki @Body('userId') aur @Body('title') ke liye hain)
  formData.append('userId', userId); 
  formData.append('title', file.name); 

  try {
    setUploading(true);
    
    // 🔥 Sabse zaroori: Content-Type header ko null rakhein ya hata dein
    // Axios khud 'multipart/form-data' aur boundary set karega
    await apiClient.post('/documents/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });

    toast.success("Document uploaded successfully!");
    onUploadSuccess();
  } catch (err: any) {
    console.error("Backend Error Response:", err.response?.data);
    toast.error("Upload failed: Check console for details");
  } finally {
    setUploading(false);
  }
};

  return (
    <>
      <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} />
      <Button onClick={() => fileInputRef.current?.click()} disabled={uploading}>
        {uploading ? <Loader2 className="animate-spin" /> : <Upload size={18} />}
        {uploading ? 'Uploading...' : 'Upload Document'}
      </Button>
    </>
  );
};
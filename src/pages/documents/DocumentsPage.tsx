import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { UploadButton } from './UploadButton';
import { DocumentList } from './DocumentList';
import apiClient from '../../services/api';
import toast from 'react-hot-toast';

export const DocumentsPage: React.FC = () => {
  const { user } = useAuth();
  const [documents, setDocuments] = useState<any[]>([]);
  const userId = user?.id || (user as any)?._id;

  const fetchDocuments = async () => {
    if (!userId) return;
    const res = await apiClient.get('/documents', { params: { userId } });
    setDocuments(res.data);
  };

  useEffect(() => { fetchDocuments(); }, [userId]);

 const handleDelete = async (docId: string) => {
  if (!window.confirm("Are you sure?")) return;
  try {
    await apiClient.delete(`/documents/${docId}`);
    setDocuments(prev => prev.filter(doc => doc._id !== docId));
    toast.success("File deleted");
  } catch (err) {
    toast.error("Delete failed");
  }
};

  return (
    <div className="p-6">
      <div className="flex justify-between mb-6">
        <h1>Documents</h1>
        {userId && <UploadButton userId={userId} onUploadSuccess={fetchDocuments} />}
      </div>
      <DocumentList documents={documents} onDelete={handleDelete} />
    </div>
  );
};
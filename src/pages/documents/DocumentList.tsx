import React from "react";
import { FileText, Download, Trash2, Share2 } from "lucide-react";
import { Button } from "../../components/ui/Button";
import toast from "react-hot-toast";
import apiClient from "../../services/api";

export const DocumentList = ({
  documents,
  onDelete,
}: {
  documents: any[];
  onDelete: (id: string) => void;
}) => {
  const handleDownload = async (
    docId: string,
    filename: string,
    mimeType: string,
  ) => {
    try {
      const response = await apiClient.get(`/documents/download/${docId}`, {
        responseType: "blob",
      });

      const blob = new Blob([response.data], { type: mimeType });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", filename);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url); // Memory release ke liye
    } catch (err) {
      toast.error("Download failed");
    }
  };
  // DocumentList component mein
  const handleShare = async (id: string) => {
    const investorId = prompt("Investor ki ID enter karein:");
    if (!investorId) return;

    try {
      await apiClient.post(`/documents/share/${id}`, { investorId });
      toast.success("File investor ko share ho gayi!");
    } catch (err) {
      toast.error("Share fail ho gaya");
    }
  };

  return (
    <div className="space-y-2">
      {documents.map((doc, index) => {
        const id = doc._id || doc.id;
        return (
          <div
            key={id}
            className="flex items-center p-4 border rounded-lg hover:bg-gray-50 transition-all"
          >
            {/* Numbering */}
            <span className="mr-4 text-sm font-bold text-gray-400 w-6 text-center">
              {index + 1}.
            </span>

            <FileText className="text-primary-600 mr-4" />

            <div className="flex-1">
              {/* Backend se aya hua 'title' show ho raha hai */}
              <h3 className="font-medium text-gray-900">
                {doc.title || "Untitled File"}
              </h3>
              <p className="text-xs text-gray-500 uppercase">
                {doc.mimetype?.split("/")[1] || "FILE"}
              </p>
            </div>

            <div className="flex gap-2">
              <Button variant="ghost" size="sm" onClick={() => handleShare(id)}>
                <Share2 size={18} />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleDownload(id, doc.title, doc.mimetype)}
              >
                <Download size={18} />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                className="text-red-600 hover:bg-red-50"
                onClick={() => onDelete(id)}
              >
                <Trash2 size={18} />
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
};

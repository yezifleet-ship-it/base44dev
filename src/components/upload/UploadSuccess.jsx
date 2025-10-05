import React from 'react';
import { motion } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  CheckCircle, 
  ArrowRight, 
  RotateCcw,
  Share2
} from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function UploadSuccess({ files, onReset }) {
  return (
    <motion.div
      
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      
      className="text-center"
    >
      <Card className="border-green-200 bg-green-50 shadow-lg">
        <CardContent className="p-12">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CheckCircle className="w-10 h-10 text-green-600" />
          </div>
          
          <h2 className="text-3xl font-bold text-green-900 mb-3">
            Upload Successful!
          </h2>
          
          <p className="text-green-700 mb-8 text-lg">
            {files.length} file{files.length > 1 ? 's' : ''} uploaded successfully to your cloud storage.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-md mx-auto mb-8">
            {files.slice(0, 4).map((file, index) => (
              <div key={index} className="bg-white rounded-lg p-3 text-left">
                <p className="font-semibold text-slate-900 text-sm truncate">{file.name}</p>
                <p className="text-xs text-slate-500">Uploaded successfully</p>
              </div>
            ))}
            {files.length > 4 && (
              <div className="bg-white rounded-lg p-3 text-center col-span-2">
                <p className="text-sm text-slate-600">+{files.length - 4} more files</p>
              </div>
            )}
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to={createPageUrl("Dashboard")}>
              <Button className="bg-green-600 hover:bg-green-700 text-white">
                View Files
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            
            <Button variant="outline" onClick={onReset}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Upload More
            </Button>
            
            <Link to={createPageUrl("Shared")}>
              <Button variant="outline">
                <Share2 className="w-4 h-4 mr-2" />
                Share Files
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
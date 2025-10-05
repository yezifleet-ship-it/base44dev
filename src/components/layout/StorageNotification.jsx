import React, { useState } from 'react';
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { AlertTriangle, X, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

export default function StorageNotification({ usagePercentage, onDismiss }) {
  if (usagePercentage < 90) return null;

  return (
    <motion.div
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      exit={{ y: -100 }}
      className="bg-amber-400 dark:bg-amber-500 text-slate-900 px-4 py-3 shadow-lg"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <AlertTriangle className="w-5 h-5" />
          <p className="font-medium text-sm">
            Warning: You have used over {Math.floor(usagePercentage)}% of your storage.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link to={createPageUrl("Pricing")}>
            <Button size="sm" className="bg-slate-900 text-white hover:bg-slate-800">
              <Zap className="w-4 h-4 mr-2" />
              Upgrade
            </Button>
          </Link>
          <Button variant="ghost" size="icon" onClick={onDismiss} className="hover:bg-black/10">
            <X className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
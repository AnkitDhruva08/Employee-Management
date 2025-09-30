"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import {

  Edit3,
  Check,

  
} from "lucide-react";
import Swal from "sweetalert2";
import { formatSmartTime } from "../../../utils/api";

const ActivityFeed = ({ createdBy, updatedBy, createdAt, updatedAt }) => (
    <div className="space-y-4">
      {/* Created */}
      <div className="flex gap-4">
        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
          <Check className="w-5 h-5 text-green-600" />
        </div>
        <div className="flex-1">
          <p className="text-sm text-gray-900">
            <span className="font-semibold">{createdBy || "Unknown"}</span> created this task
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {formatSmartTime(createdAt)}
          </p>
        </div>
      </div>
  
      {/* Updated */}
      <div className="flex gap-4">
        <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
          <Edit3 className="w-5 h-5 text-blue-600" />
        </div>
        <div className="flex-1">
          <p className="text-sm text-gray-900">
            <span className="font-semibold">{updatedBy || "Unknown"}</span> updated the task
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {formatSmartTime(updatedAt)}
          </p>
        </div>
      </div>
    </div>
  );
  


export default ActivityFeed;
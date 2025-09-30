"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import Swal from "sweetalert2";
import { formatSmartTime } from "../../../utils/api";


  
const Timestamps = ({createdAt, updatedAt}) => (
  <div className="pt-4 border-t border-gray-200">
    <div className="space-y-3 text-sm text-gray-600">
      <div className="flex items-center justify-between">
        <span className="font-medium text-gray-700">Created</span>
        <span>{formatSmartTime(createdAt)}</span>
      </div>
      <div className="flex items-center justify-between">
        <span className="font-medium text-gray-700">Updated</span>
        <span>{formatSmartTime(updatedAt)}</span>
      </div>
    </div>
  </div>
);

export default Timestamps;
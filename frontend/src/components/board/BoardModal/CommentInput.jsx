"use client";
import React, { useState, useRef, useEffect, useCallback } from "react";
import { formatSmartTime } from "../../../utils/api";
const CommentInput = ({
  comment,
  setComment,
  handleCommentSubmit,
  commentsData,
  handleReplySubmit,
}) => {
  const [activeReplyId, setActiveReplyId] = useState(null); 
  const [visibleReplies, setVisibleReplies] = useState({}); 
  const [replyText, setReplyText] = useState({});

  console.log('commentsData:', commentsData);

  const handleReplyClick = (commentId) => {
    setActiveReplyId((prev) => (prev === commentId ? null : commentId));
  };

  const handleToggleReplies = (commentId) => {
    setVisibleReplies((prev) => ({
      ...prev,
      [commentId]: !prev[commentId],
    }));
  };

  const handleReplyChange = (commentId, value) => {
    setReplyText((prev) => ({ ...prev, [commentId]: value }));
  };

  const submitReply = (parentId) => {
    if (replyText[parentId]) {
      handleReplySubmit(parentId, replyText[parentId]);
      setReplyText((prev) => ({ ...prev, [parentId]: "" }));
      setActiveReplyId(null);
    }
  };

  return (
    <div className="mb-6">
      {/* Display existing comments */}
      <div className="space-y-4 mb-6">
        {commentsData.length === 0 ? (
          <p className="text-sm text-gray-500">No comments yet.</p>
        ) : (
          commentsData.map((c, i) => (
            <div key={i} className="flex flex-col gap-2">
              <div className="flex gap-4 items-start">
                <div className="w-10 h-10 bg-pink-500 rounded-full flex items-center justify-center text-white text-sm font-bold">
                  {c.user_name?.[0] || "U"}
                </div>
                <div className="flex-1">
                  <div className="bg-gray-100 px-4 py-3 rounded-lg">
                    <p className="text-sm font-semibold text-gray-800">{c.user_name}</p>
                    <p className="text-sm text-gray-700 mt-1">{c.text}</p>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{formatSmartTime(c.timestamp)}</p>

                  {/* Action buttons */}
                  <div className="flex gap-3 mt-1">
                    <button
                      onClick={() => handleReplyClick(c.id)}
                      className="text-xs text-blue-600 hover:underline"
                    >
                      {activeReplyId === c.id ? "Cancel Reply" : "Reply"}
                    </button>

                    {c.replies?.length > 0 && (
                      <button
                        onClick={() => handleToggleReplies(c.id)}
                        className="text-xs text-blue-600 hover:underline"
                      >
                        {visibleReplies[c.id] ? "Hide Replies" : `View Replies (${c.replies.length})`}
                      </button>
                    )}
                  </div>

                  {/* Reply Textarea */}
                  {activeReplyId === c.id && (
                    <div className="mt-2">
                      <textarea
                        value={replyText[c.id] || ""}
                        onChange={(e) => handleReplyChange(c.id, e.target.value)}
                        placeholder="Write a reply..."
                        className="w-full p-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-blue-400 text-gray-700"
                        rows="2"
                      />
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => submitReply(c.id)}
                          className="px-3 py-1 bg-blue-600 text-white text-sm rounded-md hover:bg-blue-700"
                        >
                          Reply
                        </button>
                        <button
                          onClick={() => setActiveReplyId(null)}
                          className="px-3 py-1 text-gray-600 text-sm hover:bg-gray-100 rounded-md"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Replies (conditionally shown) */}
                  {visibleReplies[c.id] && c.replies?.length > 0 && (
                    <div className="mt-3 pl-6 border-l border-gray-200 space-y-3">
                      {c.replies.map((reply, idx) => (
                        <div key={idx} className="flex gap-3 items-start">
                          <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                            {reply.user_name?.[0] || "U"}
                          </div>
                          <div className="bg-gray-50 px-3 py-2 rounded-md flex-1">
                            <p className="text-sm font-semibold text-gray-800">{reply.user_name}</p>
                            <p className="text-sm text-gray-700 mt-1">{reply.text}</p>
                            <p className="text-xs text-gray-500 mt-1">
                              {formatSmartTime(reply.timestamp)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* New comment input */}
      <div className="flex gap-4 items-start">
        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
          AM
        </div>
        <div className="flex-1">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add a comment..."
            className="w-full p-4 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-800"
            rows="3"
          />
          {comment && (
            <div className="flex gap-2 mt-3">
              <button
                onClick={handleCommentSubmit}
                className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 transition-colors"
              >
                Add Comment
              </button>
              <button
                onClick={() => setComment("")}
                className="px-4 py-2 text-gray-600 text-sm hover:bg-gray-100 rounded-lg transition-colors"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}; 

export default CommentInput;
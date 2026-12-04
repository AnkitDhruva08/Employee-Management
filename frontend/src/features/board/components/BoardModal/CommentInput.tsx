// @ts-nocheck -- TODO(ts): legacy screen converted from JSX; remove once props/state are typed.
"use client";
import React, { useState } from "react";
import { MessageSquare, MessageCircle, CornerDownRight, X, Send } from "lucide-react";
import { formatSmartTime } from "@/shared/api";

const CommentInput = ({
  comment,
  setComment,
  handleCommentSubmit,
  commentsData = [],
  handleReplySubmit,
}: any) => {
  const [activeReplyId, setActiveReplyId] = useState<any>(null);
  const [visibleReplies, setVisibleReplies] = useState<Record<string, any>>({});
  const [replyText, setReplyText] = useState<Record<string, any>>({});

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
    if (replyText[parentId]?.trim()) {
      handleReplySubmit(parentId, replyText[parentId].trim());
      setReplyText((prev) => ({ ...prev, [parentId]: "" }));
      setActiveReplyId(null);
      // Automatically expand replies on successful push
      setVisibleReplies((prev) => ({ ...prev, [parentId]: true }));
    }
  };

  // Helper: professional soft-tone background arrays for user fallback initials
  const getUserAvatarBg = (username) => {
    const charCode = username ? username.charCodeAt(0) : 65;
    const bgs = [
      "bg-blue-50 text-blue-600 border-blue-100",
      "bg-purple-50 text-purple-600 border-purple-100",
      "bg-emerald-50 text-emerald-600 border-emerald-100",
      "bg-rose-50 text-rose-600 border-rose-100",
      "bg-amber-50 text-amber-600 border-amber-100",
    ];
    return bgs[charCode % bgs.length];
  };

  return (
    <div className="w-full space-y-6 select-none">
      
      {/* Existing Thread Tree Stream */}
      <div className="space-y-5">
        {commentsData.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-8 text-slate-400 bg-slate-50/40 rounded-xl border border-dashed border-slate-200">
            <MessageCircle size={18} className="text-slate-300 mb-1.5" />
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">No stream logs yet</p>
          </div>
        ) : (
          commentsData.map((c) => (
            <div key={c.id} className="relative group flex flex-col gap-1">
              <div className="flex gap-3.5 items-start">
                {/* Master Level Initial Bullet */}
                <div className={`w-7 h-7 rounded-lg border text-xs font-bold flex items-center justify-center shadow-sm shrink-0 ${getUserAvatarBg(c.user_name)}`}>
                  {c.user_name?.[0]?.toUpperCase() || "U"}
                </div>
                
                <div className="flex-1 space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-800">{c.user_name}</span>
                    <span className="w-1 h-1 bg-slate-300 rounded-full" />
                    <time className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                      {formatSmartTime(c.timestamp)}
                    </time>
                  </div>
                  
                  <p className="text-xs text-slate-600 leading-relaxed break-words pr-2">
                    {c.text}
                  </p>

                  {/* Micro Trigger Action Group */}
                  <div className="flex items-center gap-3.5 pt-0.5">
                    <button
                      type="button"
                      onClick={() => handleReplyClick(c.id)}
                      className={`text-[11px] font-bold transition-colors ${
                        activeReplyId === c.id ? "text-rose-600" : "text-blue-600 hover:text-blue-700"
                      }`}
                    >
                      {activeReplyId === c.id ? "Cancel" : "Reply"}
                    </button>

                    {c.replies?.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleToggleReplies(c.id)}
                        className="text-[11px] font-bold text-slate-400 hover:text-slate-600 transition-colors"
                      >
                        {visibleReplies[c.id] ? "Collapse Thread" : `Expand Feed (${c.replies.length})`}
                      </button>
                    )}
                  </div>

                  {/* Inline Dependent Reply Input Area */}
                  {activeReplyId === c.id && (
                    <div className="mt-3 bg-slate-50 border border-slate-200/80 p-2 rounded-xl space-y-2 animate-in fade-in slide-in-from-top-1 duration-100">
                      <textarea
                        value={replyText[c.id] || ""}
                        onChange={(e) => handleReplyChange(c.id, e.target.value)}
                        placeholder={`Reply to ${c.user_name || "operator"}...`}
                        className="w-full p-2 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-700 placeholder-slate-400 focus:outline-none focus:border-blue-500/50 transition-all resize-none"
                        rows="2"
                        onKeyDown={(e) => {
                          if (e.key === "Enter" && !e.shiftKey) {
                            e.preventDefault();
                            submitReply(c.id);
                          }
                        }}
                      />
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setActiveReplyId(null)}
                          className="h-6 px-2.5 rounded-md text-[10px] font-bold text-slate-500 hover:bg-slate-200/50 transition-colors"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => submitReply(c.id)}
                          disabled={!replyText[c.id]?.trim()}
                          className={`h-6 px-3 rounded-md text-[10px] font-bold shadow-sm transition-all flex items-center gap-1 ${
                            replyText[c.id]?.trim()
                              ? "bg-blue-600 text-white hover:bg-blue-700"
                              : "bg-slate-200 text-slate-400 cursor-not-allowed shadow-none"
                          }`}
                        >
                          Commit Reply
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Nested Sub-Thread Array Trees */}
                  {visibleReplies[c.id] && c.replies?.length > 0 && (
                    <div className="mt-3 pl-3.5 border-l-2 border-slate-100 space-y-4 pt-1 animate-in fade-in duration-150">
                      {c.replies.map((reply, idx) => (
                        <div key={idx} className="flex gap-2.5 items-start group/reply">
                          <div className={`w-5.5 h-5.5 rounded-md border text-[9px] font-bold flex items-center justify-center shadow-xs shrink-0 ${getUserAvatarBg(reply.user_name)}`}>
                            {reply.user_name?.[0]?.toUpperCase() || "U"}
                          </div>
                          <div className="flex-1 space-y-0.5 min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="text-xs font-bold text-slate-700">{reply.user_name}</span>
                              <span className="w-1 h-1 bg-slate-300 rounded-full" />
                              <time className="text-[9px] font-semibold text-slate-400 uppercase tracking-wider">
                                {formatSmartTime(reply.timestamp)}
                              </time>
                            </div>
                            <p className="text-xs text-slate-600 leading-normal break-words pr-2">
                              {reply.text}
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

      <div className="w-full border-t border-slate-100 pt-4" />

      {/* Global Composition Master Field */}
      <div className="flex gap-3.5 items-start bg-slate-50/50 border border-slate-200/80 rounded-2xl p-3 shadow-sm focus-within:border-blue-500/50 focus-within:ring-2 focus-within:ring-blue-500/5 transition-all">
        <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 border border-indigo-700 flex items-center justify-center text-white text-xs font-bold shadow-sm shrink-0">
          AM
        </div>
        <div className="flex-1 space-y-2">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Contribute to this discussion scope..."
            className="w-full bg-transparent text-xs font-medium text-slate-800 placeholder-slate-400 focus:outline-none resize-none pt-0.5"
            rows="3"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && comment.trim()) {
                e.preventDefault();
                handleCommentSubmit();
              }
            }}
          />
          
          <div className="flex items-center justify-between pt-1">
            <span className="text-[10px] text-slate-400 font-semibold flex items-center gap-1">
              <CornerDownRight size={11} className="text-slate-300" />
              Press Enter to broadcast instantly
            </span>

            {comment && (
              <div className="flex items-center gap-1.5 animate-in fade-in zoom-in-95 duration-100">
                <button
                  type="button"
                  onClick={() => setComment("")}
                  className="h-7 px-3 text-[11px] font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg transition-all"
                >
                  Clear
                </button>
                <button
                  type="button"
                  onClick={handleCommentSubmit}
                  className="h-7 px-3.5 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-bold border border-blue-700 rounded-lg shadow-sm transition-all flex items-center gap-1.5"
                >
                  <Send size={11} />
                  Broadcast Comment
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

    </div>
  );
};

export default CommentInput;
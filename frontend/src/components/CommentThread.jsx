import React, { useState } from 'react';
import axios from 'axios';

const API = "http://127.0.0.1:8000/api";

export default function CommentThread({ data, refresh, depth, token }) {
    const [collapsed, setCollapsed] = useState(false);

    const handleLike = (e) => {
        e.stopPropagation();
        const config = token ? { headers: { Authorization: `Token ${token}` } } : {};
        axios.post(`${API}/like/`, { type: "comment", id: data.id }, config)
            .then(refresh)
            .catch(err => {
                if (err.response && err.response.data.status === "already liked") {
                    // subtle shake animation or toast could go here
                    console.log("Already liked");
                } else if (err.response && err.response.status === 401) {
                    alert("Please login to like comments!");
                }
            });
    };

    const [reply, setReply] = useState("");
    const [showReply, setShowReply] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    const handleReply = (e) => {
        e.preventDefault();
        if (!reply.trim()) return;
        setSubmitting(true);
        const config = { headers: { Authorization: `Token ${token}` } };
        // We need post_id for comments. Let's assume the API handles it or inject it.
        // For now, the backend create_comment needs post_id.
        // Ideally the comment object should have the post_id.
        axios.post(`${API}/create-comment/`, {
            post_id: data.post_id || data.post, // Ensure this exists on comment object
            parent_id: data.id,
            content: reply
        }, config)
            .then(() => {
                setReply("");
                setShowReply(false);
                refresh();
            })
            .catch(() => alert("Failed to post reply."))
            .finally(() => setSubmitting(false));
    };

    // Indentation logic visually
    const isRoot = depth === 0;

    return (
        <div className={`
      ${!isRoot ? 'ml-4 pl-4 border-l-2 border-slate-700' : ''}
      group
    `}>
            <div
                className={`
          relative p-3 rounded-lg mb-2 transition-colors
          ${isRoot ? 'bg-slate-700/50' : 'hover:bg-slate-700/30'}
        `}
            >
                <div className="flex items-center justify-between">
                    <div className="text-slate-200">
                        <div className="text-xs text-slate-400 font-medium mb-1">
                            {data.author?.username || "Anonymous"}
                        </div>
                        {data.content}
                    </div>
                    <div className="flex items-center space-x-3">
                        {token && (
                            <button
                                onClick={() => setShowReply(!showReply)}
                                className="text-[10px] uppercase tracking-wider font-bold text-slate-500 hover:text-brand-400 transition-colors"
                            >
                                {showReply ? "Cancel" : "Reply"}
                            </button>
                        )}
                        <button
                            onClick={handleLike}
                            className="text-xs flex items-center space-x-1 text-slate-400 hover:text-pink-400 transition-colors"
                        >
                            <span>❤️</span>
                            <span>{data.like_count}</span>
                        </button>
                    </div>
                </div>

                {showReply && (
                    <form onSubmit={handleReply} className="mt-3 animate-in fade-in slide-in-from-top-1 duration-200">
                        <textarea
                            value={reply}
                            onChange={(e) => setReply(e.target.value)}
                            placeholder="Write a reply..."
                            className="w-full bg-slate-900 border border-slate-700 p-2 rounded focus:border-brand-500 outline-none transition-all resize-none h-16 text-xs"
                        />
                        <div className="flex justify-end mt-1">
                            <button
                                type="submit"
                                disabled={submitting || !reply.trim()}
                                className="bg-brand-500 hover:bg-brand-400 disabled:opacity-50 text-white font-bold py-1 px-3 rounded text-[10px] transition-all"
                            >
                                {submitting ? "Posting..." : "Reply"}
                            </button>
                        </div>
                    </form>
                )}
            </div>

            {!collapsed && data.children && data.children.length > 0 && (
                <div className="mt-2">
                    {data.children.map(child => (
                        <CommentThread key={child.id} data={child} refresh={refresh} depth={depth + 1} token={token} />
                    ))}
                </div>
            )}
        </div>
    );
}

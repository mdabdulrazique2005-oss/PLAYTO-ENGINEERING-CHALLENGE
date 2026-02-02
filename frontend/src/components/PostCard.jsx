import React from 'react';
import CommentThread from './CommentThread';
import axios from 'axios';

const API = "http://127.0.0.1:8000/api";

export default function PostCard({ post, refresh, token }) {
    const handleLike = () => {
        const config = token ? { headers: { Authorization: `Token ${token}` } } : {};
        axios.post(`${API}/like/`, { type: "post", id: post.id }, config)
            .then(refresh)
            .catch(err => {
                if (err.response && err.response.data.status === "already liked") {
                    alert("You already liked this!");
                } else if (err.response && err.response.status === 401) {
                    alert("Please login to like posts!");
                }
            });
    };

    const [reply, setReply] = React.useState("");
    const [showReply, setShowReply] = React.useState(false);
    const [submitting, setSubmitting] = React.useState(false);

    const handleReply = (e) => {
        e.preventDefault();
        if (!reply.trim()) return;
        setSubmitting(true);
        const config = { headers: { Authorization: `Token ${token}` } };
        axios.post(`${API}/create-comment/`, {
            post_id: post.id,
            content: reply
        }, config)
            .then(() => {
                setReply("");
                setShowReply(false);
                refresh();
            })
            .catch(() => alert("Failed to post comment."))
            .finally(() => setSubmitting(false));
    };

    return (
        <div className="bg-slate-800 rounded-xl p-6 mb-6 shadow-lg border border-slate-700 hover:border-slate-600 transition-colors">
            <div className="flex justify-between items-start mb-4">
                <div>
                    <h3 className="text-xl font-semibold text-white mb-1">{post.content}</h3>
                    <p className="text-slate-400 text-sm">Posted by {post.author?.username || "Anonymous"}</p>
                </div>
                <div className="flex items-center space-x-2">
                    {token && (
                        <button
                            onClick={() => setShowReply(!showReply)}
                            className="text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 px-3 py-1 rounded-full transition-all"
                        >
                            {showReply ? "Cancel" : "Reply"}
                        </button>
                    )}
                    <button
                        onClick={handleLike}
                        className="flex items-center space-x-2 px-4 py-2 rounded-full bg-slate-700 hover:bg-slate-600 text-pink-400 transition-all active:scale-95"
                    >
                        <span>❤️</span>
                        <span className="font-bold">{post.like_count}</span>
                    </button>
                </div>
            </div>

            {showReply && (
                <form onSubmit={handleReply} className="mb-6 animate-in slide-in-from-top-2 duration-300">
                    <textarea
                        value={reply}
                        onChange={(e) => setReply(e.target.value)}
                        placeholder="Write a reply..."
                        className="w-full bg-slate-900 border border-slate-700 p-3 rounded-lg focus:border-brand-500 outline-none transition-all resize-none h-20 text-sm"
                    />
                    <div className="flex justify-end mt-2">
                        <button
                            type="submit"
                            disabled={submitting || !reply.trim()}
                            className="bg-brand-500 hover:bg-brand-400 disabled:opacity-50 text-white font-bold py-1 px-4 rounded text-xs transition-all"
                        >
                            {submitting ? "Replying..." : "Post Reply"}
                        </button>
                    </div>
                </form>
            )}

            <div className="space-y-4 pt-4 border-t border-slate-700">
                <div className="flex items-center justify-between mb-4">
                    <h4 className="text-sm font-medium text-slate-400 uppercase tracking-wide">
                        Discussion ({post.comment_count || 0})
                    </h4>
                </div>
                {post.comments.map(c => (
                    <CommentThread key={c.id} data={c} refresh={refresh} depth={0} token={token} />
                ))}
            </div>
        </div>
    );
}

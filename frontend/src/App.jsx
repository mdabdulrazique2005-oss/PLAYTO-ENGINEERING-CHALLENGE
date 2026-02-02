import { useEffect, useState } from "react";
import axios from "axios";
import PostCard from "./components/PostCard";
import LeaderboardWidget from "./components/LeaderboardWidget";

const API = "http://127.0.0.1:8000/api";

export default function App() {
  const [posts, setPosts] = useState([]);
  const [leaders, setLeaders] = useState([]);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLogin, setIsLogin] = useState(true);

  const loadData = () => {
    const config = token ? { headers: { Authorization: `Token ${token}` } } : {};

    Promise.all([
      axios.get(`${API}/feed/`, { ...config, params: { t: Date.now() } }),
      axios.get(`${API}/leaderboard/`, { ...config, params: { t: Date.now() } })
    ])
      .then(([feedRes, leadRes]) => {
        setPosts(feedRes.data);
        setLeaders(leadRes.data);
        setError(null);
      })
      .catch((err) => {
        if (err.response && err.response.status === 401) {
          setToken(null);
          localStorage.removeItem("token");
        }
        setError("Failed to reach the mothership (API Error)");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, [token]);

  const [newPost, setNewPost] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleCreatePost = (e) => {
    e.preventDefault();
    if (!newPost.trim()) return;
    setSubmitting(true);
    const config = { headers: { Authorization: `Token ${token}` } };
    axios.post(`${API}/create-post/`, { content: newPost }, config)
      .then(() => {
        setNewPost("");
        loadData();
      })
      .catch(() => setError("Failed to create post."))
      .finally(() => setSubmitting(false));
  };

  const handleAuth = (e) => {
    e.preventDefault();
    const endpoint = isLogin ? "login" : "signup";
    axios.post(`${API}/${endpoint}/`, { username, password })
      .then(res => {
        const newToken = res.data.token;
        setToken(newToken);
        localStorage.setItem("token", newToken);
        setError(null);
      })
      .catch((err) => {
        const msg = err.response?.data?.error || err.response?.data?.non_field_errors?.[0] || "Authentication failed. Check your credentials.";
        setError(msg);
      });
  };

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem("token");
  };

  if (loading && posts.length === 0) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-brand-500 animate-pulse">
        Loading the future...
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans selection:bg-brand-500 selection:text-white">
      {/* Header */}
      <header className="fixed w-full z-10 bg-slate-900/80 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-brand-500 to-purple-500 bg-clip-text text-transparent">
            Playto Community
          </h1>
          <div className="flex items-center space-x-4">
            {token ? (
              <button
                onClick={handleLogout}
                className="text-sm bg-slate-800 hover:bg-slate-700 px-3 py-1 rounded border border-slate-700"
              >
                Logout
              </button>
            ) : (
              <div className="text-sm text-slate-500">Guest Mode</div>
            )}
            <div className="text-sm text-slate-500">
              Prototype v2.0
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto pt-24 px-4 pb-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Feed Section */}
        <div className="lg:col-span-2">
          {token ? (
            <div className="bg-slate-800 rounded-xl p-6 mb-8 border border-slate-700 shadow-xl">
              <h3 className="text-lg font-semibold mb-4 text-white">Start a Discussion</h3>
              <form onSubmit={handleCreatePost} className="space-y-4">
                <textarea
                  value={newPost}
                  onChange={(e) => setNewPost(e.target.value)}
                  placeholder="What's on your mind?"
                  className="w-full bg-slate-900 border border-slate-700 p-4 rounded-lg focus:border-brand-500 outline-none transition-all resize-none h-24"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={submitting || !newPost.trim()}
                    className="bg-brand-500 hover:bg-brand-400 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold py-2 px-6 rounded-lg shadow-lg shadow-brand-500/20 active:scale-95 transition-all text-sm"
                  >
                    {submitting ? "Posting..." : "Post to Community"}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="bg-slate-800/50 p-6 rounded-xl mb-6 border border-slate-700 text-center animate-in fade-in slide-in-from-top-4 duration-500">
              <h3 className="text-lg font-semibold mb-2">{isLogin ? "Welcome Back" : "Join the Community"}</h3>
              <p className="text-slate-400 mb-4 text-sm">Please {isLogin ? "login" : "sign up"} to participate!</p>
              <form onSubmit={handleAuth} className="flex flex-col space-y-3 max-w-xs mx-auto text-sm">
                <input
                  type="text"
                  placeholder="Username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="bg-slate-900 border border-slate-700 p-2 rounded focus:border-brand-500 outline-none"
                />
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="bg-slate-900 border border-slate-700 p-2 rounded focus:border-brand-500 outline-none transition-all"
                />
                <button type="submit" className="bg-brand-500 hover:bg-brand-400 text-white font-bold py-2 rounded shadow-lg shadow-brand-500/20 active:scale-95 transition-all">
                  {isLogin ? "Login" : "Sign Up"}
                </button>
                <button
                  type="button"
                  onClick={() => setIsLogin(!isLogin)}
                  className="text-xs text-slate-500 hover:text-slate-400 mt-2 underline"
                >
                  {isLogin ? "Don't have an account? Sign up" : "Already have an account? Login"}
                </button>
              </form>
            </div>
          )}

          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">Latest Discussions</h2>
            <button
              onClick={loadData}
              className="text-sm text-brand-500 hover:text-brand-400 underline decoration-dotted"
            >
              Refresh Feed
            </button>
          </div>

          {error && (
            <div className="bg-red-900/50 border border-red-800 text-red-200 p-4 rounded-lg mb-6">
              {error}
            </div>
          )}

          {posts.length === 0 && !error && (
            <div className="text-center py-20 text-slate-600">
              <p>It's quiet here...</p>
              <p className="text-sm mt-2">Be the first to say something!</p>
            </div>
          )}

          {posts.map(post => (
            <PostCard key={post.id} post={post} refresh={loadData} token={token} />
          ))}
        </div>

        {/* Sidebar */}
        <div className="hidden lg:block">
          <LeaderboardWidget leaders={leaders} />
        </div>

        {/* Mobile Leaderboard Fallback */}
        <div className="lg:hidden">
          <LeaderboardWidget leaders={leaders} />
        </div>
      </main>
    </div>
  );
}

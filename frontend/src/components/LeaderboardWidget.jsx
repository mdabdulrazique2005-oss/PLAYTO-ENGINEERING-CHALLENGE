import React from 'react';

export default function LeaderboardWidget({ leaders }) {
    return (
        <div className="bg-slate-800 p-6 rounded-xl shadow-lg border border-slate-700 h-fit sticky top-6">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center">
                <span className="mr-2">🏆</span>
                Top 5 (24h)
            </h2>

            {leaders.length === 0 ? (
                <p className="text-slate-500 text-sm">No activity yet. Be the first!</p>
            ) : (
                <ul className="space-y-3">
                    {leaders.map((l, index) => (
                        <li key={l.user__username} className="flex items-center justify-between p-2 rounded hover:bg-slate-700/50 transition-colors">
                            <div className="flex items-center">
                                <span className={`
                    w-6 h-6 flex items-center justify-center rounded-full text-xs font-bold mr-3
                    ${index === 0 ? 'bg-yellow-500 text-yellow-900' :
                                        index === 1 ? 'bg-slate-400 text-slate-900' :
                                            index === 2 ? 'bg-orange-700 text-orange-200' : 'bg-slate-700 text-slate-400'}
                `}>
                                    {index + 1}
                                </span>
                                <span className="text-slate-200 font-medium">{l.user__username}</span>
                            </div>
                            <span className="font-mono text-brand-500 font-bold">{l.karma} pts</span>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

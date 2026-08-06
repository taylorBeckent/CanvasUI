"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, type ArticleListItem } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function ProfilePage() {
    const { user, loading: authLoading, refreshUser } = useAuth();
    const [articles, setArticles] = useState<ArticleListItem[]>([]);
    const [bio, setBio] = useState("");
    const [editing, setEditing] = useState(false);
    const [saving, setSaving] = useState(false);
    const router = useRouter();

    useEffect(() => {
        if (!authLoading && !user) {
            router.push("/login");
        }
    }, [authLoading, user, router]);

    useEffect(() => {
        if (user) {
            setBio(user.bio || "");
            api.getUserArticles(user.id).then(setArticles).catch(() => { });
        }
    }, [user]);

    const handleSaveBio = async () => {
        setSaving(true);
        try {
            await api.updateMe({ bio });
            await refreshUser();
            setEditing(false);
        } catch {
            alert("保存失败");
        } finally {
            setSaving(false);
        }
    };

    if (authLoading || !user) return null;

    return (
        <div className="max-w-4xl mx-auto px-6 py-12">
            <div className="p-8 rounded-2xl bg-dark-800/50 border border-white/5 mb-10">
                <div className="flex items-start gap-6">
                    <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-3xl font-bold text-white shrink-0">
                        {user.username[0].toUpperCase()}
                    </div>
                    <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                            <h1 className="text-2xl font-bold text-white">{user.username}</h1>
                            {user.role === "admin" && (
                                <span className="px-2 py-0.5 text-xs bg-primary-500/20 text-primary-300 rounded-md">
                                    管理员
                                </span>
                            )}
                        </div>
                        <p className="text-sm text-gray-400 mb-3">{user.email}</p>

                        {editing ? (
                            <div className="space-y-3">
                                <textarea
                                    value={bio}
                                    onChange={(e) => setBio(e.target.value)}
                                    rows={3}
                                    className="w-full px-4 py-2.5 rounded-xl bg-dark-900 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 transition-colors resize-none"
                                    placeholder="介绍一下自己..."
                                />
                                <div className="flex gap-2">
                                    <button
                                        onClick={handleSaveBio}
                                        disabled={saving}
                                        className="px-4 py-1.5 text-sm bg-primary-600 hover:bg-primary-500 text-white rounded-lg transition-colors"
                                    >
                                        {saving ? "保存中..." : "保存"}
                                    </button>
                                    <button
                                        onClick={() => {
                                            setEditing(false);
                                            setBio(user.bio || "");
                                        }}
                                        className="px-4 py-1.5 text-sm text-gray-400 hover:text-white transition-colors"
                                    >
                                        取消
                                    </button>
                                </div>
                            </div>
                        ) : (
                            <div className="flex items-start gap-3">
                                <p className="text-sm text-gray-300">
                                    {user.bio || "这个人很懒，还没有写简介。"}
                                </p>
                                <button
                                    onClick={() => setEditing(true)}
                                    className="text-xs text-primary-400 hover:text-primary-300 shrink-0"
                                >
                                    编辑
                                </button>
                            </div>
                        )}

                        <p className="text-xs text-gray-500 mt-3">
                            加入于 {new Date(user.created_at).toLocaleDateString("zh-CN")}
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-white">
                    我的文章 ({articles.length})
                </h2>
                {user.role === "admin" && (
                    <Link
                        href="/editor"
                        className="px-4 py-2 text-sm bg-primary-600 hover:bg-primary-500 text-white rounded-lg transition-colors"
                    >
                        + 写文章
                    </Link>
                )}
            </div>

            {articles.length > 0 ? (
                <div className="space-y-4">
                    {articles.map((article) => (
                        <Link
                            key={article.id}
                            href={`/articles/${article.id}`}
                            className="block p-5 rounded-xl bg-dark-800/50 border border-white/5 hover:border-primary-500/30 transition-all"
                        >
                            <h3 className="text-white font-medium mb-1">{article.title}</h3>
                            <p className="text-sm text-gray-400 line-clamp-2">
                                {article.summary || "暂无摘要"}
                            </p>
                            <div className="flex items-center gap-3 mt-3 text-xs text-gray-500">
                                <span>{new Date(article.created_at).toLocaleDateString("zh-CN")}</span>
                                {article.tags && (
                                    <span className="text-primary-400/70">{article.tags}</span>
                                )}
                            </div>
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 text-gray-500">
                    <p>还没有发布文章</p>
                </div>
            )}
        </div>
    );
}

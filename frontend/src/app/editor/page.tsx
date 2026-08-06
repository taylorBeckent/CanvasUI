"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function EditorPage() {
    return (
        <Suspense fallback={<div className="py-20 text-center text-gray-500">加载中...</div>}>
            <EditorContent />
        </Suspense>
    );
}

function EditorContent() {
    const { user, loading: authLoading } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const editId = searchParams.get("id");

    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [summary, setSummary] = useState("");
    const [tags, setTags] = useState("");
    const [coverImage, setCoverImage] = useState("");
    const [preview, setPreview] = useState(false);
    const [saving, setSaving] = useState(false);

    // useEffect(() => {
    //     if (!authLoading && (!user || user.role !== "admin")) {
    //         router.push("/login");
    //     }
    // }, [authLoading, user, router]);

    useEffect(() => {
        if (editId) {
            api.getArticle(Number(editId)).then((article) => {
                setTitle(article.title);
                setContent(article.content);
                setSummary(article.summary || "");
                setTags(article.tags || "");
                setCoverImage(article.cover_image || "");
            });
        }
    }, [editId]);

    const handleSave = async (publish: boolean) => {
        if (!title.trim() || !content.trim()) {
            alert("标题和内容不能为空");
            return;
        }
        setSaving(true);
        try {
            const data = {
                title: title.trim(),
                content,
                summary: summary.trim() || undefined,
                tags: tags.trim() || undefined,
                cover_image: coverImage.trim() || undefined,
                is_published: publish,
            };

            if (editId) {
                await api.updateArticle(Number(editId), data);
            } else {
                await api.createArticle(data);
            }
            router.push("/articles");
        } catch (err) {
            alert(err instanceof Error ? err.message : "保存失败");
        } finally {
            setSaving(false);
        }
    };

    if (authLoading) {
        return (
            <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
                <div className="text-gray-400">加载中...</div>
            </div>
        );
    }

    if (!user) {
    // if (!user || user.role !== "admin") {
        return (
            <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center">
                <div className="text-center">
                    <p className="text-gray-400 mb-4">需要登录管理员账户才能访问</p>
                    <button
                        onClick={() => router.push("/login")}
                        className="px-6 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-lg transition-colors"
                    >
                        去登录
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto px-6 py-12">
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-2xl font-bold text-white">
                    {editId ? "编辑文章" : "写新文章"}
                </h1>
                <div className="flex gap-3">
                    <button
                        onClick={() => setPreview(!preview)}
                        className="px-4 py-2 text-sm border border-white/10 text-gray-300 hover:text-white rounded-lg transition-colors"
                    >
                        {preview ? "编辑" : "预览"}
                    </button>
                    <button
                        onClick={() => handleSave(false)}
                        disabled={saving}
                        className="px-4 py-2 text-sm border border-white/10 text-gray-300 hover:text-white rounded-lg transition-colors"
                    >
                        存草稿
                    </button>
                    <button
                        onClick={() => handleSave(true)}
                        disabled={saving}
                        className="px-5 py-2 text-sm bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-medium rounded-lg transition-colors"
                    >
                        {saving ? "发布中..." : "发布"}
                    </button>
                </div>
            </div>

            <div className="grid gap-6">
                <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="文章标题"
                    className="w-full px-5 py-3.5 text-xl font-semibold rounded-xl bg-dark-800 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 transition-colors"
                />

                <div className="grid md:grid-cols-2 gap-4">
                    <input
                        type="text"
                        value={summary}
                        onChange={(e) => setSummary(e.target.value)}
                        placeholder="文章摘要（可选）"
                        className="px-4 py-2.5 rounded-xl bg-dark-800 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 transition-colors"
                    />
                    <input
                        type="text"
                        value={tags}
                        onChange={(e) => setTags(e.target.value)}
                        placeholder="标签，用逗号分隔，如：Docker,Python"
                        className="px-4 py-2.5 rounded-xl bg-dark-800 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 transition-colors"
                    />
                </div>

                <input
                    type="text"
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                    placeholder="封面图片 URL（可选）"
                    className="px-4 py-2.5 rounded-xl bg-dark-800 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 transition-colors"
                />

                {preview ? (
                    <div className="min-h-[500px] p-8 rounded-xl bg-dark-800 border border-white/10">
                        <div className="prose-dark">
                            <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                {content || "*暂无内容*"}
                            </ReactMarkdown>
                        </div>
                    </div>
                ) : (
                    <textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="使用 Markdown 格式编写文章内容..."
                        className="w-full min-h-[500px] px-5 py-4 rounded-xl bg-dark-800 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 transition-colors resize-y font-mono text-sm leading-relaxed"
                    />
                )}
            </div>
        </div>
    );
}

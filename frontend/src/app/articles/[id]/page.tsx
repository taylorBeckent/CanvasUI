"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import BendCard from "@/components/BendCard";
import { api, type Article } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function ArticleDetailPage() {
    const { id } = useParams<{ id: string }>();
    const [article, setArticle] = useState<Article | null>(null);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        api
            .getArticle(Number(id))
            .then(setArticle)
            .catch(() => router.push("/articles"))
            .finally(() => setLoading(false));
    }, [id, router]);

    const handleDelete = async () => {
        if (!confirm("确定要删除这篇文章吗？")) return;
        try {
            await api.deleteArticle(Number(id));
            router.push("/articles");
        } catch {
            alert("删除失败");
        }
    };

    if (loading) {
        return (
            <div className="max-w-3xl mx-auto px-6 py-12">
                <div className="h-10 w-2/3 bg-dark-800 rounded animate-pulse mb-6" />
                <div className="space-y-3">
                    {[...Array(8)].map((_, i) => (
                        <div key={i} className="h-4 bg-dark-800/50 rounded animate-pulse" />
                    ))}
                </div>
            </div>
        );
    }

    if (!article) return null;

    return (
        <div className="max-w-3xl mx-auto px-6 py-12">
            <header className="mb-10">
                <div className="flex flex-wrap gap-2 mb-4">
                    {article.tags?.split(",").map((tag) => (
                        <span
                            key={tag}
                            className="px-3 py-1 text-xs bg-primary-500/10 text-primary-300 rounded-lg"
                        >
                            {tag.trim()}
                        </span>
                    ))}
                </div>
                <h1 className="text-3xl md:text-4xl font-bold text-white mb-4">
                    {article.title}
                </h1>
                <div className="flex items-center gap-4 text-sm text-gray-400">
                    <span>{article.author_name}</span>
                    <span>·</span>
                    <span>{new Date(article.created_at).toLocaleDateString("zh-CN")}</span>
                    {user?.role === "admin" && (
                        <div className="ml-auto flex gap-2">
                            <button
                                onClick={() => router.push(`/editor?id=${article.id}`)}
                                className="px-3 py-1.5 text-xs bg-primary-600/20 text-primary-300 hover:bg-primary-600/30 rounded-lg transition-colors"
                            >
                                编辑
                            </button>
                            <button
                                onClick={handleDelete}
                                className="px-3 py-1.5 text-xs bg-red-600/20 text-red-300 hover:bg-red-600/30 rounded-lg transition-colors"
                            >
                                删除
                            </button>
                        </div>
                    )}
                </div>
            </header>

            <BendCard maxTilt={3} glareOpacity={0.1} className="rounded-2xl">
                <article className="prose-dark p-8 md:p-10 rounded-2xl bg-dark-800/40 border border-white/5">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                        {article.content}
                    </ReactMarkdown>
                </article>
            </BendCard>
        </div>
    );
}

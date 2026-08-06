"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ArticleCard from "@/components/ArticleCard";
import { api, type ArticleListItem } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export default function HomePage() {
    const { user } = useAuth();
    const [articles, setArticles] = useState<ArticleListItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api
            .getArticles(1, 6)
            .then((res) => setArticles(res.items))
            .catch(() => { })
            .finally(() => setLoading(false));
    }, []);

    return (
        <div>
            <section className="relative py-24 px-6">
                <div className="max-w-4xl mx-auto text-center">
                    <h1 className="text-5xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-white via-primary-200 to-primary-400 bg-clip-text text-transparent leading-tight">
                        记录技术，分享思考
                    </h1>
                    <p className="text-xl text-gray-400 mb-10 max-w-2xl mx-auto">
                        工作中遇到的每一个问题，都是成长的阶梯。
                        这里记录着我的技术探索与实践经验。
                    </p>
                    <div className="flex gap-4 justify-center">
                        <Link
                            href="/articles"
                            className="px-8 py-3 bg-primary-600 hover:bg-primary-500 text-white font-medium rounded-xl transition-all hover:shadow-lg hover:shadow-primary-600/25"
                        >
                            浏览文章
                        </Link>
                        <Link
                            // href={user ? "/editor" : "/login"}
                            href={"/editor" }
                            className="px-8 py-3 border border-white/10 hover:border-primary-500/50 text-gray-300 hover:text-white font-medium rounded-xl transition-all"
                        >
                            开始写作
                        </Link>
                    </div>
                </div>
            </section>

            <section className="max-w-6xl mx-auto px-6 pb-24">
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-bold text-white">最新文章</h2>
                    <Link
                        href="/articles"
                        className="text-sm text-primary-400 hover:text-primary-300"
                    >
                        查看全部 →
                    </Link>
                </div>

                {loading ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[...Array(3)].map((_, i) => (
                            <div
                                key={i}
                                className="h-52 rounded-2xl bg-dark-800/50 animate-pulse"
                            />
                        ))}
                    </div>
                ) : (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {articles.map((article) => (
                            <ArticleCard key={article.id} article={article} />
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

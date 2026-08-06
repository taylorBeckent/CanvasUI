"use client";

import { useEffect, useState } from "react";
import ArticleCard from "@/components/ArticleCard";
import { api, type PaginatedArticles } from "@/lib/api";

export default function ArticlesPage() {
  const [data, setData] = useState<PaginatedArticles | null>(null);
  const [page, setPage] = useState(1);
  const [tag, setTag] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .getArticles(page, 9, tag || undefined)
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [page, tag]);

  const totalPages = data ? Math.ceil(data.total / data.page_size) : 0;

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-white mb-2">技术文章</h1>
        <p className="text-gray-400">工作中遇到的问题与解决方案</p>
      </div>

      <div className="mb-8">
        <input
          type="text"
          value={tag}
          onChange={(e) => {
            setTag(e.target.value);
            setPage(1);
          }}
          placeholder="按标签筛选，如：Docker, Python..."
          className="w-full max-w-sm px-4 py-2.5 rounded-xl bg-dark-800 border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-primary-500 transition-colors"
        />
      </div>

      {loading ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-52 rounded-2xl bg-dark-800/50 animate-pulse" />
          ))}
        </div>
      ) : data && data.items.length > 0 ? (
        <>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.items.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-10">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${
                    p === page
                      ? "bg-primary-600 text-white"
                      : "bg-dark-800 text-gray-400 hover:text-white"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-20 text-gray-500">
          <p className="text-lg mb-2">暂无文章</p>
          <p className="text-sm">换个标签试试，或者稍后再来</p>
        </div>
      )}
    </div>
  );
}

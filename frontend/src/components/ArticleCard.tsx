import Link from "next/link";
import BendCard from "@/components/BendCard";
import type { ArticleListItem } from "@/lib/api";

export default function ArticleCard({ article }: { article: ArticleListItem }) {
  return (
    <BendCard className="h-full rounded-2xl">
      <Link
        href={`/articles/${article.id}`}
        className="group flex h-full flex-col p-6 rounded-2xl bg-dark-800/50 border border-white/5 hover:border-primary-500/30 hover:bg-dark-800/80 transition-colors duration-300"
        style={{ transform: "translateZ(30px)", transformStyle: "preserve-3d" }}
      >
        <div className="flex flex-wrap gap-2 mb-3">
          {article.tags?.split(",").map((tag) => (
            <span
              key={tag}
              className="px-2 py-0.5 text-xs bg-primary-500/10 text-primary-300 rounded-md"
            >
              {tag.trim()}
            </span>
          ))}
        </div>
        <h3 className="text-lg font-semibold text-white mb-2 group-hover:text-primary-300 transition-colors line-clamp-2">
          {article.title}
        </h3>
        <p className="text-sm text-gray-400 line-clamp-3 mb-4 flex-1">
          {article.summary || "暂无摘要"}
        </p>
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>{article.author_name}</span>
          <span>{new Date(article.created_at).toLocaleDateString("zh-CN")}</span>
        </div>
      </Link>
    </BendCard>
  );
}

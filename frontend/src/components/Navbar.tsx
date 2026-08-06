"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";

export default function Navbar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const isActive = (path: string) =>
    pathname === path
      ? "text-primary-400 border-primary-400"
      : "text-gray-400 hover:text-white border-transparent";

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-xl bg-dark-950/80 border-b border-white/5">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary-500 to-primary-700 flex items-center justify-center text-white font-bold text-sm group-hover:scale-110 transition-transform">
            C
          </div>
          <span className="text-lg font-bold text-white">
            Taylor<span className="text-primary-400">Beyckent</span>
          </span>
        </Link>

        <div className="flex items-center gap-1">
          <Link
            href="/"
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${isActive("/")}`}
          >
            首页
          </Link>
          <Link
            href="/articles"
            className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${isActive("/articles")}`}
          >
            文章
          </Link>
          {user && (
            <Link
              href="/profile"
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${isActive("/profile")}`}
            >
              主页
            </Link>
          )}
          {user?.role === "admin" && (
            <Link
              href="/editor"
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${isActive("/editor")}`}
            >
              写文章
            </Link>
          )}

          <div className="ml-4 pl-4 border-l border-white/10">
            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-sm text-gray-300">
                  {user.username}
                  {user.role === "admin" && (
                    <span className="ml-1.5 px-1.5 py-0.5 text-[10px] bg-primary-500/20 text-primary-300 rounded">
                      Admin
                    </span>
                  )}
                </span>
                <button
                  onClick={handleLogout}
                  className="text-sm text-gray-500 hover:text-red-400 transition-colors"
                >
                  退出
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="px-4 py-1.5 text-sm font-medium text-white bg-primary-600 hover:bg-primary-500 rounded-lg transition-colors"
              >
                登录
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

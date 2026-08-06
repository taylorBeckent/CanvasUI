import type { Metadata } from "next";
import { AuthProvider } from "@/lib/auth";
import CanvasBackground from "@/components/CanvasBackground";
import Navbar from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
    title: "taylorBeyckent - 技术博客",
    description: "记录工作中遇到的技术问题与解决方案",
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <html lang="zh-CN">
            <body className="antialiased">
                <AuthProvider>
                    <CanvasBackground />
                    <Navbar />
                    <main className="min-h-[calc(100vh-4rem)]">{children}</main>
                </AuthProvider>
            </body>
        </html>
    );
}

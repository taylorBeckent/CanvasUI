"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";
import { api, type User } from "@/lib/api";

interface AuthContextType {
    user: User | null;
    loading: boolean;
    login: (username: string, password: string) => Promise<void>;
    register: (username: string, email: string, password: string) => Promise<void>;
    logout: () => void;
    refreshUser: () => Promise<void>;
    updateUser: (updates: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const STORAGE_USER_KEY = "user";
const STORAGE_TOKEN_KEY = "token";

function loadUserFromStorage(): User | null {
    if (typeof window === "undefined") return null;
    try {
        const raw = sessionStorage.getItem(STORAGE_USER_KEY) || localStorage.getItem(STORAGE_USER_KEY);
        if (!raw) return null;
        return JSON.parse(raw) as User;
    } catch {
        return null;
    }
}

function saveUserToStorage(user: User) {
    const raw = JSON.stringify(user);
    sessionStorage.setItem(STORAGE_USER_KEY, raw);
    localStorage.setItem(STORAGE_USER_KEY, raw);
}

function clearUserFromStorage() {
    sessionStorage.removeItem(STORAGE_USER_KEY);
    localStorage.removeItem(STORAGE_USER_KEY);
    localStorage.removeItem(STORAGE_TOKEN_KEY);
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [loading, setLoading] = useState(true);

    const initAuth = useCallback(async () => {
        const cachedUser = loadUserFromStorage();
        const token = localStorage.getItem(STORAGE_TOKEN_KEY);

        if (cachedUser && token) {
            // 优先从本地缓存恢复，避免不必要的 getMe() 调用
            setUser(cachedUser);
            setLoading(false);
            return;
        }

        if (!token) {
            clearUserFromStorage();
            setLoading(false);
            return;
        }

        // 只有 token 但无缓存 user 时，降级调用 getMe() 验证
        try {
            const me = await api.getMe();
            setUser(me);
            saveUserToStorage(me);
        } catch {
            clearUserFromStorage();
            setUser(null);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        initAuth();
    }, [initAuth]);

    const login = async (username: string, password: string) => {
        const res = await api.login({ username, password });
        localStorage.setItem(STORAGE_TOKEN_KEY, res.access_token);
        saveUserToStorage(res.user);
        setUser(res.user);
    };

    const register = async (username: string, email: string, password: string) => {
        const res = await api.register({ username, email, password });
        localStorage.setItem(STORAGE_TOKEN_KEY, res.access_token);
        saveUserToStorage(res.user);
        setUser(res.user);
    };

    const logout = () => {
        clearUserFromStorage();
        setUser(null);
    };

    const refreshUser = async () => {
        try {
            const me = await api.getMe();
            setUser(me);
            saveUserToStorage(me);
        } catch {
            clearUserFromStorage();
            setUser(null);
        }
    };

    const updateUser = (updates: Partial<User>) => {
        setUser((prev) => {
            if (!prev) return prev;
            const merged = { ...prev, ...updates };
            saveUserToStorage(merged);
            return merged;
        });
    };

    return (
        <AuthContext.Provider
            value={{ user, loading, login, register, logout, refreshUser, updateUser }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error("useAuth must be used within AuthProvider");
    return ctx;
}

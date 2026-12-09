"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { PageWorkspaceSkeleton } from "@/components/shared/Skeletons";

export default function DiscussLayout({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
        const token = localStorage.getItem("token");
        if (!token) router.push("/login");
    }, [router]);

    return (
        <div className="min-h-screen bg-[#0F172A] text-white flex flex-col">
            {mounted ? children : <PageWorkspaceSkeleton />}
        </div>
    );
}

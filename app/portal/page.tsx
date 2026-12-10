"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { PageWorkspaceSkeleton } from "@/components/shared/Skeletons";

export default function PortalRedirectPage() {
  const router = useRouter();
  useEffect(() => {
    router.replace("/client-portal");
  }, [router]);

  return <PageWorkspaceSkeleton />;
}

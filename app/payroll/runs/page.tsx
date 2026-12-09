"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import PayrollHeader from "@/components/payroll/PayrollHeader";
import { useBranchContext } from "@/lib/branchContext";
import { TableSkeleton } from "@/components/shared/Skeletons";
import { Plus, Calendar } from "lucide-react";

type PayrollRun = {
    id: string;
    period?: string;
    currency?: string;
    totalNet?: number;
    employeeCount?: number;
    workflowStage?: string;
    createdAt?: string;
};

export default function PayrollRunsPage() {
    const router = useRouter();
    const { activeBranch } = useBranchContext();
    const companyId = activeBranch?.id || "";
    const [runs, setRuns] = useState<PayrollRun[]>([]);
    const [loading, setLoading] = useState<boolean>(true);

    useEffect(() => {
        fetchRuns();
    }, [companyId]);

    const fetchRuns = async () => {
        const email = typeof window !== "undefined" ? (localStorage.getItem("user_email") || "") : "";
        if (!companyId && !email) {
            setLoading(false);
            return;
        }
        setLoading(true);
        try {
            const res = await fetch(`/api/payroll?company_id=${encodeURIComponent(companyId)}&email=${encodeURIComponent(email)}`, { cache: "no-store" });
            if (res.ok) {
                const data = await res.json();
                setRuns(Array.isArray(data?.runs) ? data.runs : []);
            } else {
                setRuns([]);
            }
        } catch (err) {
            console.error(err);
            setRuns([]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex flex-col min-h-screen bg-[#0F172A] text-white">
            <PayrollHeader />

            <div className="flex-1 p-8 overflow-y-auto">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-2xl font-bold">Payroll Batches &amp; Runs</h1>
                        <p className="text-sm text-gray-400">Manage monthly and bi-weekly salary batches</p>
                    </div>
                    <button
                        onClick={() => router.push("/payroll")}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 font-medium cursor-pointer"
                    >
                        <Plus size={18} /> New Payroll Run
                    </button>
                </div>

                {loading ? (
                    <TableSkeleton rows={4} cols={5} />
                ) : runs.length === 0 ? (
                    <div className="bg-[#1E293B] border border-gray-700 rounded-xl p-12 text-center max-w-xl mx-auto mt-8">
                        <Calendar size={48} className="text-purple-400 mx-auto mb-4" />
                        <h3 className="text-lg font-bold text-white mb-2">No Payroll Batches Yet</h3>
                        <p className="text-gray-400 text-sm mb-6">
                            Create batch payroll runs to process salaries for all department employees simultaneously.
                        </p>
                        <button
                            onClick={() => router.push("/payroll")}
                            className="galaxy-btn-primary !py-2.5 !px-6 text-sm inline-flex items-center gap-2 cursor-pointer"
                        >
                            <Plus size={16} /> Create First Batch
                        </button>
                    </div>
                ) : (
                    <div className="bg-[#1E293B] border border-gray-700 rounded-xl overflow-hidden">
                        <table className="w-full text-left">
                            <thead className="bg-[#0F172A] border-b border-gray-700 text-xs text-gray-400 uppercase">
                                <tr>
                                    <th className="p-4">Run ID / Period</th>
                                    <th className="p-4">Staff Count</th>
                                    <th className="p-4">Total Net</th>
                                    <th className="p-4">Stage</th>
                                    <th className="p-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-700 text-sm">
                                {runs.map((r) => (
                                    <tr key={r.id} className="hover:bg-white/5">
                                        <td className="p-4 font-semibold text-white">{r.period || r.id}</td>
                                        <td className="p-4 text-gray-300">{r.employeeCount || 0}</td>
                                        <td className="p-4 text-gray-300">{r.currency || "PKR"} {(Number(r.totalNet) || 0).toLocaleString()}</td>
                                        <td className="p-4">
                                            <span className="px-2 py-1 text-xs rounded-full bg-blue-500/20 text-blue-400 uppercase">
                                                {r.workflowStage || "draft"}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right">
                                            <button onClick={() => router.push("/payroll")} className="text-purple-400 hover:text-purple-300 text-sm font-medium cursor-pointer">
                                                Open in Console
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

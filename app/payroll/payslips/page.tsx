"use client";

import PayrollHeader from "@/components/payroll/PayrollHeader";
import { useBranchContext } from "@/lib/branchContext";
import { TableSkeleton } from "@/components/shared/Skeletons";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Plus, User } from "lucide-react";

type Payslip = {
    id: string;
    employeeName?: string;
    empCode?: string;
    period?: string;
    netSalary?: number;
    currency?: string;
    status?: string;
    workflowStage?: string;
};

export default function PayslipsPage() {
    const router = useRouter();
    const { activeBranch } = useBranchContext();
    const companyId = activeBranch?.id || "";
    const [payslips, setPayslips] = useState<Payslip[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const email = typeof window !== "undefined" ? (localStorage.getItem("user_email") || "") : "";
        if (!companyId && !email) {
            setLoading(false);
            return;
        }
        setLoading(true);
        fetch(`/api/payroll?company_id=${encodeURIComponent(companyId)}&email=${encodeURIComponent(email)}`, { cache: "no-store" })
            .then((r) => (r.ok ? r.json() : null))
            .then((d) => {
                setPayslips(Array.isArray(d?.payslips) ? d.payslips : []);
            })
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [companyId]);

    return (
        <div className="flex flex-col h-screen">
            <PayrollHeader />

            <div className="flex-1 overflow-auto p-6">
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-semibold text-gray-200">Payslips</h2>
                    <button
                        onClick={() => router.push("/payroll")}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-1.5 rounded flex items-center gap-1 cursor-pointer"
                    >
                        <Plus size={16} /> Generate via Payroll Run
                    </button>
                </div>

                {loading ? (
                    <TableSkeleton rows={5} cols={4} />
                ) : (
                <div className="bg-[#1E293B] border border-gray-700 rounded-lg overflow-hidden">
                    <table className="w-full text-left text-sm text-gray-400">
                        <thead className="bg-gray-800 text-gray-200 uppercase font-medium">
                            <tr>
                                <th className="px-6 py-3">Employee</th>
                                <th className="px-6 py-3">Period</th>
                                <th className="px-6 py-3">Net Amount</th>
                                <th className="px-6 py-3">Status</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-700">
                            {payslips.map((slip) => (
                                <tr key={slip.id} onClick={() => router.push("/payroll")} className="hover:bg-gray-700/50 transition-colors cursor-pointer">
                                    <td className="px-6 py-4 flex items-center gap-2 text-white font-medium">
                                        <User size={16} /> {slip.employeeName || slip.empCode || "Employee"}
                                    </td>
                                    <td className="px-6 py-4">
                                        {slip.period || "Current Cycle"}
                                    </td>
                                    <td className="px-6 py-4 font-medium text-white">
                                        {slip.currency || "PKR"} {(Number(slip.netSalary) || 0).toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className="bg-green-500/20 text-green-400 px-2 py-1 rounded text-xs uppercase font-semibold">
                                            {slip.status || slip.workflowStage || "generated"}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                            {!loading && payslips.length === 0 && (
                                <tr>
                                    <td colSpan={4} className="px-6 py-8 text-center text-gray-500">
                                        No payslips found for this workspace yet. Generate a Payroll Run from the main Payroll console.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                )}
            </div>
        </div>
    );
}

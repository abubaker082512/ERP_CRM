"use client";

import PayrollHeader from '@/components/payroll/PayrollHeader';
import { useBranchContext } from '@/lib/branchContext';
import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';

type SalaryStructure = {
  id: string;
  name: string;
  base_salary: number;
  allowances: number;
  deductions: number;
  currency: string;
};

export default function SalaryStructuresPage() {
  const { activeBranch, getEntityStorageKey } = useBranchContext();
  const companyId = activeBranch?.id || 'default';
  const [structures, setStructures] = useState<SalaryStructure[]>([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [baseSalary, setBaseSalary] = useState('');
  const [allowances, setAllowances] = useState('');
  const [deductions, setDeductions] = useState('');
  const [currency, setCurrency] = useState('USD');

  useEffect(() => {
    const email = typeof window !== 'undefined' ? (localStorage.getItem('user_email') || '') : '';
    try {
      const cached = localStorage.getItem(getEntityStorageKey('salary_structures'));
      if (cached) setStructures(JSON.parse(cached));
    } catch {}
    if (!companyId) return;
    fetch(`/api/industry-ops?domain=salary_structures&company_id=${encodeURIComponent(companyId)}&email=${encodeURIComponent(email)}`, { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && Array.isArray(d.items) && d.items.length > 0) {
          setStructures(d.items);
          try { localStorage.setItem(getEntityStorageKey('salary_structures'), JSON.stringify(d.items)); } catch {}
        }
      })
      .catch(console.error);
  }, [companyId, getEntityStorageKey]);

  const createStructure = async () => {
    if (!newName.trim()) return;
    const created: SalaryStructure = {
      id: `STR-${Date.now()}`,
      name: newName.trim(),
      base_salary: parseFloat(baseSalary) || 0,
      allowances: parseFloat(allowances) || 0,
      deductions: parseFloat(deductions) || 0,
      currency,
    };
    const next = [...structures, created];
    setStructures(next);
    try { localStorage.setItem(getEntityStorageKey('salary_structures'), JSON.stringify(next)); } catch {}
    const email = typeof window !== 'undefined' ? (localStorage.getItem('user_email') || '') : '';
    await fetch('/api/industry-ops', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        domain: 'salary_structures',
        action: 'save_collection',
        company_id: companyId,
        owner_email: email,
        items: next,
      }),
    }).catch(() => {});
    setModalOpen(false);
    setNewName('');
    setBaseSalary('');
    setAllowances('');
    setDeductions('');
    setCurrency('USD');
  };

  return (
    <div className="flex flex-col h-screen">
      <PayrollHeader />
      <div className="flex-1 overflow-auto p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold text-gray-200">Salary Structures</h2>
          <button
            onClick={() => setModalOpen(true)}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-1.5 rounded flex items-center gap-1"
          >
            <Plus size={16} /> New Structure
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {structures.map((s) => (
            <div
              key={s.id}
              className="bg-[#1E293B] border border-gray-700 rounded p-4 hover:border-purple-500 transition-colors"
            >
              <h3 className="font-semibold text-gray-200 mb-1">{s.name}</h3>
              <p className="text-sm text-gray-400">{s.currency} {s.base_salary.toLocaleString(undefined, {minimumFractionDigits:2})}</p>
              <p className="text-xs text-gray-400 mt-2">Allowances: {s.allowances} | Deductions: {s.deductions}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
          <div className="bg-[#1E293B] rounded-lg p-6 w-full max-w-md border border-gray-700">
            <h3 className="text-lg font-semibold text-white mb-4">Create Salary Structure</h3>
            <div className="space-y-3">
              <input
                type="text"
                placeholder="Name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="w-full bg-[#0F172A] border border-gray-600 rounded px-3 py-2 text-white focus:border-purple-500"
              />
              <input
                type="number"
                placeholder="Base Salary"
                value={baseSalary}
                onChange={(e) => setBaseSalary(e.target.value)}
                className="w-full bg-[#0F172A] border border-gray-600 rounded px-3 py-2 text-white focus:border-purple-500"
              />
              <input
                type="number"
                placeholder="Allowances"
                value={allowances}
                onChange={(e) => setAllowances(e.target.value)}
                className="w-full bg-[#0F172A] border border-gray-600 rounded px-3 py-2 text-white focus:border-purple-500"
              />
              <input
                type="number"
                placeholder="Deductions"
                value={deductions}
                onChange={(e) => setDeductions(e.target.value)}
                className="w-full bg-[#0F172A] border border-gray-600 rounded px-3 py-2 text-white focus:border-purple-500"
              />
              <input
                type="text"
                placeholder="Currency (e.g., USD)"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full bg-[#0F172A] border border-gray-600 rounded px-3 py-2 text-white focus:border-purple-500"
              />
            </div>
            <div className="flex justify-end mt-4 space-x-2">
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-gray-300 hover:text-white"
              >Cancel</button>
              <button
                onClick={createStructure}
                className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded"
              >Create</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

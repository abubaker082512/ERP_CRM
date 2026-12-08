"use client";

import StandardModuleHeader from "@/components/shared/StandardModuleHeader";
import ViewSwitcher, { ViewType } from "@/components/shared/ViewSwitcher";
import { useBranchContext } from "@/lib/branchContext";
import { useEffect, useState } from "react";
import { CheckSquare, Plus, Trash2, X, Calendar } from "lucide-react";

const MENU_ITEMS = [
    { name: "My Tasks", href: "/todo" },
    { name: "History", href: "/todo/history" },
];

type Todo = {
    id: string;
    title: string;
    due_date: string;
    priority: string;
    status: string;
    tags: string[];
};

export default function TodoPage() {
    const { activeBranch, getEntityStorageKey } = useBranchContext();
    const companyId = activeBranch?.id || "default";
    const [todos, setTodos] = useState<Todo[]>([]);
    const [currentView, setCurrentView] = useState<ViewType>("list");
    const [searchQuery, setSearchQuery] = useState("");
    const [isAddOpen, setIsAddOpen] = useState(false);
    const [newTitle, setNewTitle] = useState("");
    const [newDue, setNewDue] = useState(() => new Date().toISOString().slice(0, 10));
    const [newPriority, setNewPriority] = useState("medium");
    const [newTags, setNewTags] = useState("");

    useEffect(() => {
        const storageKey = getEntityStorageKey("todo_items");
        try {
            const raw = localStorage.getItem(storageKey);
            if (raw) {
                const parsed = JSON.parse(raw);
                if (Array.isArray(parsed)) setTodos(parsed);
            }
        } catch {}
        const email = typeof window !== "undefined" ? (localStorage.getItem("user_email") || "") : "";
        if (companyId) {
            fetch(`/api/industry-ops?domain=todo_items&company_id=${encodeURIComponent(companyId)}&email=${encodeURIComponent(email)}`, { cache: "no-store" })
                .then((r) => (r.ok ? r.json() : null))
                .then((d) => {
                    if (d && Array.isArray(d.items) && d.items.length > 0) {
                        setTodos(d.items);
                        try { localStorage.setItem(storageKey, JSON.stringify(d.items)); } catch {}
                    }
                })
                .catch(() => {});
        }
    }, [companyId, getEntityStorageKey]);

    const persistTodos = (next: Todo[]) => {
        setTodos(next);
        try {
            localStorage.setItem(getEntityStorageKey("todo_items"), JSON.stringify(next));
        } catch {}
        const email = typeof window !== "undefined" ? (localStorage.getItem("user_email") || "") : "";
        fetch("/api/industry-ops", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                domain: "todo_items",
                action: "save_collection",
                company_id: companyId,
                owner_email: email,
                items: next,
            }),
        }).catch(() => {});
    };

    const handleAddTodo = (e: React.FormEvent) => {
        e.preventDefault();
        if (!newTitle.trim()) return;
        const created: Todo = {
            id: `TODO-${Date.now()}`,
            title: newTitle.trim(),
            due_date: newDue || new Date().toISOString().slice(0, 10),
            priority: newPriority,
            status: "pending",
            tags: newTags.split(",").map((t) => t.trim()).filter(Boolean),
        };
        persistTodos([created, ...todos]);
        setNewTitle("");
        setNewTags("");
        setIsAddOpen(false);
    };

    const toggleTodo = (id: string) => {
        persistTodos(
            todos.map((t) =>
                t.id === id ? { ...t, status: t.status === "done" ? "pending" : "done" } : t
            )
        );
    };

    const deleteTodo = (id: string) => {
        persistTodos(todos.filter((t) => t.id !== id));
    };

    const filteredTodos = todos.filter(
        (t) =>
            !searchQuery.trim() ||
            t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            t.tags.some((tg) => tg.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="flex flex-col h-screen bg-[#0F172A]">
            <StandardModuleHeader
                moduleName="To Do"
                moduleIcon={<CheckSquare size={20} />}
                menuItems={MENU_ITEMS}
                searchPlaceholder="Search tasks..."
                onSearch={setSearchQuery}
            />

            <div className="flex-1 overflow-auto p-6">
                <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-4">
                        <div>
                            <h2 className="text-2xl font-semibold text-gray-200">My Tasks</h2>
                            <p className="text-sm text-gray-400 mt-1">{todos.filter(t => t.status === 'pending').length} pending tasks</p>
                        </div>
                        <ViewSwitcher
                            currentView={currentView}
                            availableViews={["list", "kanban"]}
                            onViewChange={setCurrentView}
                        />
                    </div>
                    <button
                        onClick={() => setIsAddOpen(true)}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded flex items-center gap-2 cursor-pointer"
                    >
                        <Plus size={18} /> Add Task
                    </button>
                </div>

                {currentView === "list" && (
                    <div className="bg-[#1E293B] rounded-lg border border-gray-700 overflow-hidden">
                        <table className="w-full">
                            <thead className="bg-[#0F172A] border-b border-gray-700">
                                <tr>
                                    <th className="w-10 px-4 py-3"></th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Title</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Due Date</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Priority</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Tags</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-300">Status</th>
                                    <th className="w-12 px-4 py-3"></th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredTodos.length === 0 ? (
                                    <tr>
                                        <td colSpan={7} className="px-4 py-10 text-center text-gray-400 text-sm">
                                            No personal tasks yet. Click &ldquo;Add Task&rdquo; to create one.
                                        </td>
                                    </tr>
                                ) : filteredTodos.map(todo => (
                                    <tr key={todo.id} className={`border-b border-gray-700 hover:bg-[#1E293B] transition-colors ${todo.status === 'done' ? 'opacity-50' : ''}`}>
                                        <td className="px-4 py-3">
                                            <button
                                                type="button"
                                                onClick={() => toggleTodo(todo.id)}
                                                className={`w-5 h-5 rounded border flex items-center justify-center cursor-pointer ${todo.status === 'done' ? 'bg-blue-600 border-blue-600' : 'border-gray-500 hover:border-blue-500'}`}
                                            >
                                                {todo.status === 'done' && <CheckSquare size={14} className="text-white" />}
                                            </button>
                                        </td>
                                        <td className={`px-4 py-3 font-medium text-white ${todo.status === 'done' ? 'line-through text-gray-400' : ''}`}>{todo.title}</td>
                                        <td className="px-4 py-3 text-gray-400">{todo.due_date ? new Date(todo.due_date).toLocaleDateString() : "—"}</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-1 rounded text-xs font-medium ${todo.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                                                    todo.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                                                        'bg-blue-500/20 text-blue-400'
                                                }`}>
                                                {todo.priority}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex gap-1 flex-wrap">
                                                {todo.tags.map(tag => (
                                                    <span key={tag} className="px-2 py-0.5 bg-gray-700 rounded text-xs text-gray-300">
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`text-sm ${todo.status === 'done' ? 'text-green-400' : 'text-gray-400'}`}>
                                                {todo.status === 'done' ? 'Completed' : 'Pending'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <button
                                                type="button"
                                                onClick={() => deleteTodo(todo.id)}
                                                className="text-gray-500 hover:text-rose-400 p-1 cursor-pointer"
                                                title="Delete task"
                                            >
                                                <Trash2 size={15} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}

                {currentView === "kanban" && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {['pending', 'done'].map(status => (
                            <div key={status} className="bg-[#1E293B]/50 rounded-lg p-4 border border-gray-700">
                                <h3 className="font-semibold text-white mb-4 capitalize">{status === 'pending' ? 'To Do' : 'Done'}</h3>
                                <div className="space-y-3">
                                    {filteredTodos.filter(t => (status === 'pending' ? t.status !== 'done' : t.status === 'done')).map(todo => (
                                        <div
                                            key={todo.id}
                                            onClick={() => toggleTodo(todo.id)}
                                            className={`bg-[#1E293B] border border-gray-700 rounded-lg p-4 hover:border-blue-500 transition-all cursor-pointer ${todo.status === 'done' ? 'opacity-75' : ''}`}
                                        >
                                            <div className="flex justify-between mb-2">
                                                <span className={`font-medium ${todo.status === 'done' ? 'text-gray-400 line-through' : 'text-white'}`}>{todo.title}</span>
                                                <span className={`px-2 py-0.5 rounded text-xs h-fit ${todo.priority === 'high' ? 'bg-red-500/20 text-red-400' :
                                                        todo.priority === 'medium' ? 'bg-yellow-500/20 text-yellow-400' :
                                                            'bg-blue-500/20 text-blue-400'
                                                    }`}>{todo.priority}</span>
                                            </div>

                                            <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-700 text-xs text-gray-500">
                                                <div className="flex items-center gap-1">
                                                    <Calendar size={12} />
                                                    {new Date(todo.due_date).toLocaleDateString()}
                                                </div>
                                                <div className="flex gap-1">
                                                    {todo.tags.map(tag => (
                                                        <span key={tag} className="px-1.5 py-0.5 bg-gray-700 rounded text-[10px] text-gray-400">
                                                            {tag}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {isAddOpen && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4" onClick={() => setIsAddOpen(false)}>
                    <form
                        onSubmit={handleAddTodo}
                        onClick={(e) => e.stopPropagation()}
                        className="bg-[#1E293B] border border-gray-700 rounded-xl p-6 w-full max-w-md space-y-4 shadow-2xl"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-lg font-bold text-white">Add Personal Task</h3>
                            <button type="button" onClick={() => setIsAddOpen(false)} className="text-gray-400 hover:text-white cursor-pointer">
                                <X size={18} />
                            </button>
                        </div>
                        <div>
                            <label className="block text-xs text-gray-400 mb-1">Task Title *</label>
                            <input
                                required
                                value={newTitle}
                                onChange={(e) => setNewTitle(e.target.value)}
                                placeholder="e.g. Review Q4 vendor invoices"
                                className="w-full bg-[#0F172A] border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs text-gray-400 mb-1">Due Date</label>
                                <input
                                    type="date"
                                    value={newDue}
                                    onChange={(e) => setNewDue(e.target.value)}
                                    className="w-full bg-[#0F172A] border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-xs text-gray-400 mb-1">Priority</label>
                                <select
                                    value={newPriority}
                                    onChange={(e) => setNewPriority(e.target.value)}
                                    className="w-full bg-[#0F172A] border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                                >
                                    <option value="low">Low</option>
                                    <option value="medium">Medium</option>
                                    <option value="high">High</option>
                                </select>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs text-gray-400 mb-1">Tags (comma separated)</label>
                            <input
                                value={newTags}
                                onChange={(e) => setNewTags(e.target.value)}
                                placeholder="e.g. finance, urgent"
                                className="w-full bg-[#0F172A] border border-gray-700 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-blue-500"
                            />
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <button type="button" onClick={() => setIsAddOpen(false)} className="px-4 py-2 text-sm text-gray-300 hover:text-white cursor-pointer">
                                Cancel
                            </button>
                            <button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-semibold cursor-pointer">
                                Save Task
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}

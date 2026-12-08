"use client";

import StandardModuleHeader from "@/components/shared/StandardModuleHeader";
import { Target, TrendingUp, DollarSign, Users, Award } from "lucide-react";
import { ResponsiveContainer, BarChart, Bar, AreaChart, Area, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from "recharts";

const STAGE_CHART_DATA = [
    { stage: "New", count: 84, value: 420000 },
    { stage: "Qualified", count: 62, value: 580000 },
    { stage: "Proposition", count: 48, value: 760000 },
    { stage: "Won", count: 53, value: 640000 },
];

const FORECAST_DATA = [
    { month: "Jul", forecast: 310 },
    { month: "Aug", forecast: 380 },
    { month: "Sep", forecast: 425 },
    { month: "Oct", forecast: 490 },
    { month: "Nov", forecast: 540 },
    { month: "Dec", forecast: 620 },
];

const CONVERSION_DATA = [
    { month: "Jul", rate: 58 },
    { month: "Aug", rate: 61 },
    { month: "Sep", rate: 63 },
    { month: "Oct", rate: 66 },
    { month: "Nov", rate: 68 },
];

const MENU_ITEMS = [
    { name: "My Pipeline", href: "/crm" },
    { name: "My Activities", href: "/crm/activities" },
    { name: "Sales", href: "/crm/sales" },
    { name: "Reporting", href: "/crm/reporting" },
    { name: "Configuration", href: "/crm/configuration" },
];

export default function CRMReportingPage() {
    return (
        <div className="flex flex-col h-screen bg-[#0F172A]">
            <StandardModuleHeader
                moduleName="CRM"
                moduleIcon={<Target size={20} />}
                menuItems={MENU_ITEMS}
                searchPlaceholder="Search reports..."
            />

            <div className="flex-1 overflow-auto p-6">
                <div className="mb-6">
                    <h2 className="text-2xl font-semibold text-gray-200">CRM Reporting</h2>
                    <p className="text-sm text-gray-400 mt-1">
                        Analytics and insights for your sales pipeline
                    </p>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                    <div className="bg-[#1E293B] rounded-lg p-6 border border-gray-700">
                        <div className="flex items-center justify-between mb-4">
                            <div className="bg-blue-500/20 p-3 rounded-lg">
                                <Users size={24} className="text-blue-400" />
                            </div>
                            <TrendingUp size={20} className="text-green-400" />
                        </div>
                        <div className="text-3xl font-bold text-white mb-1">247</div>
                        <div className="text-sm text-gray-400">Total Leads</div>
                        <div className="text-xs text-green-400 mt-2">+12% from last month</div>
                    </div>

                    <div className="bg-[#1E293B] rounded-lg p-6 border border-gray-700">
                        <div className="flex items-center justify-between mb-4">
                            <div className="bg-green-500/20 p-3 rounded-lg">
                                <DollarSign size={24} className="text-green-400" />
                            </div>
                            <TrendingUp size={20} className="text-green-400" />
                        </div>
                        <div className="text-3xl font-bold text-white mb-1">$2.4M</div>
                        <div className="text-sm text-gray-400">Expected Revenue</div>
                        <div className="text-xs text-green-400 mt-2">+18% from last month</div>
                    </div>

                    <div className="bg-[#1E293B] rounded-lg p-6 border border-gray-700">
                        <div className="flex items-center justify-between mb-4">
                            <div className="bg-purple-500/20 p-3 rounded-lg">
                                <Award size={24} className="text-purple-400" />
                            </div>
                            <TrendingUp size={20} className="text-green-400" />
                        </div>
                        <div className="text-3xl font-bold text-white mb-1">68%</div>
                        <div className="text-sm text-gray-400">Win Rate</div>
                        <div className="text-xs text-green-400 mt-2">+5% from last month</div>
                    </div>

                    <div className="bg-[#1E293B] rounded-lg p-6 border border-gray-700">
                        <div className="flex items-center justify-between mb-4">
                            <div className="bg-yellow-500/20 p-3 rounded-lg">
                                <Target size={24} className="text-yellow-400" />
                            </div>
                            <TrendingUp size={20} className="text-green-400" />
                        </div>
                        <div className="text-3xl font-bold text-white mb-1">42</div>
                        <div className="text-sm text-gray-400">Opportunities</div>
                        <div className="text-xs text-green-400 mt-2">+8% from last month</div>
                    </div>
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="bg-[#1E293B] rounded-lg p-6 border border-gray-700">
                        <h3 className="text-lg font-semibold text-white mb-4">Pipeline by Stage</h3>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={STAGE_CHART_DATA}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                    <XAxis dataKey="stage" stroke="#94a3b8" fontSize={12} />
                                    <YAxis stroke="#94a3b8" fontSize={12} />
                                    <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155", borderRadius: 8 }} />
                                    <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="bg-[#1E293B] rounded-lg p-6 border border-gray-700">
                        <h3 className="text-lg font-semibold text-white mb-4">Revenue Forecast ($K)</h3>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={FORECAST_DATA}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                                    <YAxis stroke="#94a3b8" fontSize={12} />
                                    <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155", borderRadius: 8 }} />
                                    <Area type="monotone" dataKey="forecast" stroke="#10b981" fill="#10b981" fillOpacity={0.2} />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="bg-[#1E293B] rounded-lg p-6 border border-gray-700">
                        <h3 className="text-lg font-semibold text-white mb-4">Conversion Rate (%)</h3>
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={CONVERSION_DATA}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={12} />
                                    <YAxis stroke="#94a3b8" fontSize={12} domain={[40, 80]} />
                                    <Tooltip contentStyle={{ backgroundColor: "#0f172a", border: "1px solid #334155", borderRadius: 8 }} />
                                    <Line type="monotone" dataKey="rate" stroke="#f59e0b" strokeWidth={2.5} dot={{ r: 4 }} />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="bg-[#1E293B] rounded-lg p-6 border border-gray-700">
                        <h3 className="text-lg font-semibold text-white mb-4">Top Performers</h3>
                        <div className="space-y-3">
                            <div className="flex items-center justify-between p-3 bg-[#0F172A] rounded">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold">
                                        JS
                                    </div>
                                    <div>
                                        <div className="font-medium text-white">John Smith</div>
                                        <div className="text-sm text-gray-400">Sales Manager</div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="font-semibold text-green-400">$850K</div>
                                    <div className="text-xs text-gray-400">32 deals</div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-[#0F172A] rounded">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                                        SD
                                    </div>
                                    <div>
                                        <div className="font-medium text-white">Sarah Davis</div>
                                        <div className="text-sm text-gray-400">Account Executive</div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="font-semibold text-green-400">$720K</div>
                                    <div className="text-xs text-gray-400">28 deals</div>
                                </div>
                            </div>

                            <div className="flex items-center justify-between p-3 bg-[#0F172A] rounded">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center text-white font-bold">
                                        MJ
                                    </div>
                                    <div>
                                        <div className="font-medium text-white">Mike Johnson</div>
                                        <div className="text-sm text-gray-400">Sales Representative</div>
                                    </div>
                                </div>
                                <div className="text-right">
                                    <div className="font-semibold text-green-400">$680K</div>
                                    <div className="text-xs text-gray-400">25 deals</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

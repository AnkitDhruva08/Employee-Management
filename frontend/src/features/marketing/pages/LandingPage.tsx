import React, { useState } from "react";
import { Link } from "react-router-dom";
import BrandLogo from "@/shared/components/brand/BrandLogo";

const HomePage = () => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    const features = [
        {
            icon: "👥",
            title: "Employee Management",
            description: "Complete employee lifecycle management with detailed profiles, documents, and org structure.",
        },
        {
            icon: "🔐",
            title: "Role & Permission Control",
            description: "Secure RBAC system with custom roles for Admin, Manager, HR, and Employee levels.",
        },
        {
            icon: "📅",
            title: "Leave Management",
            description: "Automated leave tracking, approvals, balance calculation & policy-based allocation.",
        },
        {
            icon: "⏰",
            title: "Attendance Tracking",
            description: "Real-time attendance with geo-fencing, clock-in/out, and insightful reports.",
        },
        {
            icon: "📊",
            title: "Project Management",
            description: "Plan, assign, and track projects with progress visualization and team collaboration.",
        },
        {
            icon: "✅",
            title: "Task Management",
            description: "Smart task assignment, deadlines, priorities, and workload balancing.",
        },
    ];

    const stats = [
        { number: "500+", label: "Companies" },
        { number: "15,000+", label: "Employees" },
        { number: "99.9%", label: "Uptime" },
        { number: "24/7", label: "Support" },
    ];

    const benefits = [
        {
            num: "01",
            title: "Automated Workflows",
            desc: "Reduce manual work with intelligent automation for leaves, attendance & approvals.",
        },
        {
            num: "02",
            title: "Policy Compliance",
            desc: "Enforce company policies with flexible configuration and audit-ready records.",
        },
        {
            num: "03",
            title: "Real-time Analytics",
            desc: "Powerful dashboards to track performance, attendance trends, and workforce insights.",
        },
    ];

    return (
        <div className="min-h-screen bg-gray-50 text-gray-900">
            {/* Navbar */}
            <nav className="fixed w-full bg-white/85 backdrop-blur-md border-b border-gray-200 z-50">
                <div className="max-w-7xl mx-auto px-6 py-5 flex justify-between items-center">
                    <BrandLogo />

                    {/* Desktop Menu */}
                    <div className="hidden md:flex items-center gap-10">
                        {["Features", "Benefits"].map((item) => (
                            <a
                                key={item}
                                href={`#${item.toLowerCase()}`}
                                className="font-medium text-gray-600 hover:text-blue-600 transition"
                            >
                                {item}
                            </a>
                        ))}
                        <Link to="/login" className="font-medium text-gray-600 hover:text-blue-600 transition">
                            Login
                        </Link>
                        <Link
                            to="/register"
                            className="bg-blue-600 text-white px-6 py-2.5 rounded-2xl font-semibold hover:bg-blue-700 transition shadow-md shadow-blue-600/20"
                        >
                            Get Started Free
                        </Link>
                    </div>

                    {/* Mobile Burger */}
                    <button
                        className="md:hidden text-gray-700"
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    >
                        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                        </svg>
                    </button>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="md:hidden bg-white border-t py-6 px-6 space-y-4">
                        {["Features", "Benefits"].map((item) => (
                            <a key={item} href={`#${item.toLowerCase()}`} onClick={() => setMobileMenuOpen(false)} className="block py-2 text-lg font-medium text-gray-700">
                                {item}
                            </a>
                        ))}
                        <Link to="/login" className="block py-2 text-lg font-medium text-gray-700">Login</Link>
                        <a href="/register" className="block bg-blue-600 text-white text-center py-3 rounded-2xl font-semibold mt-4">
                            Get Started Free
                        </a>
                    </div>
                )}
            </nav>

            {/* HERO Section */}
            <header className="relative overflow-hidden pt-32 pb-20 bg-gray-900 text-white">
                <div className="absolute inset-0 brand-gradient" />
                <div className="absolute inset-0 grid-pattern" />
                <div className="relative max-w-7xl mx-auto px-6">
                    <div className="grid md:grid-cols-2 gap-12 items-center">
                        <div>
                            <div className="inline-flex items-center gap-2 bg-blue-900/50 text-blue-400 px-5 py-2 rounded-full text-sm font-medium mb-6">
                                Modern Employee Management
                            </div>

                            <h1 className="text-5xl md:text-6xl font-bold leading-tight tracking-tight mb-6">
                                Manage Your Team With <span className="text-blue-400">Clarity & Ease</span>
                            </h1>

                            <p className="text-xl text-gray-300 mb-10 leading-relaxed">
                                A complete HR platform to handle employees, attendance, leaves, tasks,
                                and projects — all in one beautiful dashboard.
                            </p>

                            <div className="flex flex-wrap gap-4">
                                <Link
                                    to="/register"
                                    className="bg-blue-500 hover:bg-blue-400 text-white font-semibold px-8 py-4 rounded-2xl text-lg transition shadow-lg shadow-blue-500/30"
                                >
                                    Start Free Trial
                                </Link>
                                <a
                                    href="#features"
                                    className="border border-gray-400 hover:border-white font-semibold px-8 py-4 rounded-2xl text-lg transition"
                                >
                                    Explore Features
                                </a>
                            </div>

                            <div className="flex flex-wrap gap-8 mt-10 text-sm text-gray-400">
                                {["No credit card needed", "14 days free trial", "Cancel anytime"].map((item) => (
                                    <div key={item} className="flex items-center gap-2">
                                        <span className="text-blue-400">✓</span> {item}
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Hero Visual */}
                        <div className="hidden md:block relative">
                            <div className="absolute -inset-6 bg-blue-600/20 blur-3xl rounded-full hero-blob" />
                            <div className="relative bg-gray-900/70 backdrop-blur-xl border border-gray-700 rounded-3xl p-8 shadow-2xl">
                                <div className="bg-gray-800 rounded-2xl p-6 mb-6">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 bg-blue-500 rounded-2xl flex items-center justify-center text-2xl font-bold text-white">AM</div>
                                        <div>
                                            <div className="font-semibold text-lg">Ankit Mishra</div>
                                            <div className="text-blue-400 text-sm">Senior Developer • Present</div>
                                        </div>
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 text-center">
                                    <div className="bg-gray-800 rounded-2xl p-5">
                                        <div className="text-3xl font-bold text-blue-400">18</div>
                                        <div className="text-gray-400 text-sm mt-1">Leaves Left</div>
                                    </div>
                                    <div className="bg-gray-800 rounded-2xl p-5">
                                        <div className="text-3xl font-bold text-blue-400">7</div>
                                        <div className="text-gray-400 text-sm mt-1">Active Tasks</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Trust Stats */}
                    <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-6">
                        {stats.map((stat, i) => (
                            <div key={i} className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-6 text-center">
                                <div className="text-4xl font-bold text-blue-400">{stat.number}</div>
                                <div className="text-gray-400 mt-2">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </header>

            {/* Features Section */}
            <section id="features" className="py-24 bg-white">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <p className="text-blue-600 font-semibold tracking-wider">POWERFUL FEATURES</p>
                        <h2 className="text-4xl md:text-5xl font-bold mt-3">Everything Your HR Team Needs</h2>
                    </div>

                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {features.map((feature, index) => (
                            <div
                                key={index}
                                className="group p-8 bg-white border border-gray-100 rounded-3xl hover:border-blue-200 hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
                            >
                                <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center text-4xl mb-6 group-hover:scale-110 transition">
                                    {feature.icon}
                                </div>
                                <h3 className="text-2xl font-semibold mb-3 text-gray-900">{feature.title}</h3>
                                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Benefits Section */}
            <section id="benefits" className="py-24 bg-gray-100">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="text-center mb-16">
                        <p className="text-blue-600 font-semibold tracking-wider">WHY COMPANIES LOVE US</p>
                        <h2 className="text-4xl md:text-5xl font-bold mt-3">Built for Real Business Needs</h2>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {benefits.map((benefit) => (
                            <div key={benefit.num} className="bg-white p-8 rounded-3xl border border-gray-100 hover:border-blue-300 transition">
                                <div className="text-blue-600 font-mono text-4xl mb-4 opacity-30">{benefit.num}</div>
                                <h3 className="text-2xl font-semibold mb-3">{benefit.title}</h3>
                                <p className="text-gray-600">{benefit.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="relative overflow-hidden py-24 bg-gray-900 text-white border-b border-gray-800">
                <div className="absolute inset-0 brand-gradient opacity-70" />
                <div className="relative max-w-4xl mx-auto text-center px-6">
                    <h2 className="text-4xl md:text-5xl font-bold mb-6">
                        Ready to Simplify Your HR Operations?
                    </h2>
                    <p className="text-xl text-blue-100 mb-10">
                        Join hundreds of growing companies using EmployeeHub.
                    </p>
                    <Link
                        to="/register"
                        className="inline-block bg-white text-blue-700 font-semibold text-xl px-12 py-5 rounded-2xl hover:bg-gray-100 transition"
                    >
                        Start Your Free Trial →
                    </Link>
                </div>
            </section>

            {/* Footer */}

            <footer className="bg-gray-900 text-gray-400 py-20">
                <div className="max-w-7xl mx-auto px-6">
                    <div className="grid md:grid-cols-4 gap-12 mb-16">
                        <div>
                            <BrandLogo variant="dark" size="sm" className="mb-6" />
                            <p className="text-gray-500 leading-relaxed mb-8">
                                The complete employee management solution for modern businesses.
                            </p>
                            <div className="flex gap-4">
                                {["fb", "tw", "li"].map((s) => (
                                    <a key={s} href="#" className="w-10 h-10 bg-gray-800 hover:bg-blue-600 hover:text-white rounded-xl flex items-center justify-center transition-all">
                                        {s === "fb" ? "f" : s === "tw" ? "t" : "in"}
                                    </a>
                                ))}
                            </div>
                        </div>

                        {[
                            { heading: "Product", links: ["Features", "Pricing", "Integrations", "Updates"] },
                            { heading: "Company", links: ["About Us", "Careers", "Blog", "Contact"] },
                            { heading: "Support", links: ["Help Center", "Documentation", "API Reference", "Community"] },
                        ].map(({ heading, links }: any) => (
                            <div key={heading}>
                                <h4 className="text-white font-semibold mb-5 tracking-widest text-sm uppercase">{heading}</h4>
                                <ul className="space-y-3">
                                    {links.map((l) => (
                                        <li key={l}>
                                            <a href="#" className="hover:text-blue-400 transition">{l}</a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>

                    <div className="border-t border-gray-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-sm">
                        <p>© {new Date().getFullYear()} EmployeeHub. All rights reserved.</p>
                        <div className="flex gap-6">
                            {["Privacy Policy", "Terms of Service", "Cookie Policy"].map((l) => (
                                <a key={l} href="#" className="hover:text-blue-400 transition">{l}</a>
                            ))}
                        </div>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default HomePage;
import { useState } from "react";

import AccountSection from "@/components/settings/AccountSection";
import BillingSection from "@/components/settings/BillingSection";
import UsageSection from "@/components/settings/UsageSection";

type SettingsSection = "account" | "usage" | "billing";

const sections: { id: SettingsSection; label: string }[] = [
    { id: "account", label: "Account" },
    { id: "usage", label: "Usage" },
    { id: "billing", label: "Billing" },
];

const Settings = () => {
    const [activeSection, setActiveSection] =
        useState<SettingsSection>("account");

    return (
        <main className="mx-auto flex min-h-[90vh] w-full max-w-6xl flex-col gap-8 px-4 py-12 md:flex-row md:gap-10">
            <aside className="w-full md:w-56 md:shrink-0">
                <h1 className="text-2xl font-semibold text-white">Settings</h1>
                <nav
                    aria-label="Settings sections"
                    className="mt-5 flex gap-2 overflow-x-auto md:flex-col"
                >
                    {sections.map((section) => (
                        <button
                            key={section.id}
                            type="button"
                            aria-current={
                                activeSection === section.id ? "page" : undefined
                            }
                            onClick={() => setActiveSection(section.id)}
                            className={`shrink-0 rounded-md px-4 py-2.5 text-left text-sm transition-colors md:w-full ${
                                activeSection === section.id
                                    ? "bg-emerald-500/10 text-emerald-300 ring-1 ring-emerald-900"
                                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                            }`}
                        >
                            {section.label}
                        </button>
                    ))}
                </nav>
            </aside>

            <div className="min-w-0 flex-1">
                {activeSection === "account" && <AccountSection />}
                {activeSection === "usage" && <UsageSection />}
                {activeSection === "billing" && <BillingSection />}
            </div>
        </main>
    );
};

export default Settings;

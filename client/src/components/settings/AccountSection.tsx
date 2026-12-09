import {
    AccountSettingsCards,
    ChangePasswordCard,
    DeleteAccountCard,
} from "@daveyplate/better-auth-ui";

const AccountSection = () => (
    <section className="space-y-6" aria-labelledby="account-heading">
        <div>
            <h2
                id="account-heading"
                className="text-2xl font-semibold text-white"
            >
                Account
            </h2>
            <p className="mt-1 text-sm text-gray-400">
                Manage your profile, password, and account.
            </p>
        </div>
        <AccountSettingsCards
            classNames={{
                card: {
                    base: "bg-black/10 ring ring-emerald-950",
                    footer: "bg-black/10 ring ring-emerald-950",
                },
            }}
        />
        <ChangePasswordCard
            classNames={{
                base: "bg-black/10 ring ring-emerald-950",
                footer: "bg-black/10 ring ring-emerald-950",
            }}
        />
        <DeleteAccountCard
            classNames={{
                base: "bg-black/10 ring ring-emerald-950",
            }}
        />
    </section>
);

export default AccountSection;

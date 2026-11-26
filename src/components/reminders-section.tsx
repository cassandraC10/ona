import { ReminderForm } from "@/components/reminder-form";

export function RemindersSection() {
  return (
    <section id="reminders" className="scroll-mt-20 pb-16 sm:pb-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid gap-8 rounded-[2rem] bg-card p-7 shadow-[0_0_0_1px_var(--border),0_1px_2px_oklch(0.2_0.04_160/0.05)] sm:p-10 md:grid-cols-[1fr_1.15fr] md:items-center">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-urgent">Never miss one</p>
            <h2 className="mt-2 font-display text-3xl font-medium leading-tight tracking-[-0.02em] sm:text-4xl">
              The closing-soon list, every Monday.
            </h2>
            <p className="mt-3 max-w-md text-muted-foreground">
              What&apos;s closing in the next 30 days, what just opened, and nothing else. Free while we&apos;re in
              beta.
            </p>
          </div>
          <ReminderForm source="home" />
        </div>
      </div>
    </section>
  );
}

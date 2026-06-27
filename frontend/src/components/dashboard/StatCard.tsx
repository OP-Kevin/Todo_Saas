import {
  TrendingUp,
  TrendingDown,
  type LucideIcon,
} from "lucide-react";

const colorVariants = {
  purple: { icon: "bg-purple-100 text-purple-600", growth: "text-emerald-600" },
  blue: { icon: "bg-blue-100 text-blue-600", growth: "text-emerald-600" },
  orange: { icon: "bg-orange-100 text-orange-600", growth: "text-emerald-600" },
  green: { icon: "bg-emerald-100 text-emerald-600", growth: "text-emerald-600" },
  red: { icon: "bg-red-100 text-red-600", growth: "text-red-600" },
} as const;

type StatCardColor = keyof typeof colorVariants;

type StatCardProps = {
  title: string;
  value: string;
  color?: StatCardColor;
  growth?: string;
  positive?: boolean;
  icon?: LucideIcon;
};

export default function StatCard({
  title,
  value,
  color = "purple",
  growth = "+12%",
  positive = true,
  icon: Icon,
}: StatCardProps) {
  const styles = colorVariants[color] ?? colorVariants.purple;

  return (
    <div className="dashboard-card hover:shadow-[0_0_30px_rgba(168,85,247,0.22)]">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted">{title}</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-card-foreground">
            {value}
          </h2>
        </div>

        {Icon ? (
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl ${styles.icon}`}
          >
            <Icon size={20} />
          </div>
        ) : (
          <div
            className={`flex h-11 w-11 items-center justify-center rounded-xl ${styles.icon}`}
          >
            {positive ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center gap-2">
        <span
          className={`text-sm font-semibold ${positive ? styles.growth : "text-red-600"}`}
        >
          {growth}
        </span>
        <span className="text-sm text-muted">vs last month</span>
      </div>
    </div>
  );
}

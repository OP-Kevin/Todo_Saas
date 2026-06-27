import {
  Shield,
  Building2,
  ClipboardList,
  CreditCard,
  BarChart3,
  Users,
} from "lucide-react";

export default function FeaturesPage() {
  const features = [
    {
      icon: Shield,
      title: "Role Based Access",
      desc: "Manage User, Admin and Super Admin permissions.",
    },
    {
      icon: Building2,
      title: "Department Management",
      desc: "Organize teams efficiently.",
    },
    {
      icon: ClipboardList,
      title: "Todo Management",
      desc: "Create, assign and track tasks.",
    },
    {
      icon: CreditCard,
      title: "Payment System",
      desc: "Subscription and payment management.",
    },
    {
      icon: BarChart3,
      title: "Analytics",
      desc: "Monitor platform growth and performance.",
    },
    {
      icon: Users,
      title: "Team Collaboration",
      desc: "Work together effectively.",
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-20">

      <h1 className="text-5xl font-bold text-center">
        Features
      </h1>

      <p className="text-center text-gray-500 mt-4">
        Everything you need to manage teams and tasks.
      </p>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 mt-16">

        {features.map((feature) => {
          const Icon = feature.icon;

          return (
            <div
              key={feature.title}
              className="
              rounded-3xl
              border
              p-8
              hover:shadow-xl
              transition
              "
            >
              <Icon
                size={34}
                className="text-purple-600"
              />

              <h3 className="mt-5 text-xl font-semibold">
                {feature.title}
              </h3>

              <p className="mt-3 text-gray-500">
                {feature.desc}
              </p>
            </div>
          );
        })}

      </div>

    </div>
  );
}
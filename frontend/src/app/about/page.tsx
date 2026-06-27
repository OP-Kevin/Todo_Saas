export default function AboutPage() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-20">

      <h1 className="text-5xl font-bold">
        About TO-DO
      </h1>

      <p className="mt-8 text-lg text-gray-600 leading-8">
        TO-DO LIST is a modern SaaS platform designed
        to simplify team management, task tracking,
        department organization and role-based access control.
      </p>

      <p className="mt-6 text-lg text-gray-600 leading-8">
        Our mission is to help organizations improve
        productivity through a powerful and intuitive
        dashboard experience.
      </p>

      <div className="grid md:grid-cols-3 gap-6 mt-16">

        <div className="border rounded-3xl p-6">
          <h3 className="text-3xl font-bold">
            10K+
          </h3>

          <p className="text-gray-500 mt-2">
            Active Users
          </p>
        </div>

        <div className="border rounded-3xl p-6">
          <h3 className="text-3xl font-bold">
            500K+
          </h3>

          <p className="text-gray-500 mt-2">
            Tasks Managed
          </p>
        </div>

        <div className="border rounded-3xl p-6">
          <h3 className="text-3xl font-bold">
            120+
          </h3>

          <p className="text-gray-500 mt-2">
            Companies
          </p>
        </div>

      </div>

    </div>
  );
}
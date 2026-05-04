import { motion } from "framer-motion";
import { GraduationCap, ShieldCheck, Users } from "lucide-react";

const teamMembers = [
  { name: "Mayar Ehab", id: "692300262", section: "B2", track: "AI" },
  { name: "Menna Saeed Mostafa", id: "692300280", section: "B2", track: "AI" },
  { name: "Abdelrahman Mohamed", id: "692300131", section: "B2", track: "AI" },
  { name: "Ziad Hassan", id: "692300092", section: "B2", track: "AI" },
  { name: "Mohamed Ehab", id: "692300124", section: "B2", track: "AI" },
  { name: "Yousef Osama", id: "692300117", section: "B2", track: "AI" }
];

function TeamSection() {
  return (
    <motion.section
      id="team"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className="glass-card overflow-hidden"
    >
      <div className="border-b border-white/10 p-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="flex items-center gap-2 text-sm font-medium text-teal-200">
              <Users size={16} />
              Project Team
            </p>
            <h2 className="mt-2 text-2xl font-semibold text-white">Team Members</h2>
          </div>

          <div className="flex w-full items-center gap-3 rounded-lg border border-teal-300/20 bg-teal-300/10 p-4 lg:max-w-md">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-teal-100">
              <ShieldCheck size={22} />
            </div>
            <div>
              <p className="text-xs uppercase text-white/45">Supervised by</p>
              <p className="mt-1 text-lg font-semibold text-white">Farah Hamdy</p>
            </div>
          </div>
        </div>
      </div>

      <div className="divide-y divide-white/10 lg:hidden">
        {teamMembers.map((member) => (
          <article key={member.id} className="px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-amber-100">
                <GraduationCap size={20} />
              </div>
              <div className="min-w-0">
                <h3 className="break-words font-semibold text-white">{member.name}</h3>
                <p className="mt-1 font-mono text-sm text-white/60">{member.id}</p>
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2 text-sm text-white/70">
              <span className="rounded-lg border border-white/10 bg-white/[0.045] px-3 py-1">{member.section}</span>
              <span className="rounded-lg border border-white/10 bg-white/[0.045] px-3 py-1">{member.track}</span>
            </div>
          </article>
        ))}
      </div>

      <div className="hidden overflow-x-auto lg:block">
        <table className="min-w-[760px] w-full border-collapse text-left text-sm">
          <thead className="bg-white/[0.045] text-xs uppercase text-white/45">
            <tr>
              <th className="px-5 py-4 font-semibold">Name</th>
              <th className="px-5 py-4 font-semibold">Student ID</th>
              <th className="px-5 py-4 font-semibold">Section</th>
              <th className="px-5 py-4 font-semibold">Track</th>
            </tr>
          </thead>
          <tbody>
            {teamMembers.map((member) => (
              <tr
                key={member.id}
                className="border-t border-white/10 text-white/78"
              >
                <td className="px-5 py-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-amber-100">
                      <GraduationCap size={20} />
                    </div>
                    <span className="font-medium text-white">{member.name}</span>
                  </div>
                </td>
                <td className="px-5 py-4 font-mono text-white/70">{member.id}</td>
                <td className="px-5 py-4">{member.section}</td>
                <td className="px-5 py-4">{member.track}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.section>
  );
}

export default TeamSection;

import React, { useState, useMemo } from 'react';
import {
  Clock,
  Users,
  CheckCircle2,
  QrCode,
  Sparkles,
  Calendar,
  Building2,
  ArrowRight,
  UserCheck,
  Bell,
} from 'lucide-react';

const DEPARTMENTS = [
  { id: 'aadhaar', name: 'Aadhaar & Citizen ID Desk', avgMinsPerToken: 7, activeCounters: 3 },
  { id: 'health', name: 'OPD & Health Registration', avgMinsPerToken: 9, activeCounters: 4 },
  { id: 'revenue', name: 'Land & Revenue Services', avgMinsPerToken: 11, activeCounters: 2 },
  { id: 'pension', name: 'Social Welfare & Pension', avgMinsPerToken: 6, activeCounters: 2 },
];

const INITIAL_QUEUE = [
  { token: 'T-101', name: 'Harpreet Kaur', dept: 'aadhaar', slot: '10:00 AM', status: 'Serving', counter: 'Counter 1' },
  { token: 'T-102', name: 'Amanpreet Singh', dept: 'aadhaar', slot: '10:15 AM', status: 'Waiting', counter: '-' },
  { token: 'T-103', name: 'Rajesh Sharma', dept: 'health', slot: '10:30 AM', status: 'Serving', counter: 'Counter 2' },
  { token: 'T-104', name: 'Simranjeet Gill', dept: 'revenue', slot: '11:00 AM', status: 'Waiting', counter: '-' },
];

export default function App() {
  const [selectedDeptId, setSelectedDeptId] = useState('aadhaar');
  const [citizenName, setCitizenName] = useState('');
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [preferredSlot, setPreferredSlot] = useState('11:15 AM');
  const [queue, setQueue] = useState(INITIAL_QUEUE);
  const [latestToken, setLatestToken] = useState(null);
  const [peakLoadFactor, setPeakLoadFactor] = useState(1.15);

  const currentDept = useMemo(
    () => DEPARTMENTS.find((d) => d.id === selectedDeptId) || DEPARTMENTS[0],
    [selectedDeptId]
  );

  const deptQueue = useMemo(
    () => queue.filter((item) => item.dept === selectedDeptId),
    [queue, selectedDeptId]
  );

  const waitingCount = useMemo(
    () => deptQueue.filter((item) => item.status === 'Waiting').length,
    [deptQueue]
  );

  // AI-style dynamic wait-time estimation based on waiting tokens, active counters & load factor
  const predictedWaitMins = useMemo(() => {
    const rawMins =
      ((waitingCount + 1) * currentDept.avgMinsPerToken * peakLoadFactor) /
      Math.max(1, currentDept.activeCounters);
    return Math.max(3, Math.round(rawMins));
  }, [waitingCount, currentDept, peakLoadFactor]);

  const handleBookToken = (e) => {
    e.preventDefault();
    if (!citizenName.trim()) return;

    const nextNum = 100 + queue.length + 1;
    const tokenCode = `T-${nextNum}`;
    const newEntry = {
      token: tokenCode,
      name: citizenName.trim(),
      contact: phoneOrEmail.trim() || 'Not provided',
      dept: selectedDeptId,
      slot: preferredSlot,
      status: 'Waiting',
      counter: '-',
      estWait: predictedWaitMins,
      qrPayload: `GOVQUEUE|${tokenCode}|${selectedDeptId.toUpperCase()}|${preferredSlot}`,
    };

    setQueue((prev) => [...prev, newEntry]);
    setLatestToken(newEntry);
    setCitizenName('');
    setPhoneOrEmail('');
  };

  const handleCallNext = (tokenCode) => {
    setQueue((prev) =>
      prev.map((item, idx) =>
        item.token === tokenCode
          ? {
              ...item,
              status: 'Serving',
              counter: `Counter ${(idx % currentDept.activeCounters) + 1}`,
            }
          : item
      )
    );
  };

  const handleCompleteToken = (tokenCode) => {
    setQueue((prev) => prev.filter((item) => item.token !== tokenCode));
    if (latestToken?.token === tokenCode) {
      setLatestToken(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {/* Top Navbar */}
      <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-white">
                AI Smart Queue Management System
              </h1>
              <p className="text-xs text-slate-400">
                Government Offices & Healthcare • Virtual Tokens, AI Wait Prediction & Counter Optimization
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 font-medium text-emerald-300">
              Project ID: BCA_20
            </span>
            <span className="rounded-full border border-slate-700 bg-slate-800 px-3 py-1 text-slate-300">
              SDG 3: Good Health & Well-being
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-8 px-6 py-8">
        {/* KPI / AI Prediction Strip */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium uppercase">AI Predicted Wait</span>
              <Sparkles className="h-4 w-4 text-amber-400" />
            </div>
            <p className="mt-2 text-3xl font-bold text-white">{predictedWaitMins} mins</p>
            <p className="mt-1 text-xs text-slate-400">
              Factor: {peakLoadFactor}x ({currentDept.activeCounters} active counters)
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium uppercase">Waiting in Queue</span>
              <Users className="h-4 w-4 text-sky-400" />
            </div>
            <p className="mt-2 text-3xl font-bold text-white">{waitingCount}</p>
            <p className="mt-1 text-xs text-slate-400">Department: {currentDept.name}</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium uppercase">Avg Service Time</span>
              <Clock className="h-4 w-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-3xl font-bold text-white">{currentDept.avgMinsPerToken} mins</p>
            <p className="mt-1 text-xs text-slate-400">Historical counter baseline</p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-medium uppercase">Peak Traffic Load</span>
              <Bell className="h-4 w-4 text-purple-400" />
            </div>
            <div className="mt-3 flex items-center gap-2">
              {[0.9, 1.15, 1.4].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setPeakLoadFactor(val)}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    peakLoadFactor === val
                      ? 'bg-emerald-500 text-slate-950'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {val === 0.9 ? 'Low' : val === 1.15 ? 'Normal' : 'Peak'}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Department Selector */}
        <section>
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-slate-400">
            Select Service Department
          </h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {DEPARTMENTS.map((dept) => {
              const active = dept.id === selectedDeptId;
              return (
                <button
                  key={dept.id}
                  type="button"
                  onClick={() => setSelectedDeptId(dept.id)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    active
                      ? 'border-emerald-500 bg-emerald-500/10'
                      : 'border-slate-800 bg-slate-900 hover:border-slate-700'
                  }`}
                >
                  <p className="font-semibold text-white">{dept.name}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {dept.activeCounters} Counters • ~{dept.avgMinsPerToken}m / token
                  </p>
                </button>
              );
            })}
          </div>
        </section>

        {/* Booking + Generated QR Token */}
        <section className="grid gap-6 lg:grid-cols-2">
          <form
            onSubmit={handleBookToken}
            className="space-y-4 rounded-2xl border border-slate-800 bg-slate-900 p-6"
          >
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-emerald-400" />
              <h2 className="text-lg font-semibold text-white">
                Book Virtual Token & Appointment
              </h2>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-300">
                Citizen / Patient Full Name *
              </label>
              <input
                type="text"
                required
                value={citizenName}
                onChange={(e) => setCitizenName(e.target.value)}
                placeholder="e.g., Gurpreet Singh"
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Mobile / Email (Notification Alerts)
                </label>
                <input
                  type="text"
                  value={phoneOrEmail}
                  onChange={(e) => setPhoneOrEmail(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white placeholder-slate-500 focus:border-emerald-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-slate-300">
                  Preferred Slot
                </label>
                <select
                  value={preferredSlot}
                  onChange={(e) => setPreferredSlot(e.target.value)}
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none"
                >
                  <option>10:45 AM</option>
                  <option>11:15 AM</option>
                  <option>11:45 AM</option>
                  <option>12:30 PM</option>
                  <option>02:15 PM</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
            >
              Generate Smart Token
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Latest Token Pass */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-800 bg-slate-900 p-6">
            <div>
              <div className="flex items-center gap-2">
                <QrCode className="h-5 w-5 text-emerald-400" />
                <h2 className="text-lg font-semibold text-white">Digital Queue Pass</h2>
              </div>

              {latestToken ? (
                <div className="mt-4 rounded-xl border border-emerald-500/30 bg-slate-950 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs uppercase text-emerald-400">Token Issued</span>
                      <p className="text-3xl font-extrabold text-white">{latestToken.token}</p>
                    </div>
                    <div className="rounded-xl bg-white p-2.5 text-slate-950">
                      <QrCode className="h-12 w-12" />
                    </div>
                  </div>
                  <div className="mt-3 space-y-1 text-xs text-slate-300">
                    <p>
                      <strong className="text-white">Visitor:</strong> {latestToken.name}
                    </p>
                    <p>
                      <strong className="text-white">Slot:</strong> {latestToken.slot} •{' '}
                      <strong className="text-white">Est. Wait:</strong> ~{latestToken.estWait} mins
                    </p>
                    <p className="truncate font-mono text-[11px] text-slate-400">
                      QR Payload: {latestToken.qrPayload}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-4 text-sm text-slate-400">
                  Left side se token generate karein—yahan instant digital pass aur QR code payload
                  show hoga.
                </p>
              )}
            </div>

            <p className="mt-4 text-xs text-slate-500">
              Tip: Real-world production mein is frontend ko Python/FastAPI ML prediction API aur
              Firebase/MongoDB se connect kiya ja sakta hai.
            </p>
          </div>
        </section>

        {/* Live Queue & Counter Control */}
        <section className="rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-emerald-400" />
              <h2 className="text-lg font-semibold text-white">
                Live Queue & Counter Console ({currentDept.name})
              </h2>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  <th className="py-3 pr-4">Token</th>
                  <th className="py-3 pr-4">Citizen / Patient</th>
                  <th className="py-3 pr-4">Slot</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Counter</th>
                  <th className="py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {deptQueue.map((row) => (
                  <tr key={row.token}>
                    <td className="py-3.5 pr-4 font-mono font-semibold text-emerald-400">
                      {row.token}
                    </td>
                    <td className="py-3.5 pr-4 font-medium text-white">{row.name}</td>
                    <td className="py-3.5 pr-4 text-slate-300">{row.slot}</td>
                    <td className="py-3.5 pr-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                          row.status === 'Serving'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-amber-500/15 text-amber-300'
                        }`}
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3.5 pr-4 text-slate-300">{row.counter}</td>
                    <td className="space-x-2 py-3.5 text-right">
                      {row.status === 'Waiting' && (
                        <button
                          type="button"
                          onClick={() => handleCallNext(row.token)}
                          className="rounded-lg bg-sky-500/20 px-3 py-1.5 text-xs font-medium text-sky-300 hover:bg-sky-500/30"
                        >
                          Call to Counter
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCompleteToken(row.token)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/20 px-3 py-1.5 text-xs font-medium text-emerald-300 hover:bg-emerald-500/30"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Done
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </main>
    </div>
  );
}
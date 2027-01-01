import { useMemo, useState } from 'react';
import { Check, Copy, Mail, MapPin, Phone, Search, ShieldAlert } from 'lucide-react';
import { DIRECTORY_CONTACTS } from '../data/seedData';

export function DirectoryView() {
  const [query, setQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return DIRECTORY_CONTACTS;
    return DIRECTORY_CONTACTS.filter(
      (c) =>
        c.office.toLowerCase().includes(q) ||
        c.person.toLowerCase().includes(q) ||
        c.role.toLowerCase().includes(q) ||
        c.block.toLowerCase().includes(q)
    );
  }, [query]);

  const copyValue = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = value;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((current) => (current === key ? null : current));
    }, 1800);
  };

  return (
    <div className="space-y-6">
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Campus Directory & Emergency Contacts
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            One-click copy for campus offices, hostel wardens, IT helpdesk, and 24/7 desks
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search office, person, or block..."
            className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          />
        </div>
      </section>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] py-16 text-center text-sm text-slate-500 dark:text-slate-400">
          No directory contacts match &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((contact) => {
            const phoneKey = `${contact.id}-phone`;
            const emailKey = `${contact.id}-email`;

            return (
              <article
                key={contact.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white leading-snug">
                      {contact.office}
                    </h3>
                    {contact.emergency && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400 shrink-0">
                        <ShieldAlert className="w-3.5 h-3.5" />
                        24/7
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-700 dark:text-slate-200">{contact.person}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{contact.role}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 pt-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>{contact.block}</span>
                  </p>
                  <p className="text-xs text-slate-400">{contact.hours}</p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <button
                    type="button"
                    onClick={() => copyValue(phoneKey, contact.phone)}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2 font-mono tabular-nums text-slate-700 dark:text-slate-200">
                      <Phone className="w-3.5 h-3.5 text-slate-400" />
                      {contact.phone}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                      {copiedKey === phoneKey ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          Copy
                        </>
                      )}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => copyValue(emailKey, contact.email)}
                    className="w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-slate-50 dark:bg-slate-800/70 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs transition-colors cursor-pointer"
                  >
                    <span className="inline-flex items-center gap-2 text-slate-700 dark:text-slate-200 truncate">
                      <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{contact.email}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400 shrink-0">
                      {copiedKey === emailKey ? (
                        <>
                          <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                          Copied
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          Copy
                        </>
                      )}
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}

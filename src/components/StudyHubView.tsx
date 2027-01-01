import { useMemo, useState } from 'react';
import { Bookmark, BookmarkCheck, FileText, Search, Upload, X } from 'lucide-react';
import type { CampusState, StudyResource } from '../types';

interface StudyHubViewProps {
  state: CampusState;
  onToggleBookmark: (id: string) => void;
  onAddResource: (resource: Omit<StudyResource, 'id' | 'updatedAt'>) => void;
}

export function StudyHubView({ state, onToggleBookmark, onAddResource }: StudyHubViewProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'All' | 'Saved' | StudyResource['category']>('All');
  const [semesterFilter, setSemesterFilter] = useState<string>('All');
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [uploadOpen, setUploadOpen] = useState(false);
  const [previewResource, setPreviewResource] = useState<StudyResource | null>(null);

  const [formTitle, setFormTitle] = useState('');
  const [formSubject, setFormSubject] = useState(state.subjects[0]?.name || 'Operating Systems');
  const [formSemester, setFormSemester] = useState(5);
  const [formCategory, setFormCategory] = useState<StudyResource['category']>('Lecture Notes');
  const [formTags, setFormTags] = useState('');
  const [formSummary, setFormSummary] = useState('');
  const [mockFileName, setMockFileName] = useState('');

  const subjects = useMemo(() => {
    const set = new Set<string>(state.subjects.map((s) => s.name));
    state.resources.forEach((r) => set.add(r.subject));
    return Array.from(set);
  }, [state.subjects, state.resources]);

  const semesters = useMemo(() => {
    const set = new Set<number>(state.resources.map((r) => r.semester));
    return Array.from(set).sort((a, b) => b - a);
  }, [state.resources]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.resources.filter((res) => {
      if (categoryFilter === 'Saved' && !state.bookmarkedResourceIds.includes(res.id)) return false;
      if (
        categoryFilter !== 'All' &&
        categoryFilter !== 'Saved' &&
        res.category !== categoryFilter
      ) {
        return false;
      }
      if (semesterFilter !== 'All' && String(res.semester) !== semesterFilter) return false;
      if (subjectFilter !== 'All' && res.subject !== subjectFilter) return false;
      if (!q) return true;
      return (
        res.title.toLowerCase().includes(q) ||
        res.subject.toLowerCase().includes(q) ||
        res.tags.some((t) => t.toLowerCase().includes(q)) ||
        res.summary.toLowerCase().includes(q)
      );
    });
  }, [state.resources, state.bookmarkedResourceIds, search, categoryFilter, semesterFilter, subjectFilter]);

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim()) return;
    onAddResource({
      title: formTitle.trim(),
      subject: formSubject,
      semester: formSemester,
      category: formCategory,
      author: state.studentName,
      pages: Math.max(4, Math.floor(Math.random() * 18) + 6),
      tags: formTags
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean),
      summary:
        formSummary.trim() ||
        `Uploaded study material (${mockFileName || 'document.pdf'}) tagged for ${formSubject}.`,
    });
    setFormTitle('');
    setFormTags('');
    setFormSummary('');
    setMockFileName('');
    setUploadOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes, PYQs, tags..."
              className="w-full h-9 pl-9 pr-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
            />
          </div>

          <select
            value={semesterFilter}
            onChange={(e) => setSemesterFilter(e.target.value)}
            aria-label="Filter by semester"
            className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          >
            <option value="All">All semesters</option>
            {semesters.map((sem) => (
              <option key={sem} value={String(sem)}>
                Semester {sem}
              </option>
            ))}
          </select>

          <select
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value)}
            aria-label="Filter by subject"
            className="h-9 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
          >
            <option value="All">All subjects</option>
            {subjects.map((sub) => (
              <option key={sub} value={sub}>
                {sub}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => setUploadOpen(true)}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Upload className="w-4 h-4" />
          Upload Notes
        </button>
      </section>

      {/* Category tabs */}
      <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 w-fit overflow-x-auto max-w-full">
        {(['All', 'Lecture Notes', 'Lab Manual', 'PYQ', 'Saved'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setCategoryFilter(tab)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              categoryFilter === tab
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {tab === 'Saved' ? `Saved (${state.bookmarkedResourceIds.length})` : tab}
          </button>
        ))}
      </div>

      {/* Resource grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] py-16 text-center text-sm text-slate-500 dark:text-slate-400">
          No study materials match your filters. Try clearing your search or upload new notes.
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((res) => {
            const bookmarked = state.bookmarkedResourceIds.includes(res.id);
            return (
              <article
                key={res.id}
                className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] p-5 flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-indigo-600 dark:text-indigo-400">
                        {res.category}
                      </span>
                      {' · '}
                      Sem {res.semester}
                      {' · '}
                      {res.pages} pages
                    </p>
                    <button
                      type="button"
                      onClick={() => onToggleBookmark(res.id)}
                      aria-label={bookmarked ? 'Remove bookmark' : 'Bookmark resource'}
                      className={`p-1 rounded-md transition-colors cursor-pointer shrink-0 ${
                        bookmarked
                          ? 'text-indigo-600 dark:text-indigo-400'
                          : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                      }`}
                    >
                      {bookmarked ? (
                        <BookmarkCheck className="w-4 h-4" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                  </div>

                  <h3 className="font-display font-semibold text-base text-slate-900 dark:text-white leading-snug">
                    {res.title}
                  </h3>
                  <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                    {res.subject} · {res.author}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
                    {res.summary}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
                  <span className="text-[11px] text-slate-400 truncate">
                    {res.tags.length > 0 ? res.tags.join(' · ') : res.updatedAt}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPreviewResource(res)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    Preview
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Preview Modal */}
      {previewResource && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          onClick={() => setPreviewResource(null)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-3 border-b border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                  {previewResource.category} · Semester {previewResource.semester}
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {previewResource.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewResource(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {previewResource.summary}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Subject: {previewResource.subject} · Uploaded by {previewResource.author} ·{' '}
              {previewResource.pages} pages · Updated {previewResource.updatedAt}
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => onToggleBookmark(previewResource.id)}
                className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
              >
                {state.bookmarkedResourceIds.includes(previewResource.id)
                  ? 'Remove Bookmark'
                  : 'Save to Bookmarks'}
              </button>
              <button
                type="button"
                onClick={() => setPreviewResource(null)}
                className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-sm font-medium text-white cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {uploadOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs"
          onClick={() => setUploadOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Upload Study Material
              </h3>
              <button
                type="button"
                onClick={() => setUploadOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUploadSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. Memory Paging Cheat Sheet"
                  className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Subject
                  </label>
                  <select
                    value={formSubject}
                    onChange={(e) => setFormSubject(e.target.value)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  >
                    {subjects.map((sub) => (
                      <option key={sub} value={sub}>
                        {sub}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Semester
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={8}
                    value={formSemester}
                    onChange={(e) => setFormSemester(Number(e.target.value) || 5)}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Category
                  </label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as StudyResource['category'])}
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  >
                    <option value="Lecture Notes">Lecture Notes</option>
                    <option value="Lab Manual">Lab Manual</option>
                    <option value="PYQ">PYQ</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Tags (comma separated)
                  </label>
                  <input
                    type="text"
                    value={formTags}
                    onChange={(e) => setFormTags(e.target.value)}
                    placeholder="paging, midsem, notes"
                    className="w-full h-10 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Attach File (simulated locally)
                </label>
                <input
                  type="file"
                  onChange={(e) => setMockFileName(e.target.files?.[0]?.name || '')}
                  className="w-full text-xs text-slate-500 dark:text-slate-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-medium file:bg-indigo-50 file:text-indigo-700 dark:file:bg-indigo-950/50 dark:file:text-indigo-300 hover:file:bg-indigo-100"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Short Summary
                </label>
                <textarea
                  rows={2}
                  value={formSummary}
                  onChange={(e) => setFormSummary(e.target.value)}
                  placeholder="What topics are covered in this note?"
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUploadOpen(false)}
                  className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-sm font-medium text-white cursor-pointer"
                >
                  Add to Library
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/components/AuthProvider';

export default function AdminPage() {
  const router = useRouter();
  const { user, isLoading } = useAuth();
  const [activeTab, setActiveTab] = useState<'submissions' | 'articles' | 'users'>('submissions');
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      if (!user || !['Admin', 'Moderator', 'Editor'].includes(user.role)) {
        router.push('/login');
      } else {
        loadSubmissions();
      }
    }
  }, [user, isLoading, router]);

  const loadSubmissions = async () => {
    setLoadingData(true);
    const token = localStorage.getItem('theway_token');
    try {
      const res = await fetch('/api/articles?action=admin_submissions', {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      if (res.ok) {
        const data = await res.json();
        setSubmissions(data.submissions || []);
      }
    } catch {
      setSubmissions([]);
    } finally {
      setLoadingData(false);
    }
  };

  const handleAction = async (id: string, newStatus: 'approved' | 'rejected') => {
    const token = localStorage.getItem('theway_token');
    try {
      const res = await fetch('/api/articles?action=review_submission', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ submission_id: id, status: newStatus })
      });
      if (res.ok) {
        setSubmissions((prev) =>
          prev.map((s) => (s.id === id ? { ...s, status: newStatus } : s))
        );
      }
    } catch {
      alert('স্ট্যাটাস আপডেট করতে সমস্যা হয়েছে।');
    }
  };

  if (isLoading || !user) {
    return (
      <div className="max-w-[800px] mx-auto my-16 text-center text-text-muted">
        অ্যাডমিন প্যানেল যাচাই করা হচ্ছে...
      </div>
    );
  }

  return (
    <div className="max-w-[1140px] mx-auto my-9 px-5">
      <div className="flex justify-between items-center mb-7 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold mb-1.5 text-text-primary">
            ⚙️ সম্পাদকীয় ও অ্যাডমিন কন্ট্রোল রুম (Editorial HQ)
          </h1>
          <p className="text-text-secondary text-sm m-0">
            স্বাগতম, <strong>{user.name}</strong> ({user.role}) — লেখা যাচাই, প্রকাশনা ও নেটওয়ার্ক নিয়ন্ত্রণ।
          </p>
        </div>
        <div className="flex gap-2.5 flex-wrap">
          <Link
            href="/admin/editor"
            className="bg-crimson-primary hover:bg-crimson-light text-white px-4 py-2.5 rounded-lg no-underline font-bold text-xs md:text-sm transition-colors shadow-sm"
          >
            ✏️ আর্টিকেল এডিটর
          </Link>
          <Link
            href="/submit"
            className="bg-bg-card hover:bg-bg-card-hover text-text-primary border border-border px-4 py-2.5 rounded-lg no-underline font-semibold text-xs md:text-sm transition-colors shadow-sm"
          >
            ✍️ পাবলিক সাবমিশন
          </Link>
        </div>
      </div>

      {/* Admin Stats Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4.5 mb-8">
        <div className="p-5 border-l-4 border-crimson-primary bg-bg-card rounded-xl shadow-sm border border-border">
          <span className="text-xs font-bold text-text-muted uppercase tracking-wider">বিবেচনাধীন আবেদন</span>
          <div className="text-2xl font-extrabold text-crimson-primary mt-1.5">
            {submissions.filter((s) => s.status === 'pending').length}
          </div>
        </div>
        <div className="p-5 border-l-4 border-green-600 bg-bg-card rounded-xl shadow-sm border border-border">
          <span className="text-xs font-bold text-text-muted uppercase tracking-wider">ডাটাবেজ ইঞ্জিন</span>
          <div className="text-lg font-extrabold text-green-600 mt-2.5">
            Neon Cloud Postgres
          </div>
        </div>
        <div className="p-5 border-l-4 border-sky-600 bg-bg-card rounded-xl shadow-sm border border-border">
          <span className="text-xs font-bold text-text-muted uppercase tracking-wider">সক্রিয় ভাষা</span>
          <div className="text-2xl font-extrabold text-sky-600 mt-1.5">
            ১১টি ভাষা
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2.5 mb-5.5">
        <button
          type="button"
          onClick={() => setActiveTab('submissions')}
          className="px-4.5 py-2.5 rounded-lg font-bold cursor-pointer transition-colors bg-crimson-primary text-white shadow-sm"
        >
          📋 জমাকৃত আবেদনসমূহ
        </button>
      </div>

      {/* Submissions Table */}
      <div className="p-6 overflow-x-auto bg-bg-card rounded-xl border border-border shadow-sm">
        <h3 className="m-0 mb-4 text-lg font-bold text-text-primary">জমাকৃত আর্টিকেলের তালিকা</h3>
        {loadingData ? (
          <p className="text-text-muted">লোড হচ্ছে...</p>
        ) : submissions.length === 0 ? (
          <div className="text-center py-8 text-text-muted">
            কোনো বিবেচনাধীন আবেদন নেই।
          </div>
        ) : (
          <table className="w-full border-collapse text-xs md:text-sm">
            <thead>
              <tr className="bg-bg-body border-b border-border">
                <th className="p-3 text-left font-semibold">শিরোনাম</th>
                <th className="p-3 text-left font-semibold">লেখক</th>
                <th className="p-3 text-left font-semibold">বিভাগ</th>
                <th className="p-3 text-left font-semibold">অবস্থা</th>
                <th className="p-3 text-left font-semibold">পদক্ষেপ</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((s) => (
                <tr key={s.id} className="border-b border-border">
                  <td className="p-3"><strong>{s.title}</strong></td>
                  <td className="p-3 text-text-secondary">{s.author_name}</td>
                  <td className="p-3 text-text-secondary">{s.section}</td>
                  <td className="p-3">
                    <span className={`px-2.5 py-1 rounded text-white text-xs font-bold ${
                      s.status === 'approved'
                        ? 'bg-green-600'
                        : s.status === 'rejected'
                        ? 'bg-red-600'
                        : 'bg-amber-600'
                    }`}>
                      {s.status}
                    </span>
                  </td>
                  <td className="p-3 flex gap-2">
                    {s.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleAction(s.id, 'approved')}
                          className="bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-md cursor-pointer text-xs font-bold transition-colors"
                        >
                          ✓ অনুমোদন
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAction(s.id, 'rejected')}
                          className="bg-red-600 hover:bg-red-700 text-white px-3 py-1.5 rounded-md cursor-pointer text-xs font-bold transition-colors"
                        >
                          ✕ বাতিল
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

type ChatRole = 'user' | 'assistant';

interface ChatMessage {
  role: ChatRole;
  content: string;
}

interface ChatResponse {
  choices?: Array<{ message?: { content?: string } }>;
  error?: string;
}

const SYSTEM_PROMPT = `তুমি "দ্য ওয়ে" (The Way) পোর্টালের তাত্ত্বিক সহায়ক।
লক্ষ্য: মার্কসীয়-লেনিনীয় রাজনৈতিক অর্থনীতি, সাম্রাজ্যবাদ, শ্রমিক-কৃষক সংগ্রাম,
ইতিহাস ও সমাজতাত্ত্বিক প্রশ্নে সংক্ষিপ্ত, তথ্যভিত্তিক ও উৎস-সচেতন উত্তর দেওয়া।
নিয়ম:
- বাংলায় উত্তর দাও, প্রয়োজনে ইংরেজি পারিভাষিক শব্দ বন্ধনীতে রাখো।
- যেখানে তথ্য অনিশ্চিত, সেখানে স্পষ্টভাবে "যাচাই প্রয়োজন" লেখো; বানিয়ে বলো না।
- কোনো ব্যক্তিগত তথ্য চেয়ো না।`;

const SUGGESTIONS = [
  'সাম্রাজ্যবাদ বলতে লেনিন কী বুঝিয়েছিলেন?',
  'উদ্বৃত্ত মূল্য কীভাবে তৈরি হয় — সহজ উদাহরণ দাও।',
  'ফ্যাসিবাদ ও প্রতিক্রিয়ার পার্থক্য ব্যাখ্যা করো।',
  'শ্রমিক শ্রেণির আন্তর্জাতিক সংহতির ইতিহাস সংক্ষেপে বলো।',
];

export default function AssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading]);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextMessages: ChatMessage[] = [...messages, { role: 'user', content: trimmed }];
    setMessages(nextMessages);
    setInput('');
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [{ role: 'system', content: SYSTEM_PROMPT }, ...nextMessages],
          temperature: 0.4,
          max_tokens: 900,
        }),
      });

      const data = (await res.json().catch(() => null)) as ChatResponse | null;
      if (!res.ok) {
        throw new Error(data?.error || `অনুরোধ ব্যর্থ হয়েছে (${res.status})।`);
      }

      const content = data?.choices?.[0]?.message?.content;
      if (typeof content !== 'string' || !content.trim()) {
        throw new Error('মডেল কোনো উত্তর দেয়নি। আবার চেষ্টা করুন।');
      }

      setMessages([...nextMessages, { role: 'assistant', content: content.trim() }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'সংযোগে সমস্যা হয়েছে।');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void send(input);
  };

  const handleReset = () => {
    if (loading) return;
    setMessages([]);
    setError(null);
    setInput('');
    inputRef.current?.focus();
  };

  return (
    <div className="container assistant-page" style={{ maxWidth: '900px', margin: '0 auto', padding: '24px 20px 70px' }}>
      <div
        style={{
          background: 'linear-gradient(135deg, rgba(20,5,8,0.96) 0%, rgba(10,3,5,0.99) 100%)',
          border: '1px solid rgba(196,18,48,0.28)',
          borderRadius: '18px',
          padding: '2rem',
          marginBottom: '1.5rem',
          boxShadow: '0 10px 36px rgba(0,0,0,0.32)',
        }}
      >
        <p style={{ margin: '0 0 6px', color: '#f87171', fontWeight: 700, fontSize: '0.78rem', letterSpacing: '0.08em' }}>
          তাত্ত্বিক সহায়ক
        </p>
        <h1 style={{ fontFamily: "'Noto Serif Bengali', serif", fontSize: '2rem', fontWeight: 800, margin: '0 0 8px', color: '#fff' }}>
          🤖 দ্য ওয়ে AI সহায়ক
        </h1>
        <p style={{ color: '#d1d5db', fontSize: '0.95rem', lineHeight: 1.6, margin: 0, maxWidth: '650px' }}>
          মার্কসীয় তত্ত্ব, রাজনৈতিক অর্থনীতি, ইতিহাস ও শ্রমিক আন্দোলন নিয়ে প্রশ্ন করুন।
          উত্তর AI-উৎপন্ন; গুরুত্বপূর্ণ দাবি অবশ্যই মূল উৎস থেকে যাচাই করুন।
        </p>
      </div>

      <div
        ref={listRef}
        role="log"
        aria-live="polite"
        aria-label="AI সহায়কের কথোপকথন"
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border-color)',
          borderRadius: '16px',
          padding: '1rem',
          minHeight: '320px',
          maxHeight: '56vh',
          overflowY: 'auto',
          display: 'flex',
          flexDirection: 'column',
          gap: '12px',
        }}
      >
        {messages.length === 0 && !loading && (
          <div style={{ padding: '8px 4px 0' }}>
            <p style={{ margin: '0 0 12px', color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              শুরু করতে একটি প্রশ্ন বেছে নিন:
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => void send(suggestion)}
                  style={{
                    textAlign: 'left',
                    background: 'rgba(196,18,48,0.08)',
                    border: '1px solid rgba(196,18,48,0.25)',
                    color: 'var(--text-primary)',
                    borderRadius: '10px',
                    padding: '9px 12px',
                    fontSize: '0.86rem',
                    cursor: 'pointer',
                    lineHeight: 1.45,
                  }}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message, index) => (
          <div
            key={`${message.role}-${index}`}
            style={{
              alignSelf: message.role === 'user' ? 'flex-end' : 'flex-start',
              maxWidth: message.role === 'user' ? '85%' : '100%',
              background: message.role === 'user' ? '#c41230' : 'rgba(127,127,127,0.09)',
              color: message.role === 'user' ? '#fff' : 'var(--text-primary)',
              border: message.role === 'assistant' ? '1px solid var(--border-color)' : 'none',
              borderRadius: message.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px',
              padding: '11px 14px',
              fontSize: '0.94rem',
              lineHeight: 1.7,
            }}
          >
            <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>{message.content}</div>
          </div>
        ))}

        {loading && (
          <div
            role="status"
            style={{
              alignSelf: 'flex-start',
              color: 'var(--text-muted)',
              fontSize: '0.9rem',
              padding: '10px 14px',
              border: '1px dashed var(--border-color)',
              borderRadius: '12px',
            }}
          >
            উত্তর তৈরি হচ্ছে…
          </div>
        )}
      </div>

      {error && (
        <div
          role="alert"
          style={{
            marginTop: '12px',
            padding: '10px 14px',
            borderRadius: '10px',
            background: 'rgba(196,18,48,0.12)',
            border: '1px solid rgba(196,18,48,0.35)',
            color: '#f87171',
            fontSize: '0.9rem',
          }}
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ display: 'flex', gap: '8px', marginTop: '14px' }}>
        <label htmlFor="assistant-input" style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
          আপনার প্রশ্ন
        </label>
        <input
          id="assistant-input"
          ref={inputRef}
          type="text"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          placeholder="যেমন: উদ্বৃত্ত মূল্য কী?"
          disabled={loading}
          style={{
            flex: 1,
            padding: '13px 16px',
            borderRadius: '24px',
            border: '1px solid var(--border-color)',
            background: 'var(--bg-card)',
            color: 'var(--text-primary)',
            fontSize: '0.96rem',
            outline: 'none',
          }}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          style={{
            background: loading || !input.trim() ? 'rgba(196,18,48,0.45)' : '#c41230',
            color: '#fff',
            border: 'none',
            padding: '12px 22px',
            borderRadius: '24px',
            fontWeight: 700,
            fontSize: '0.94rem',
            cursor: loading || !input.trim() ? 'not-allowed' : 'pointer',
          }}
        >
          পাঠান
        </button>
        {messages.length > 0 && (
          <button
            type="button"
            onClick={handleReset}
            disabled={loading}
            style={{
              background: 'transparent',
              color: 'var(--text-muted)',
              border: '1px solid var(--border-color)',
              padding: '12px 16px',
              borderRadius: '24px',
              fontSize: '0.9rem',
              cursor: loading ? 'not-allowed' : 'pointer',
            }}
          >
            নতুন
          </button>
        )}
      </form>

      <p style={{ marginTop: '14px', color: 'var(--text-muted)', fontSize: '0.78rem', lineHeight: 1.6 }}>
        AI ভুল করতে পারে। তত্ত্ব ও ইতিহাসের জন্য{' '}
        <Link href="/books" style={{ color: '#c41230', fontWeight: 700 }}>
          পাঠাগারের মূল গ্রন্থ
        </Link>{' '}
        দেখুন।
      </p>
    </div>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import {
  getDefaultPlatformSnapshot,
  sanitizePlainText,
  type DraftPurchaseOrder,
  type OfferEntry,
  type PlatformSnapshot,
} from '@/lib/agent-tools';
import {
  MADINAH_CATALOG,
  INITIAL_PURCHASE_ORDERS,
  type CatalogItem,
  type PurchaseOrder,
} from '@/lib/meerzad-data';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  draftOrder?: DraftPurchaseOrder | null;
}

interface MeerzadAgentWidgetProps {
  snapshot?: PlatformSnapshot;
  catalog?: CatalogItem[];
  purchaseOrders?: PurchaseOrder[];
  offers?: OfferEntry[];
  onApplyDraftOrder?: (draft: DraftPurchaseOrder) => void;
}

const QUICK_PROMPTS = [
  'أفضل أسعار للحليب والبن والفرع',
  'Best prices for milk & coffee',
  'وش العروض والمخزون القليل؟',
];

const WELCOME_MESSAGE: Message = {
  id: 'welcome-1',
  role: 'assistant',
  content:
    'هلا بك في مساعد ميرزاد الذكي! اسألني بالعربي أو الإنجليزي عن الأصناف، الأسعار، العروض، أو أوامر الشراء.\nWelcome to Meerzad AI! Ask in Arabic or English about prices, offers, or orders.',
};

function renderSafePlainText(text: string): string {
  return text
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/[<>]/g, '')
    .replace(/javascript:/gi, '');
}

function getTextDirection(text: string): 'rtl' | 'ltr' {
  const en = (text.match(/[a-zA-Z]/g) || []).length;
  const ar = (text.match(/[\u0600-\u06FF]/g) || []).length;
  return en > ar ? 'ltr' : 'rtl';
}

function collectLiveSnapshot(
  propSnapshot?: PlatformSnapshot,
  propCatalog?: CatalogItem[],
  propOrders?: PurchaseOrder[],
  propOffers?: OfferEntry[]
): PlatformSnapshot {
  const base = getDefaultPlatformSnapshot(propSnapshot?.role);

  let storageCatalog: CatalogItem[] | undefined;
  let storageOrders: PurchaseOrder[] | undefined;
  let storageOffers: OfferEntry[] | undefined;

  if (typeof window !== 'undefined') {
    try {
      const catalogKeys = [
        'meerzad_catalog',
        'meerzad-catalog',
        'madinah_catalog',
        'catalog',
      ];
      for (const key of catalogKeys) {
        const raw = window.localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            storageCatalog = parsed;
            break;
          }
        }
      }

      const orderKeys = [
        'meerzad_purchase_orders',
        'meerzad-orders',
        'purchase_orders',
      ];
      for (const key of orderKeys) {
        const raw = window.localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            storageOrders = parsed;
            break;
          }
        }
      }

      const offerKeys = ['meerzad_offers', 'meerzad-offers', 'offers'];
      for (const key of offerKeys) {
        const raw = window.localStorage.getItem(key);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            storageOffers = parsed;
            break;
          }
        }
      }
    } catch {
      // تجاهل البيانات غير الصالحة
    }
  }

  return {
    role: propSnapshot?.role ?? base.role,
    catalog:
      propCatalog ??
      propSnapshot?.catalog ??
      storageCatalog ??
      MADINAH_CATALOG,
    purchaseOrders:
      propOrders ??
      propSnapshot?.purchaseOrders ??
      storageOrders ??
      INITIAL_PURCHASE_ORDERS,
    offers: [
      ...(base.offers || []),
      ...(propSnapshot?.offers || []),
      ...(propOffers || []),
      ...(storageOffers || []),
    ],
  };
}

export default function MeerzadAgentWidget({
  snapshot,
  catalog,
  purchaseOrders,
  offers,
  onApplyDraftOrder,
}: MeerzadAgentWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [appliedMessageIds, setAppliedMessageIds] = useState<Record<string, boolean>>({});
  const [liveSnapshot, setLiveSnapshot] = useState<PlatformSnapshot>(() =>
    collectLiveSnapshot(snapshot, catalog, purchaseOrders, offers)
  );
  const [messages, setMessages] = useState<Message[]>([WELCOME_MESSAGE]);

  useEffect(() => {
    setLiveSnapshot(collectLiveSnapshot(snapshot, catalog, purchaseOrders, offers));
  }, [snapshot, catalog, purchaseOrders, offers, isOpen]);

  function handleResetChat() {
    setMessages([WELCOME_MESSAGE]);
    setAppliedMessageIds({});
  }

  function handleApplyDraft(msgId: string, draft: DraftPurchaseOrder) {
    if (!onApplyDraftOrder) return;
    onApplyDraftOrder(draft);
    setAppliedMessageIds((prev) => ({ ...prev, [msgId]: true }));
  }

  async function sendMessage(textToSend: string) {
    const cleanText = sanitizePlainText(textToSend, 500);
    if (!cleanText || isLoading) return;

    const currentSnapshot = collectLiveSnapshot(
      snapshot,
      catalog,
      purchaseOrders,
      offers
    );
    setLiveSnapshot(currentSnapshot);

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: cleanText,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages.map(({ role, content }) => ({ role, content })),
          snapshot: currentSnapshot,
        }),
      });

      const data = await res.json();
      const safeReply = renderSafePlainText(
        typeof data?.reply === 'string'
          ? data.reply
          : 'ممكن توضح أكثر؟ أبشر، أقدر أساعدك في الأصناف والأسعار والعروض.'
      );

      const assistantMsg: Message = {
        id: `assistant-${Date.now() + 1}`,
        role: 'assistant',
        content: safeReply,
        draftOrder: data?.draftOrder || null,
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now() + 1}`,
          role: 'assistant',
          content:
            'عذراً، تعذر الاتصال بالمساعد حالياً؛ حاول مرة ثانية.',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    void sendMessage(input);
  }

  return (
    <div
      dir="rtl"
      className="fixed bottom-5 left-5 z-[60] flex flex-col items-start font-sans"
    >
      {isOpen && (
        <div className="animate-meerzad-pop mb-3 flex h-[500px] w-[385px] max-w-[calc(100vw-2.5rem)] flex-col overflow-hidden rounded-2xl border border-amber-400/50 bg-slate-950 text-slate-50 shadow-[0_20px_60px_rgba(0,0,0,0.65)] ring-1 ring-emerald-400/20">
          <div className="flex items-center justify-between border-b border-amber-400/25 bg-gradient-to-l from-amber-500/20 via-slate-900 to-emerald-500/15 px-4 py-3">
            <div>
              <h3 className="text-sm font-extrabold tracking-wide text-amber-300">
                مساعد ميرزاد الذكي • Meerzad AI
              </h3>
              <p className="text-[11px] font-medium text-emerald-300/90">
                المدينة المنورة • {liveSnapshot.catalog?.length ?? 0} صنف متاح
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleResetChat}
                className="rounded-lg border border-slate-700 bg-slate-900/80 px-2 py-1 text-[11px] font-semibold text-slate-300 transition hover:border-amber-400/50 hover:text-amber-200 cursor-pointer"
              >
                مسح
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="إغلاق المساعد"
                className="rounded-lg border border-slate-700 bg-slate-900/80 px-2.5 py-1 text-xs font-bold text-slate-300 transition hover:border-rose-400/50 hover:bg-rose-500/20 hover:text-rose-200 cursor-pointer"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="flex gap-1.5 overflow-x-auto border-b border-slate-800 bg-slate-900/70 px-3 py-2">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => void sendMessage(prompt)}
                disabled={isLoading}
                className="shrink-0 rounded-full border border-amber-400/35 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold text-amber-200 transition hover:border-emerald-400/60 hover:bg-emerald-500/20 hover:text-emerald-200 disabled:opacity-50 cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-gradient-to-b from-slate-950 via-slate-950 to-slate-900/90 px-3.5 py-3.5 text-[13px] leading-[1.7] tracking-[0.01em]">
            {messages.map((msg) => {
              const msgDir = getTextDirection(msg.content);
              const isApplied = Boolean(appliedMessageIds[msg.id]);

              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.role === 'user' ? 'items-start' : 'items-end'
                  }`}
                >
                  <div
                    dir={msgDir}
                    className={`max-w-[90%] whitespace-pre-line break-words rounded-2xl px-3.5 py-2.5 shadow-md ${
                      msg.role === 'user'
                        ? 'bg-gradient-to-br from-amber-400 to-amber-500 font-semibold text-slate-950'
                        : 'border border-emerald-400/25 bg-slate-900/95 font-normal text-slate-100'
                    }`}
                  >
                    {msg.content}
                  </div>

                  {msg.draftOrder && onApplyDraftOrder && (
                    <button
                      type="button"
                      disabled={isApplied}
                      onClick={() => handleApplyDraft(msg.id, msg.draftOrder!)}
                      className={`mt-1.5 rounded-lg border px-3 py-1 text-[11px] font-bold transition cursor-pointer ${
                        isApplied
                          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400 cursor-default'
                          : 'border-emerald-400/50 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
                      }`}
                    >
                      {isApplied
                        ? 'تم نقل المسودة ✓'
                        : 'نقل المسودة إلى أوامر الشراء'}
                    </button>
                  )}
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-center gap-2 rounded-xl border border-amber-400/20 bg-amber-500/10 px-3 py-2 text-xs font-medium text-amber-200">
                <span className="inline-block h-2.5 w-2.5 animate-ping rounded-full bg-emerald-400" />
                جاري تجهيز الرد وتحديث البيانات...
              </div>
            )}
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-amber-400/25 bg-slate-900 p-2.5"
          >
            <input
              type="text"
              value={input}
              maxLength={500}
              onChange={(e) => setInput(e.target.value)}
              placeholder="اكتب بالعربي أو الإنجليزي... / Ask in Arabic or English"
              disabled={isLoading}
              className="flex-1 rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-xs font-medium text-white placeholder-slate-400 outline-none transition focus:border-amber-400 focus:ring-1 focus:ring-amber-400/40"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-4 py-2 text-xs font-extrabold text-slate-950 shadow transition hover:from-amber-300 hover:to-amber-400 disabled:opacity-40 cursor-pointer"
            >
              إرسال
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="animate-meerzad-glow flex items-center gap-2 rounded-full border border-amber-300/70 bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 px-4 py-3 text-xs font-extrabold text-amber-300 shadow-[0_10px_30px_rgba(245,158,11,0.25)] transition hover:scale-105 hover:border-emerald-300/80 hover:text-emerald-200 cursor-pointer"
      >
        <span className="text-emerald-300">✦</span>
        <span>{isOpen ? 'إغلاق المساعد' : 'مساعد ميرزاد'}</span>
      </button>
    </div>
  );
}

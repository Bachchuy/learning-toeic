"use client";

import { useState, useTransition } from "react";
import { lookupWordAction } from "@/features/dictionary/actions";
import { saveVocabAction } from "@/features/vocab/actions";
import { AudioSpeakerButton } from "@/components/ui/audio-speaker-button";
import type { Notebook, VocabEntry } from "@/features/vocab/types";
import { DUAL_NOUN_VERB_WORDS } from "@/core/vocab";
import {
  X,
  Plus,
  Sparkles,
  Folder,
  Loader2,
  AlertCircle,
} from "lucide-react";

interface VocabCreateModalProps {
  isOpen: boolean;
  onClose: () => void;
  notebooks: Notebook[];
  selectedNotebookId?: string | null;
  onVocabCreated: (newEntry: VocabEntry) => void;
}

export function VocabCreateModal(props: VocabCreateModalProps) {
  if (!props.isOpen) return null;
  return <VocabCreateModalForm {...props} />;
}

function VocabCreateModalForm({
  onClose,
  notebooks,
  selectedNotebookId = null,
  onVocabCreated,
}: VocabCreateModalProps) {
  const [word, setWord] = useState("");
  const [meaning, setMeaning] = useState("");
  const [partOfSpeech, setPartOfSpeech] = useState("noun");
  const [phonetic, setPhonetic] = useState("");
  const [contextSentence, setContextSentence] = useState("");
  const [audioUrl, setAudioUrl] = useState("");
  const [notebookId, setNotebookId] = useState<string | null>(selectedNotebookId);

  const [isSearching, setIsSearching] = useState(false);
  const [searchFeedback, setSearchFeedback] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // Tự động nhận diện cụm từ hoặc từ loại kép khi người dùng gõ phím
  const handleWordChange = (val: string) => {
    setWord(val);
    setAudioUrl("");
    setSearchFeedback(null);
    const clean = val.trim().toLowerCase();
    if (clean.includes(" ") || clean.includes("-")) {
      setPartOfSpeech("phrase");
      setAudioUrl(""); // Với cụm từ, luôn phát âm toàn bộ cụm qua Web Speech API
    } else if (DUAL_NOUN_VERB_WORDS.has(clean)) {
      setPartOfSpeech("noun_verb");
    }
  };

  // Tra cứu tự động bằng Smart Dictionary
  const handleAutoLookup = async () => {
    const trimmed = word.trim();
    if (trimmed.length < 2 || isSearching || isPending) return;
    setIsSearching(true);
    setSearchFeedback(null);
    setErrorMessage(null);
    try {
      const result = await lookupWordAction(trimmed);
      if (result.status === "found") {
        const entry = result.entry;
        if (entry.meaning_vi) setMeaning(prev => prev || entry.meaning_vi);
        if (entry.phonetic) setPhonetic(prev => prev || entry.phonetic);
        if (entry.part_of_speech) setPartOfSpeech(entry.part_of_speech);
        setAudioUrl(trimmed.includes(" ") || trimmed.includes("-") ? "" : entry.audio_url || "");
        if (entry.examples?.[0]?.en) setContextSentence(prev => prev || entry.examples[0].en);
        setSearchFeedback(entry.meaning_vi
          ? "Đã tìm thấy nghĩa. Hãy kiểm tra trước khi lưu."
          : entry.definition_en
            ? `Định nghĩa tiếng Anh: ${entry.definition_en}. Hãy bổ sung nghĩa tiếng Việt.`
            : "Dữ liệu tra cứu còn thiếu. Hãy kiểm tra và bổ sung nghĩa.");
      } else {
        const messages = {
          invalid: "Nhập một từ hoặc cụm từ từ 2 đến 120 ký tự.",
          unauthorized: "Phiên đăng nhập đã hết hạn.",
          rate_limited: "Bạn đã tra cứu nhiều lần. Thử lại sau một phút.",
          not_found: "Chưa có định nghĩa cho từ này. Bạn vẫn có thể tự nhập nghĩa.",
          unavailable: "Dịch vụ từ điển tạm thời không khả dụng. Bạn vẫn có thể tự nhập.",
        };
        setSearchFeedback(messages[result.status]);
      }
    } catch {
      setSearchFeedback("Lỗi tra cứu tạm thời. Bạn vẫn có thể tự nhập.");
    } finally {
      setIsSearching(false);
    }
  };


  // Lưu từ vựng mới
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSearching || isPending) return;
    if (!word.trim()) {
      setErrorMessage("Vui lòng nhập từ tiếng Anh.");
      return;
    }
    if (!meaning.trim()) {
      setErrorMessage("Vui lòng nhập nghĩa tiếng Việt.");
      return;
    }

    setErrorMessage(null);
    startTransition(async () => {
      const res = await saveVocabAction({
        word: word.trim(),
        meaning: meaning.trim(),
        partOfSpeech: partOfSpeech.trim(),
        phonetic: phonetic.trim(),
        contextSentence: contextSentence.trim(),
        notebookId: notebookId || null,
      });

      if (res.success && res.entry) {
        onVocabCreated(res.entry);
        onClose();
      } else {
        setErrorMessage(res.message || "Không thể lưu từ lúc này.");
      }
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="vocab-create-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-blue-100 text-blue-600">
              <Plus className="w-4 h-4" />
            </div>
            <div>
              <h2 id="vocab-create-title" className="text-sm font-bold text-slate-900">
                Thêm Từ Vựng Mới
              </h2>
              <p className="text-xs text-slate-500">
Tra cứu gợi ý hoặc tự nhập nghĩa, IPA và ví dụ.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors cursor-pointer"
            aria-label="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 sm:p-6 overflow-y-auto space-y-4 flex-1 text-xs">
          {errorMessage && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-2 animate-in fade-in">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* 1. Ô nhập từ tiếng Anh + Nút tra cứu */}
          <div className="space-y-1.5">
            <label htmlFor="new-vocab-word" className="font-semibold text-slate-700 flex items-center justify-between">
              <span>Từ vựng tiếng Anh (Word) *</span>
              {word.trim().length > 0 && (
                <div className="flex items-center gap-1.5 text-blue-600 font-normal">
                  <AudioSpeakerButton word={word.trim()} audioUrl={audioUrl || undefined} size="sm" />
                  <span>{audioUrl ? "Nghe phát âm US" : "Nghe phát âm toàn bộ"}</span>
                </div>
              )}
            </label>
            <div className="relative flex items-center gap-2">
              <input
                type="text"
                value={word}
                onChange={(e) => handleWordChange(e.target.value)}
                id="new-vocab-word"
                disabled={isSearching || isPending}
                maxLength={120}
                placeholder="Ví dụ: Nice to meet you, record, schedule..."
                className="w-full h-10 px-3 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-sm font-medium text-slate-900 placeholder:text-slate-400"
                autoFocus
              />
              <button
                type="button"
                onClick={handleAutoLookup}
                disabled={isSearching || isPending || word.trim().length < 2}
                className="px-3 h-10 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-600 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
                title="Tra từ điển tự động"
              >
                {isSearching ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                )}
                <span>Tra nhanh</span>
              </button>
            </div>
            {searchFeedback && (
              <p role="status" className="text-sm leading-relaxed text-[#475569] mt-1">
                <span>{searchFeedback}</span>
              </p>
            )}
          </div>

          {/* 2. Phiên âm IPA & Từ loại */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label htmlFor="new-vocab-ipa" className="font-semibold text-slate-700">Phiên âm IPA</label>
              <input
                type="text"
                id="new-vocab-ipa"
                value={phonetic}
                onChange={(e) => setPhonetic(e.target.value)}
                placeholder="Ví dụ: /naɪs tuː miːt juː/ hoặc [n] /ˈrekərd/ · [v] /rɪˈkɔːrd/"
                className="w-full h-9.5 px-3 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-xs font-mono text-slate-800"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="new-vocab-pos" className="font-semibold text-slate-700">Từ loại</label>
              <select
                id="new-vocab-pos"
                value={partOfSpeech}
                onChange={(e) => setPartOfSpeech(e.target.value)}
                className="w-full h-9.5 px-3 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-xs font-medium text-slate-800 bg-white cursor-pointer"
              >
                <option value="noun">Danh từ (Noun)</option>
                <option value="verb">Động từ (Verb)</option>
                <option value="noun_verb">Danh từ & Động từ (Noun & Verb)</option>
                <option value="adjective">Tính từ (Adjective)</option>
                <option value="noun_adj">Danh từ & Tính từ (Noun & Adj)</option>
                <option value="adverb">Trạng từ (Adverb)</option>
                <option value="adj_adv">Tính từ & Trạng từ (Adj & Adv)</option>
                <option value="phrase">Cụm từ (Phrase)</option>
              </select>
            </div>
          </div>

          {/* 3. Nghĩa tiếng Việt */}
          <div className="space-y-1.5">
            <label htmlFor="new-vocab-meaning" className="font-semibold text-slate-700">Nghĩa tiếng Việt *</label>
            <input
              type="text"
              id="new-vocab-meaning"
              value={meaning}
              onChange={(e) => setMeaning(e.target.value)}
              placeholder="Ví dụ: Thi hành, triển khai (kế hoạch)"
              className="w-full h-10 px-3 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-xs text-slate-900 font-medium"
            />
          </div>

          {/* 4. Chọn Sổ từ vựng (Custom Notebook) */}
          <div className="space-y-1.5">
            <label htmlFor="new-vocab-notebook" className="font-semibold text-slate-700 flex items-center gap-1.5">
              <Folder className="w-3.5 h-3.5 text-blue-600" />
              <span>Lưu vào Sổ (Notebook)</span>
            </label>
            <select
              id="new-vocab-notebook"
              value={notebookId || ""}
              onChange={(e) => setNotebookId(e.target.value ? e.target.value : null)}
              className="w-full h-9.5 px-3 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-xs font-medium text-slate-800 bg-white cursor-pointer"
            >
              <option value="">📁 Mặc định (Tất cả từ vựng)</option>
              {notebooks.map((nb) => (
                <option key={nb.id} value={nb.id}>
                  📂 {nb.name} ({nb.word_count ?? 0} từ)
                </option>
              ))}
            </select>
          </div>

          {/* 5. Câu ví dụ ngữ cảnh */}
          <div className="space-y-1.5">
            <label htmlFor="new-vocab-context" className="font-semibold text-slate-700">Câu ví dụ ngữ cảnh (tùy chọn)</label>
            <textarea
              value={contextSentence}
              onChange={(e) => setContextSentence(e.target.value)}
              rows={2}
              placeholder="Ví dụ: The board decided to implement new security policies."
              className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-blue-600 focus:ring-2 focus:ring-blue-100 outline-none text-xs text-slate-800"
            />
          </div>

          {/* Modal Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isPending}
              className="px-4 h-10 rounded-xl text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isPending || !word.trim() || !meaning.trim()}
              className="px-5 h-10 rounded-xl text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white shadow-xs transition-all active:scale-[0.98] cursor-pointer flex items-center gap-1.5 disabled:opacity-50"
            >
              {isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span>Lưu vào sổ ngay</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

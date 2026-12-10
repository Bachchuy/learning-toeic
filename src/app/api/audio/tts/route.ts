import { NextRequest, NextResponse } from "next/server";
import { getOptionalUser } from "@/shared/auth";
import { cleanSpeechSegment } from "@/lib/audio";
import { checkRateLimit } from "@/lib/rateLimit";
import { readBoundedAudio } from "@/lib/audio-upstream";
import {
  normalizeTtsWord,
  selectBestAudioForPos,
  type FreeDictApiResponseItem,
} from "@/core/dictionary";

const MAX_AUDIO_CACHE_SIZE = 1000;
const MAX_TTS_INPUT_LENGTH = 200;

/**
 * In-memory cache lưu URL phát âm người bản xứ từ Từ điển để tối ưu hiệu năng
 */
const dictAudioUrlCache = new Map<string, string>();

function setBoundedAudioCache(key: string, value: string) {
  if (!dictAudioUrlCache.has(key) && dictAudioUrlCache.size >= MAX_AUDIO_CACHE_SIZE) {
    const oldestKey = dictAudioUrlCache.keys().next().value;
    if (oldestKey) {
      dictAudioUrlCache.delete(oldestKey);
    }
  }
  dictAudioUrlCache.set(key, value);
}

/**
 * API Route: /api/audio/tts
 * Proxy TTS âm thanh giọng bản xứ en-US chuẩn xác:
 * - Yêu cầu người dùng đăng nhập (F4 & §6.3)
 * - Ưu tiên hàng đầu: Tự động kéo file MP3 giọng người bản xứ thật từ Từ điển (Free Dictionary API / Cambridge / Wiktionary)
 * - Tự động bóc tách đúng file âm thanh của Danh từ vs Động từ cho các từ đa loại (contract, present, produce...)
 * - Dự phòng tự động bằng Google US English TTS (Giọng Nữ chuẩn)
 * - Không cache response xác thực chứa văn bản người dùng ở CDN/browser
 */
export async function GET(request: NextRequest) {
  const { user } = await getOptionalUser();
  if (!user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const rl = checkRateLimit(`tts:${user.id}`, { limit: 60, windowMs: 60_000 });
  if (!rl.allowed) {
    return new NextResponse("Too Many Requests", {
      status: 429,
      headers: { "Retry-After": String(rl.retryAfterSeconds) },
    });
  }

  const searchParams = request.nextUrl.searchParams;
  const word = searchParams.get("word")?.trim();
  const text = searchParams.get("text")?.trim();
  const pos = searchParams.get("pos")?.toLowerCase().trim();

  let rawTarget = text || word || "";

  if (!rawTarget) {
    return new NextResponse("Missing query text or word", { status: 400 });
  }

  if (rawTarget.length > MAX_TTS_INPUT_LENGTH) {
    return new NextResponse("Query text too long", { status: 400 });
  }

  // 1. Nếu là từ đơn: Ưu tiên kéo Audio bản xứ người thật từ Từ điển
  const cleanBase = normalizeTtsWord(rawTarget);
  const isSingleWord = !cleanBase.includes(" ") && !cleanBase.includes("-");

  if (isSingleWord && cleanBase.length >= 2) {
    const cacheKey = `${cleanBase}:${pos || "default"}`;
    let nativeAudioUrl = dictAudioUrlCache.get(cacheKey);

    if (!nativeAudioUrl) {
      try {
        const dictRes = await fetch(
          `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(cleanBase)}`,
          { signal: AbortSignal.timeout(2500), redirect: "error", cache: "no-store" }
        );

        if (dictRes.ok) {
          const entries = (await dictRes.json()) as FreeDictApiResponseItem[];
          if (Array.isArray(entries) && entries.length > 0) {
            nativeAudioUrl = selectBestAudioForPos(entries, pos);
            if (nativeAudioUrl) {
              setBoundedAudioCache(cacheKey, nativeAudioUrl);
            }
          }
        }
      } catch {
        // Bỏ qua lỗi mạng từ điển ngoài để chuyển sang fallback
      }
    }

    // Nếu tìm thấy audio người bản xứ trong từ điển -> Tải và stream trực tiếp
    if (nativeAudioUrl && nativeAudioUrl.startsWith("https://")) {
      try {
        const audioRes = await fetch(nativeAudioUrl, {
          redirect: "error",
          signal: AbortSignal.timeout(8000),
          cache: "no-store",
          headers: {
            Accept: "audio/mpeg, audio/*;q=0.9",
          },
        });

        if (audioRes.ok) {
          const audioBuffer = await readBoundedAudio(audioRes);
          if (audioBuffer) {
            return new NextResponse(audioBuffer, {
              status: 200,
              headers: {
                "Content-Type": audioRes.headers.get("content-type") || "audio/mpeg",
                "Cache-Control": "private, no-store",
                "X-Content-Type-Options": "nosniff",
              },
            });
          }
        }
      } catch {
        // Tải audio từ điển thất bại -> fallback sang Google TTS
      }
    }
  }

  // 2. Dự phòng: Google Translate TTS giọng Nữ chuẩn en-US
  // Với Động từ của từ đa từ loại (Heteronyms): Ép nhấn trọng âm âm tiết 2
  if (pos === "verb") {
    const lower = rawTarget.toLowerCase().trim();
    if (!lower.startsWith("to ")) {
      const cleanWord = lower.replace(/[-\s]+/g, " ").trim();
      rawTarget = `to ${cleanWord}`;
    }
  }

  // Làm sạch hoàn toàn các ký hiệu ngữ pháp, ngoặc đơn (n/v), v.v.
  const cleanTarget = cleanSpeechSegment(rawTarget);
  const spokenQuery = cleanTarget || rawTarget;

  try {
    const upstreamUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=en-US&client=tw-ob&q=${encodeURIComponent(
      spokenQuery
    )}`;

    const response = await fetch(upstreamUrl, {
      signal: AbortSignal.timeout(8000),
      redirect: "error",
      cache: "no-store",
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "audio/mpeg, audio/*;q=0.9",
      },
    });

    if (!response.ok) {
      return new NextResponse("Failed to fetch audio from upstream", {
        status: response.status,
      });
    }

    const audioBuffer = await readBoundedAudio(response);
    if (!audioBuffer) return new NextResponse("Invalid upstream audio", { status: 502 });

    return new NextResponse(audioBuffer, {
      status: 200,
      headers: {
        "Content-Type": response.headers.get("content-type") || "audio/mpeg",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    // Do not log user-supplied text or upstream query URLs.
    console.error("Lỗi kết nối dịch vụ âm thanh.");
    return new NextResponse("Internal audio proxy error", { status: 500 });
  }
}

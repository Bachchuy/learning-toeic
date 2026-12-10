"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { getOptionalUser } from "@/shared/auth";
import {
  validateDisplayName,
  validateTargetScore,
  validateDeleteConfirmation,
} from "@/core/profile";
import { PERSONAL_EXPORT_TABLES, collectExportRows, buildPersonalExport, type PersonalDatasets, type ExportRow } from "@/core/profile-export";
import type {
  UserProfileData,
  ProfileActionResult,
  ExportDataResult,
} from "./types";

/**
 * Server Action: Lấy thông tin hồ sơ của người dùng hiện tại
 */
export async function getProfileAction(): Promise<{
  profile: UserProfileData | null;
  error?: string;
}> {
  const { user, supabase } = await getOptionalUser();

  if (!user) {
    return { profile: null, error: "Chưa đăng nhập" };
  }

  const { data: profileRow, error } = await supabase
    .from("profiles")
    .select("id, display_name, target_score, role, created_at, updated_at")
    .eq("id", user.id)
    .single();

  if (error || !profileRow) {
    return {
      profile: null,
      error: error?.message || "Không tìm thấy hồ sơ người dùng.",
    };
  }

  const profile: UserProfileData = {
    id: profileRow.id,
    email: user.email || "",
    displayName: profileRow.display_name || user.email?.split("@")[0] || "Học viên",
    targetScore: profileRow.target_score ?? 650,
    role: (profileRow.role as "student" | "admin") || "student",
    createdAt: profileRow.created_at,
    updatedAt: profileRow.updated_at,
  };

  return { profile };
}

/**
 * Server Action: Cập nhật thông tin hồ sơ (Tên hiển thị & Điểm mục tiêu)
 * BẤT BIẾN §4.1: Tuyệt đối không cho phép tự sửa `role`.
 */
export async function updateProfileAction(
  displayName: string,
  targetScore: number | string
): Promise<ProfileActionResult> {
  const { user, supabase } = await getOptionalUser();

  if (!user) {
    return { success: false, error: "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại." };
  }

  // 1. Kiểm tra tính hợp lệ của tên hiển thị
  const nameValidation = validateDisplayName(displayName);
  if (!nameValidation.valid) {
    return { success: false, error: nameValidation.error };
  }

  // 2. Kiểm tra tính hợp lệ của điểm mục tiêu (10 - 990)
  const scoreValidation = validateTargetScore(targetScore);
  if (!scoreValidation.valid || scoreValidation.validatedScore === undefined) {
    return { success: false, error: scoreValidation.error };
  }

  // 3. Cập nhật bảng profiles (RLS: profiles_update_own)
  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: nameValidation.cleaned,
      target_score: scoreValidation.validatedScore,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  if (error) {
    return {
      success: false,
      error: "Không thể lưu thay đổi hồ sơ: " + error.message,
    };
  }

  revalidatePath("/profile");
  revalidatePath("/", "layout");

  return {
    success: true,
    message: "Đã cập nhật thông tin hồ sơ thành công.",
  };
}

/** Authenticated export of explicitly allowed personal fields. RLS remains active. */
export async function exportUserDataAction(): Promise<ExportDataResult> {
  const { user, supabase } = await getOptionalUser();
  if (!user) return { success: false, error: "Chưa đăng nhập." };
  const startedAt = new Date().toISOString();
  try {
    const datasets = {} as PersonalDatasets;
    let remaining = 100000;
    for (const [table, owner, order, columns] of PERSONAL_EXPORT_TABLES) {
      if (table === "review_log" && !(datasets.profiles[0]?.role === "admin")) {
        datasets[table] = [];
        continue;
      }
      const rows = await collectExportRows(async (from,to) => {
        if (table === "session_questions") {
          const {data,count,error} = await supabase.from(table)
            .select(columns+",practice_sessions!inner(user_id)",{count:"exact"})
            .eq("practice_sessions.user_id",user.id)
            .order("session_id").order("order_index").range(from,to);
          return {data:data?.map(row => {
            const {practice_sessions: _session,...rest} = row as unknown as ExportRow;
            void _session;
            return rest;
          }) ?? null,count,error};
        }
        const {data,count,error} = await supabase.from(table).select(columns,{count:"exact"})
          .eq(owner!,user.id).order(order).range(from,to);
        return {data:data as unknown as ExportRow[]|null,count,error};
      },500,remaining);
      datasets[table] = rows;
      remaining -= rows.length;
    }
    if (datasets.profiles.length !== 1) throw new Error("Profile unavailable");
    const jsonData = JSON.stringify(buildPersonalExport(user.email ?? "",user.id,startedAt,datasets),null,2);
    if (Buffer.byteLength(jsonData,"utf8") > 20*1024*1024) {
      return { success:false,error:"Bản xuất vượt giới hạn 20 MiB. Cần hỗ trợ xuất dữ liệu dung lượng lớn." };
    }
    return { success:true,jsonData,filename:`toeic-ai-data-${startedAt.slice(0,10)}.json` };
  } catch {
    return { success:false,error:"Không thể xuất đủ dữ liệu trong giới hạn hiện tại (100.000 bản ghi hoặc 20 MiB). Dữ liệu có thể đang thay đổi; hãy thử lại hoặc yêu cầu hỗ trợ." };
  }
}

/**
 * Server Action: Xóa tài khoản vĩnh viễn (D-17)
 * - Yêu cầu gõ chính xác "XOA"
 * - Sử dụng Supabase Admin Client với quyền Service Role ở SERVER
 * - Xóa user ở auth.users -> Tự động kích hoạt CASCADE xóa profiles, attempts, vocab, review_cards...
 * - Đăng xuất người dùng sau khi xóa
 */
export async function deleteAccountAction(
  confirmation: string
): Promise<{ success: boolean; error?: string }> {
  if (!validateDeleteConfirmation(confirmation)) {
    return {
      success: false,
      error: "Mã xác nhận không đúng. Vui lòng gõ chính xác 'XOA' để tiếp tục.",
    };
  }

  const { user, supabase } = await getOptionalUser();

  if (!user) {
    return { success: false, error: "Không tìm thấy phiên đăng nhập." };
  }

  try {
    // Gọi Supabase Service Role Admin Client ở phía Server (D-17 & §6.7)
    const adminClient = createAdminClient();
    const { error: deleteError } = await adminClient.auth.admin.deleteUser(user.id);

    if (deleteError) {
      return {
        success: false,
        error: "Không thể xóa tài khoản lúc này. Vui lòng thử lại.",
      };
    }

    // Đăng xuất phiên hiện tại
    await supabase.auth.signOut();
  } catch (err: unknown) {
    void err;
    return { success: false, error: "Không thể xác nhận kết quả xóa tài khoản. Vui lòng đăng nhập lại hoặc yêu cầu hỗ trợ." };
  }

  revalidatePath("/", "layout");
  redirect("/login?deleted=true");
}

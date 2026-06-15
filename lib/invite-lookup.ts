export type InviteRow = {
  id?: string;
  club_id?: string;
  code?: string;
  invite_token?: string;
  expires_at?: string | null;
  max_uses?: number | null;
  use_count?: number | null;
  used_count?: number | null;
  is_active?: boolean | null;
  note?: string | null;
};

export type ClubRow = {
  id: string;
  name?: string | null;
  description?: string | null;
  region?: string | null;
  logo_url?: string | null;
  logoUrl?: string | null;
  cover_image_url?: string | null;
  coverImageUrl?: string | null;
  join_method?: string | null;
  joinMethod?: string | null;
};

export type InviteLookupResult =
  | {
      status: "valid";
      invite: InviteRow;
      club: ClubRow | null;
    }
  | {
      status: "expired" | "unavailable";
    };

export const appBaseUrl = (
  process.env.NEXT_PUBLIC_APP_URL ??
  process.env.NEXT_PUBLIC_SITE_URL ??
  "https://hamjatal.com"
).replace(/\/$/, "");

export const appStoreUrl =
  process.env.NEXT_PUBLIC_APP_STORE_URL ??
  "https://apps.apple.com/kr/search?term=%EB%9D%BC%EC%9D%B4%EB%94%A9%ED%81%B4%EB%9F%BD%20%EB%A7%A4%EB%8B%88%EC%A0%80";

export const googlePlayUrl =
  process.env.NEXT_PUBLIC_GOOGLE_PLAY_URL ??
  "https://play.google.com/store/search?q=%EB%9D%BC%EC%9D%B4%EB%94%A9%ED%81%B4%EB%9F%BD%20%EB%A7%A4%EB%8B%88%EC%A0%80&c=apps";

const defaultKakaoJavascriptKey = "4955c1fd31f61d8f75f91292a3c4f3e5";
export const kakaoJavascriptKey =
  process.env.NEXT_PUBLIC_KAKAO_JAVASCRIPT_KEY?.trim() || defaultKakaoJavascriptKey;
export const kakaoShareTemplateId = Number.parseInt(
  process.env.NEXT_PUBLIC_KAKAO_SHARE_TEMPLATE_ID ?? "134340",
  10,
);

const supabaseUrl = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const supabaseKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ??
  process.env.SUPABASE_ANON_KEY ??
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ??
  "";

function buildSupabaseUrl(path: string) {
  return new URL(path, supabaseUrl);
}

function getSupabaseHeaders() {
  return {
    apikey: supabaseKey,
    Authorization: `Bearer ${supabaseKey}`,
    "Content-Type": "application/json",
  };
}

async function fetchRows<T>(url: URL): Promise<T[]> {
  if (!supabaseUrl || !supabaseKey) return [];

  const response = await fetch(url, {
    cache: "no-store",
    headers: getSupabaseHeaders(),
  });

  if (!response.ok) return [];

  return (await response.json()) as T[];
}

async function fetchInviteByColumn(token: string, column: "code" | "invite_token") {
  const url = buildSupabaseUrl("/rest/v1/club_invites");
  url.searchParams.set(column, `eq.${token}`);
  url.searchParams.set("select", "*");
  url.searchParams.set("limit", "1");

  const rows = await fetchRows<InviteRow>(url);
  return rows[0] ?? null;
}

async function fetchInvite(token: string) {
  return (await fetchInviteByColumn(token, "code")) ?? (await fetchInviteByColumn(token, "invite_token"));
}

async function fetchClub(clubId: string) {
  const url = buildSupabaseUrl("/rest/v1/clubs");
  url.searchParams.set("id", `eq.${clubId}`);
  url.searchParams.set("select", "*");
  url.searchParams.set("limit", "1");

  const rows = await fetchRows<ClubRow>(url);
  return rows[0] ?? null;
}

function isExpired(invite: InviteRow) {
  if (invite.is_active === false) return true;

  const expiresAt = invite.expires_at ? Date.parse(invite.expires_at) : null;
  if (expiresAt && expiresAt < Date.now()) return true;

  const maxUses = invite.max_uses ?? null;
  const useCount = invite.use_count ?? invite.used_count ?? 0;
  return typeof maxUses === "number" && maxUses > 0 && useCount >= maxUses;
}

export async function lookupInvite(token: string): Promise<InviteLookupResult> {
  if (!supabaseUrl || !supabaseKey) return { status: "unavailable" };

  const invite = await fetchInvite(token);
  if (!invite || isExpired(invite) || !invite.club_id) return { status: "expired" };

  return {
    status: "valid",
    invite,
    club: await fetchClub(invite.club_id),
  };
}

export function getClubName(club: ClubRow | null) {
  return club?.name?.trim() || "초대받은 클럽";
}

export function getIntro(club: ClubRow | null, invite: InviteRow) {
  return (
    club?.description?.trim() ||
    invite.note?.trim() ||
    "초대받은 클럽에 가입하면 공지, 라이딩 일정, 채팅, 회비 정보를 앱에서 함께 확인할 수 있습니다."
  );
}

export function getClubLogoUrl(club: ClubRow | null) {
  return club?.logo_url?.trim() || club?.logoUrl?.trim() || "";
}

export function getClubHeroImageUrl(club: ClubRow | null) {
  return (
    club?.cover_image_url?.trim() ||
    club?.coverImageUrl?.trim() ||
    getClubLogoUrl(club) ||
    "/invite-logo.png"
  );
}

function isPublicHttpsUrl(value?: string) {
  if (!value) return false;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && Boolean(url.hostname);
  } catch {
    return false;
  }
}

export function getPublicImageUrl(club: ClubRow | null) {
  const candidate = getClubLogoUrl(club) || getClubHeroImageUrl(club);
  if (isPublicHttpsUrl(candidate)) return candidate;

  const configured = process.env.NEXT_PUBLIC_KAKAO_SHARE_DEFAULT_IMAGE_URL ?? "";
  if (isPublicHttpsUrl(configured)) return configured;

  return `${appBaseUrl}/og-image.png`;
}

export function getInviteUrl(token: string) {
  return `${appBaseUrl}/invite/${encodeURIComponent(token)}`;
}

export function getKakaoShareBridgeUrl(token: string) {
  return `${appBaseUrl}/kakao-share/invite/${encodeURIComponent(token)}`;
}

export function getDeepLinkUrl(token: string) {
  return `hamjatal://invite/${encodeURIComponent(token)}`;
}

export function getPlatformStoreUrl(userAgent: string) {
  if (/iphone|ipad|ipod/i.test(userAgent)) return appStoreUrl;
  if (/android/i.test(userAgent)) return googlePlayUrl;
  return googlePlayUrl;
}

export function getJoinMethodLabel(club: ClubRow | null) {
  const value = club?.join_method ?? club?.joinMethod ?? "approval";
  return value === "open" || value === "instant" ? "바로 가입" : "승인 후 가입";
}

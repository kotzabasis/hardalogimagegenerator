import { ImageResponse } from "next/og";
import { NextRequest } from "next/server";
import { sanitizeMeta, toSlug, truncateWithEllipsis } from "@/lib/og";

export const runtime = "edge";

const WIDTH = 1200;
const HEIGHT = 630;

type CategoryTheme = {
  badgeBackground: string;
  badgeText: string;
  metaColor: string;
  styles: {
    background: string;
    glowTopRight: string;
    glowBottomLeft: string;
  }[];
};

function createStyles(midA: string, midB: string, glowA: string, glowB: string) {
  return [
    {
      background: `linear-gradient(140deg, #141020 0%, ${midA} 56%, #141020 100%)`,
      glowTopRight: `radial-gradient(circle, ${glowA} 0%, rgba(0,0,0,0) 70%)`,
      glowBottomLeft: `radial-gradient(circle, ${glowB} 0%, rgba(0,0,0,0) 72%)`
    },
    {
      background: `linear-gradient(124deg, #141020 0%, ${midB} 44%, ${midA} 100%)`,
      glowTopRight: `radial-gradient(circle, ${glowB} 0%, rgba(0,0,0,0) 69%)`,
      glowBottomLeft: `radial-gradient(circle, ${glowA} 0%, rgba(0,0,0,0) 71%)`
    },
    {
      background: `linear-gradient(156deg, ${midA} 0%, #141020 50%, ${midB} 100%)`,
      glowTopRight: `radial-gradient(circle, ${glowA} 0%, rgba(0,0,0,0) 66%)`,
      glowBottomLeft: `radial-gradient(circle, ${glowB} 0%, rgba(0,0,0,0) 74%)`
    }
  ];
}

const CATEGORY_THEMES: Record<string, CategoryTheme> = {
  all_posts: {
    badgeBackground: "#FFFFFF",
    badgeText: "#141020",
    metaColor: "#E5DDFF",
    styles: createStyles("#1D1633", "#2A2250", "rgba(160,130,255,0.40)", "rgba(225,255,130,0.22)")
  },
  data_import: {
    badgeBackground: "#E1FF82",
    badgeText: "#141020",
    metaColor: "#D7F1A4",
    styles: createStyles("#1E2A33", "#243940", "rgba(225,255,130,0.34)", "rgba(160,130,255,0.22)")
  },
  data_strategy: {
    badgeBackground: "#A082FF",
    badgeText: "#FFFFFF",
    metaColor: "#EADFFF",
    styles: createStyles("#2A2352", "#322861", "rgba(160,130,255,0.48)", "rgba(225,255,130,0.18)")
  },
  developer_guide: {
    badgeBackground: "#FFFFFF",
    badgeText: "#141020",
    metaColor: "#DCE8FF",
    styles: createStyles("#1C2A46", "#1F3053", "rgba(160,130,255,0.30)", "rgba(225,255,130,0.20)")
  },
  google_chrome_vs_tracking: {
    badgeBackground: "#A082FF",
    badgeText: "#FFFFFF",
    metaColor: "#E8E1FF",
    styles: createStyles("#2A204C", "#3A2E68", "rgba(160,130,255,0.52)", "rgba(255,255,255,0.18)")
  },
  hardal_setup: {
    badgeBackground: "#E1FF82",
    badgeText: "#141020",
    metaColor: "#E5F6BE",
    styles: createStyles("#223328", "#2B4031", "rgba(225,255,130,0.40)", "rgba(160,130,255,0.20)")
  },
  meta_signals_gateway: {
    badgeBackground: "#A082FF",
    badgeText: "#FFFFFF",
    metaColor: "#E9E0FF",
    styles: createStyles("#2B2352", "#3B2A70", "rgba(160,130,255,0.54)", "rgba(225,255,130,0.16)")
  },
  privacy_first_marketing: {
    badgeBackground: "#FFFFFF",
    badgeText: "#141020",
    metaColor: "#EFEAFF",
    styles: createStyles("#241A3E", "#312653", "rgba(160,130,255,0.36)", "rgba(225,255,130,0.22)")
  },
  privacy_sandbox: {
    badgeBackground: "#E1FF82",
    badgeText: "#141020",
    metaColor: "#E8FDB8",
    styles: createStyles("#1F2638", "#27324A", "rgba(225,255,130,0.34)", "rgba(160,130,255,0.24)")
  },
  server_side_gtm_deep_dive: {
    badgeBackground: "#A082FF",
    badgeText: "#FFFFFF",
    metaColor: "#E3D9FF",
    styles: createStyles("#251E45", "#2E2556", "rgba(160,130,255,0.42)", "rgba(225,255,130,0.17)")
  },
  server_side_gtm_setup: {
    badgeBackground: "#FFFFFF",
    badgeText: "#141020",
    metaColor: "#E2EEFF",
    styles: createStyles("#1C2942", "#203253", "rgba(160,130,255,0.30)", "rgba(225,255,130,0.20)")
  },
  server_side_tagging: {
    badgeBackground: "#E1FF82",
    badgeText: "#141020",
    metaColor: "#DFF3BD",
    styles: createStyles("#1E2F36", "#253C44", "rgba(225,255,130,0.36)", "rgba(160,130,255,0.20)")
  },
  session_calculation: {
    badgeBackground: "#A082FF",
    badgeText: "#FFFFFF",
    metaColor: "#ECE3FF",
    styles: createStyles("#2A224D", "#352B60", "rgba(160,130,255,0.46)", "rgba(255,255,255,0.16)")
  },
  product: {
    badgeBackground: "#E1FF82",
    badgeText: "#141020",
    metaColor: "#DCCFFF",
    styles: createStyles("#1D1633", "#2A2350", "rgba(160,130,255,0.42)", "rgba(225,255,130,0.26)")
  },
  marketing: {
    badgeBackground: "#A082FF",
    badgeText: "#FFFFFF",
    metaColor: "#E9E2FF",
    styles: createStyles("#2B2352", "#322861", "rgba(160,130,255,0.50)", "rgba(225,255,130,0.22)")
  },
  engineering: {
    badgeBackground: "#E1FF82",
    badgeText: "#141020",
    metaColor: "#DCE8FF",
    styles: createStyles("#1C2A46", "#1F3053", "rgba(160,130,255,0.30)", "rgba(225,255,130,0.24)")
  }
};

const FALLBACK_THEME = CATEGORY_THEMES.product;

function hashString(value: string): number {
  let hash = 0;
  for (let index = 0; index < value.length; index += 1) {
    hash = (hash * 31 + value.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function normalizeCategory(value: string): string {
  return value
    .toLowerCase()
    .replace(/[.…]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function mapCategoryToThemeKey(category: string): string {
  const normalized = normalizeCategory(category);

  if (normalized === "all posts") return "all_posts";
  if (normalized.startsWith("data import")) return "data_import";
  if (normalized.startsWith("data strategy")) return "data_strategy";
  if (normalized.startsWith("developer guide")) return "developer_guide";
  if (normalized.startsWith("google chrome vs")) return "google_chrome_vs_tracking";
  if (normalized.startsWith("hardal setup")) return "hardal_setup";
  if (normalized.startsWith("meta signals gateway")) return "meta_signals_gateway";
  if (normalized.startsWith("privacy first market")) return "privacy_first_marketing";
  if (normalized.startsWith("privacy sandbox")) return "privacy_sandbox";
  if (normalized.startsWith("server-side gtm de")) return "server_side_gtm_deep_dive";
  if (normalized.startsWith("server-side gtm se")) return "server_side_gtm_setup";
  if (normalized.startsWith("server-side tagging")) return "server_side_tagging";
  if (normalized.startsWith("session calculation")) return "session_calculation";

  return normalized;
}

function resolveTheme(category: string, seed: string) {
  const themeKey = mapCategoryToThemeKey(category);
  const baseTheme = CATEGORY_THEMES[themeKey] ?? FALLBACK_THEME;
  const variantIndex = hashString(seed) % baseTheme.styles.length;
  return {
    ...baseTheme,
    variant: baseTheme.styles[variantIndex]
  };
}

function HardalWordmark() {
  return (
    <svg width="220" height="47" viewBox="0 0 580 124" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path
        d="M109.194 31.9934C111.125 30.0565 114.291 30.0555 116.221 31.9934L116.259 31.9555C125.948 41.7248 125.948 57.543 116.259 67.2735L67.0334 116.703C57.3045 126.433 41.5521 126.432 31.8615 116.703C29.9313 114.765 29.9317 111.584 31.8615 109.645L109.194 31.9934Z"
        fill="white"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M474.228 111.757H454.772V104.241C450.333 109.666 443.5 113.308 434.352 113.308C414.047 113.308 402.546 96.024 402.546 75.0992C402.546 54.3296 414.086 37.008 434.352 37.0075C443.538 37.0075 450.333 40.6499 454.772 45.9192V11.6268H474.228V111.757ZM438.792 53.7488C427.945 53.7488 422.115 62.5444 422.115 75.0992C422.115 87.6543 427.945 96.4497 438.792 96.4497C448.095 96.4494 455.044 89.6305 455.044 77.1919V73.1617C455.044 60.6072 448.095 53.7868 438.792 53.7866V53.7488Z"
        fill="white"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M313.681 37.0075C332.172 37.0075 343.289 45.5323 343.289 62.5432V92.5368C343.289 96.4502 344.95 97.6883 349.389 97.146V111.795C336.882 113.616 329.393 111.098 326.189 104.975C321.48 110.129 314.107 113.074 304.495 113.074C290.173 113.074 279.637 104.432 279.637 91.4507L279.674 91.4129C279.674 76.7653 291.332 70.6435 306.078 67.9698L324.297 64.4808V63.3568C324.297 57.0798 321.093 53.166 313.025 53.166C305.807 53.1661 302.061 56.3843 300.363 62.933L281.872 59.5991C285.192 47.0442 296.311 37.0077 313.681 37.0075ZM309.976 81.1047C303.568 82.3447 298.859 84.4376 298.859 90.3268C298.859 95.3644 302.605 98.2699 308.434 98.2699C316.617 98.2693 324.259 93.9314 324.259 85.7177V78.1985L324.297 78.1606L309.976 81.1047Z"
        fill="white"
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M516.578 37.0075C535.067 37.0078 546.185 45.5327 546.185 62.5432V92.5368C546.185 96.4503 547.846 97.6885 552.285 97.146V111.795C539.778 113.616 532.286 111.098 529.082 104.975C524.373 110.128 517.001 113.073 507.391 113.074C493.069 113.074 482.529 104.432 482.529 91.4507L482.567 91.4129C482.567 76.7659 494.225 70.6437 508.97 67.9698L527.193 64.4808V63.3568C527.193 57.0801 523.988 53.1665 515.922 53.166C508.703 53.166 504.957 56.3842 503.259 62.933L484.768 59.5991C488.088 47.0441 499.206 37.0075 516.578 37.0075ZM512.872 81.1047C506.464 82.3447 501.755 84.4375 501.755 90.3268C501.755 95.3643 505.497 98.2698 511.326 98.2699C519.51 98.2699 527.151 93.9319 527.152 85.7177V78.1985L527.193 78.1606L512.872 81.1047Z"
        fill="white"
      />
      <path
        d="M205.866 51.5009H250.067V11.6268H270.487V111.757H250.067V69.211H205.866V111.757H185.291V11.6268H205.866V51.5009Z"
        fill="white"
      />
      <path
        d="M396.56 37.9762C398.49 37.9762 399.882 38.1324 401.272 38.2487V57.3513C399.033 57.0801 397.372 56.9237 395.018 56.9237C384.866 56.9237 377.104 63.2021 377.104 74.5164V111.757H357.652V38.4038H377.104V48.7082C380.308 42.2765 387.528 37.9767 396.56 37.9762Z"
        fill="white"
      />
      <path d="M580 111.757H560.544V11.6268H580V111.757Z" fill="white" />
      <path
        d="M56.4517 7.2977C66.1809 -2.43249 81.9369 -2.43264 91.6274 7.2977C93.5573 9.23587 93.557 12.4168 91.6274 14.3552L14.2945 92.007C12.3641 93.9447 9.19788 93.9448 7.26762 92.007C-2.42262 82.2377 -2.42246 66.4198 7.26762 56.6891L56.4517 7.2977Z"
        fill="white"
      />
    </svg>
  );
}

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const post = sanitizeMeta({
    title: searchParams.get("title") ?? undefined,
    author: searchParams.get("author") ?? undefined,
    category: searchParams.get("category") ?? undefined,
    date: searchParams.get("date") ?? undefined
  });
  const displayTitle = truncateWithEllipsis(post.title, 60);
  const theme = resolveTheme(post.category, `${post.category}|${post.title}|${post.date}`);

  const filename = `${toSlug(post.title)}.png`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: theme.variant.background,
          color: "#ffffff",
          padding: "48px",
          position: "relative",
          fontFamily: "Verdana"
        }}
      >
        <div
          style={{
            position: "absolute",
            right: "-120px",
            top: "-120px",
            width: "440px",
            height: "440px",
            background: theme.variant.glowTopRight
          }}
        />
        <div
          style={{
            position: "absolute",
            left: "-110px",
            bottom: "-160px",
            width: "460px",
            height: "460px",
            background: theme.variant.glowBottomLeft
          }}
        />

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center"
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: "14px",
              maxWidth: "62%"
            }}
          >
            <HardalWordmark />
          </div>

          <span
            style={{
              display: "flex",
              alignItems: "center",
              padding: "10px 18px",
              background: theme.badgeBackground,
              borderRadius: "999px",
              color: theme.badgeText,
              fontSize: 24,
              fontWeight: 700,
              maxWidth: "44%"
            }}
          >
            {post.category}
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "26px" }}>
          <h1
            style={{
              margin: 0,
              fontSize: 62,
              lineHeight: 1.08,
              letterSpacing: "-0.02em",
              fontWeight: 700,
              maxWidth: "94%"
            }}
          >
            {displayTitle}
          </h1>

          <div style={{ display: "flex", fontSize: 27, gap: "24px", color: theme.metaColor }}>
            <span style={{ fontWeight: 700 }}>By {post.author}</span>
            <span style={{ color: "#ffffff" }}>{post.date}</span>
          </div>
        </div>
      </div>
    ),
    {
      width: WIDTH,
      height: HEIGHT,
      headers: searchParams.get("download")
        ? {
            "Content-Disposition": `attachment; filename="${filename}"`
          }
        : undefined
    }
  );
}

"use client";

import Link from "next/link";
import { BRAND } from "@/lib/brand";

const company = [
  { href: "#hero", label: "About" },
  { href: "#app", label: "Careers" },
] as const;

const support = [
  { href: "mailto:hello@thalatha.app", label: "Contact" },
  { href: "#", label: "Privacy" },
  { href: "#", label: "Terms" },
] as const;

const bottomLinks = [
  { href: "#app", label: "App" },
  { href: "#", label: "Cookie Policy" },
  { href: "#", label: "GDPR" },
  { href: "#", label: "Accessibility" },
] as const;

function AppStoreBadge({ variant }: { variant: "apple" | "google" }) {
  if (variant === "apple") {
    return (
      <svg width="108" height="32" viewBox="0 0 108 32" aria-hidden>
        <rect
          width="108"
          height="32"
          rx="6"
          fill="rgba(255,255,255,0.06)"
          stroke="rgba(139,92,246,0.25)"
        />
        <path
          fill="var(--t-text-1)"
          d="M14 10.2c-.9 0-1.6.5-2 .5s-1.1-.5-2-.5c-1.7 0-3.1 1.4-3.1 3.1 0 2.2 2 3.3 2 3.3s.6 1 1.4 1 2-.9 2.4-.9 1.5.9 2.4.9 1.4-1 1.9-2c-3.5-1.7-2.9-5.1-1.4-6.4-.6-.9-1.6-1.4-2.6-1.4zm-1.2-2.8c.8-1 1.3-2.3 1.2-3.6-1.1 0-2.4.7-3.2 1.7-.7.8-1.4 2.1-1.2 3.4 1.2.1 2.4-.6 3.2-1.5z"
        />
        <text
          x="28"
          y="13"
          fill="var(--t-text-3)"
          fontSize="7"
          fontFamily="var(--font-body)"
        >
          Download on the
        </text>
        <text
          x="28"
          y="23"
          fill="var(--t-text-1)"
          fontSize="11"
          fontWeight="600"
          fontFamily="var(--font-body)"
        >
          App Store
        </text>
      </svg>
    );
  }
  return (
    <svg width="118" height="32" viewBox="0 0 118 32" aria-hidden>
      <rect
        width="118"
        height="32"
        rx="6"
        fill="rgba(255,255,255,0.06)"
        stroke="rgba(139,92,246,0.25)"
      />
      <path
        fill="var(--t-glow)"
        d="M10.5 9.5 L10.5 22.5 L18.5 16 Z"
      />
      <text
        x="26"
        y="13"
        fill="var(--t-text-3)"
        fontSize="7"
        fontFamily="var(--font-body)"
      >
        GET IT ON
      </text>
      <text
        x="26"
        y="23"
        fill="var(--t-text-1)"
        fontSize="11"
        fontWeight="600"
        fontFamily="var(--font-body)"
      >
        Google Play
      </text>
    </svg>
  );
}

export default function Footer() {
  return (
    <footer
      style={{
        position: "relative",
        background: "#06040F",
        padding: "clamp(72px, 10vw, 120px) var(--t-gutter) 32px",
      }}
    >
      <div
        aria-hidden
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 1,
          background:
            "linear-gradient(90deg, transparent 0%, #5B3FBF 50%, transparent 100%)",
        }}
      />

      <div
        style={{
          maxWidth: "var(--t-max)",
          margin: "0 auto",
          display: "grid",
          gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
          gap: "clamp(28px, 5vw, 48px)",
        }}
        className="footer09-grid"
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <span
            style={{
              fontFamily: "var(--font-logo)",
              fontWeight: 700,
              fontSize: "1.25rem",
              color: "var(--t-text-1)",
            }}
          >
            {BRAND.name}
          </span>
          <p
            style={{
              margin: 0,
              fontFamily: "var(--font-body)",
              fontSize: 14,
              lineHeight: 1.55,
              color: "var(--t-text-2)",
              maxWidth: 280,
            }}
          >
            {BRAND.tagline}
          </p>
          <p
            style={{
              margin: 0,
              fontFamily: "var(--font-body)",
              fontSize: 13,
              color: "var(--t-text-3)",
            }}
          >
            Made in Kuwait 🇰🇼
          </p>
        </div>

        <div>
          <p
            style={{
              margin: "0 0 14px",
              fontFamily: "var(--font-body)",
              fontSize: 12,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "var(--t-text-3)",
            }}
          >
            Company
          </p>
          <ul
            style={{
              listStyle: "none",
              margin: 0,
              padding: 0,
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            {company.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 14,
                    color: "var(--t-text-2)",
                  }}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p
            style={{
              margin: "0 0 14px",
              fontFamily: "var(--font-body)",
              fontSize: 12,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "var(--t-text-3)",
            }}
          >
            Support
          </p>
          <ul
            style={{
              listStyle: "none",
              margin: 0,
              padding: 0,
              display: "flex",
              flexDirection: "column",
              gap: 10,
            }}
          >
            {support.map((l) => (
              <li key={l.label}>
                <Link
                  href={l.href}
                  style={{
                    fontFamily: "var(--font-body)",
                    fontSize: 14,
                    color: "var(--t-text-2)",
                  }}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p
            style={{
              margin: "0 0 14px",
              fontFamily: "var(--font-body)",
              fontSize: 12,
              letterSpacing: "0.14em",
              textTransform: "uppercase",
              color: "var(--t-text-3)",
            }}
          >
            Stay connected
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
            <Link href="#app" aria-label="Download on the App Store">
              <AppStoreBadge variant="apple" />
            </Link>
            <Link href="#app" aria-label="Get it on Google Play">
              <AppStoreBadge variant="google" />
            </Link>
          </div>
        </div>
      </div>

      <div
        style={{
          maxWidth: "var(--t-max)",
          margin: "48px auto 0",
          paddingTop: 24,
          borderTop: "1px solid rgba(139,92,246,0.12)",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
        }}
      >
        <p
          style={{
            margin: 0,
            fontFamily: "var(--font-body)",
            fontSize: 12,
            color: "var(--t-text-3)",
          }}
        >
          © 2026 {BRAND.name}. All rights reserved.{" "}
          <Link
            href="https://nizek.com"
            style={{ color: "var(--t-pale)" }}
            target="_blank"
            rel="noopener noreferrer"
          >
            Powered by Nizek.com
          </Link>
        </p>
        <nav
          aria-label="Legal"
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: "6px 18px",
          }}
        >
          {bottomLinks.map((l) => (
            <Link
              key={l.label}
              href={l.href}
              style={{
                fontFamily: "var(--font-body)",
                fontSize: 12,
                color: "var(--t-text-3)",
              }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>

      <style jsx global>{`
        @media (max-width: 900px) {
          .footer09-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
          }
        }
        @media (max-width: 520px) {
          .footer09-grid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </footer>
  );
}

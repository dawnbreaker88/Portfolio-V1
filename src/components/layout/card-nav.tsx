"use client";

import React, {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useCallback,
} from "react";
import { ArrowUpRight } from "lucide-react";
import "./CardNav.css";

export interface CardNavLinkItem {
  label: string;
  href?: string;
  ariaLabel?: string;
  external?: boolean;
  onClick?: (event: React.MouseEvent) => void;
}

export interface CardNavItem {
  label: string;
  description?: string;
  bgColor?: string;
  textColor?: string;
  links: CardNavLinkItem[];
}

export interface CardNavCta {
  label: string;
  href?: string;
  onClick?: (event: React.MouseEvent) => void;
}

export type CardNavTheme = "dark" | "light";
export type CardNavSurface = "glass" | "solid" | "clear";
export type CardNavOpenOn = "click" | "hover";
export type CardNavEffect = "rise" | "unfold" | "fade";
export type CardNavAlign = "center" | "split";

export interface CardNavProps {
  items: CardNavItem[];
  logo?: React.ReactNode | string;
  logoAlt?: string;
  logoHref?: string;
  cta?: CardNavCta;
  centerContent?: React.ReactNode;
  rightUtilities?: React.ReactNode;
  align?: CardNavAlign;
  theme?: CardNavTheme;
  surface?: CardNavSurface;
  openOn?: CardNavOpenOn;
  cardEffect?: CardNavEffect;
  stagger?: number;
  bounce?: number;
  speed?: number;
  cardHeight?: number;
  maxWidth?: number;
  barHeight?: number;
  accentColor?: string;
  menuLabel?: boolean;
  intro?: boolean;
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  linkComponent?: React.ElementType;
  onLinkClick?: (
    link: CardNavLinkItem,
    item: CardNavItem,
    event: React.MouseEvent
  ) => void;
  ariaLabel?: string;
  className?: string;
  style?: React.CSSProperties;
}

const THEMES: Record<CardNavTheme, Record<string, string>> = {
  dark: {
    "--cn-panel": "rgba(18, 18, 22, 0.56)",
    "--cn-panel-fallback": "rgba(18, 18, 22, 0.92)",
    "--cn-solid": "#111113",
    "--cn-edge": "rgba(255, 255, 255, 0.08)",
    "--cn-highlight": "rgba(255, 255, 255, 0.1)",
    "--cn-sheen":
      "linear-gradient(135deg, rgba(255, 255, 255, 0.07) 0%, rgba(255, 255, 255, 0.015) 45%, transparent 70%)",
    "--cn-shadow":
      "0 16px 40px -16px rgba(0, 0, 0, 0.65), 0 4px 12px -4px rgba(0, 0, 0, 0.35)",
    "--cn-text": "#fafafa",
    "--cn-muted": "rgba(250, 250, 250, 0.65)",
    "--cn-hover": "rgba(255, 255, 255, 0.09)",
    "--cn-ring": "rgba(250, 250, 250, 0.5)",
    "--cn-tile":
      "linear-gradient(180deg, rgba(34, 34, 40, 0.72) 0%, rgba(22, 22, 26, 0.8) 100%)",
    "--cn-tile-rim":
      "inset 0 0 0 1px rgba(255, 255, 255, 0.09), inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 6px 18px -6px rgba(0, 0, 0, 0.42)",
    "--cn-cta": "linear-gradient(180deg, #ffffff 0%, #ebebef 100%)",
    "--cn-cta-ink": "#09090b",
    "--cn-cta-shadow":
      "inset 0 1px 0 rgba(255, 255, 255, 0.9), 0 6px 16px -6px rgba(0, 0, 0, 0.5)",
    "--cn-cta-hover": "brightness(0.94)",
  },
  light: {
    "--cn-panel": "rgba(255, 255, 255, 0.58)",
    "--cn-panel-fallback": "rgba(250, 250, 252, 0.94)",
    "--cn-solid": "#fafafa",
    "--cn-edge": "rgba(9, 9, 11, 0.07)",
    "--cn-highlight": "rgba(255, 255, 255, 0.65)",
    "--cn-sheen":
      "linear-gradient(135deg, rgba(255, 255, 255, 0.28) 0%, rgba(255, 255, 255, 0.04) 45%, transparent 70%)",
    "--cn-shadow":
      "0 16px 40px -18px rgba(9, 9, 11, 0.14), 0 4px 14px -6px rgba(9, 9, 11, 0.08)",
    "--cn-text": "#09090b",
    "--cn-muted": "rgba(9, 9, 11, 0.62)",
    "--cn-hover": "rgba(9, 9, 11, 0.06)",
    "--cn-ring": "rgba(9, 9, 11, 0.45)",
    "--cn-tile":
      "linear-gradient(180deg, rgba(255, 255, 255, 0.78) 0%, rgba(246, 246, 249, 0.72) 100%)",
    "--cn-tile-rim":
      "inset 0 0 0 1px rgba(9, 9, 11, 0.06), inset 0 1px 0 rgba(255, 255, 255, 0.95), 0 6px 16px -6px rgba(9, 9, 11, 0.09)",
    "--cn-cta": "linear-gradient(180deg, #27272a 0%, #09090b 100%)",
    "--cn-cta-ink": "#fafafa",
    "--cn-cta-shadow":
      "inset 0 1px 0 rgba(255, 255, 255, 0.14), 0 6px 14px -6px rgba(9, 9, 11, 0.4)",
    "--cn-cta-hover": "brightness(1.18)",
  },
};

const NARROW = 560;
const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

const easeOut = (t: number) => 1 - (1 - t) ** 3;

const contrastInk = (color: string) => {
  const hex = String(color || "")
    .trim()
    .replace("#", "");
  if (!/^([0-9a-f]{3}|[0-9a-f]{6})$/i.test(hex)) return null;
  const full =
    hex.length === 3
      ? hex
          .split("")
          .map((c) => c + c)
          .join("")
      : hex;
  const channel = (index: number) => {
    const value = parseInt(full.slice(index, index + 2), 16) / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  const luminance =
    0.2126 * channel(0) + 0.7152 * channel(2) + 0.0722 * channel(4);
  return luminance > 0.36 ? "#09090b" : "#ffffff";
};

export function CardNav({
  logo,
  logoAlt = "Logo",
  logoHref = "/",
  items,
  cta,
  centerContent,
  rightUtilities,
  align = "center",
  theme = "dark",
  surface = "glass",
  openOn = "click",
  cardEffect = "rise",
  stagger = 0.1,
  bounce = 0.16,
  speed = 1.05,
  cardHeight = 164,
  maxWidth = 720,
  barHeight = 54,
  accentColor,
  menuLabel = true,
  intro = true,
  defaultOpen = false,
  open: openProp,
  onOpenChange,
  linkComponent: LinkComponent = "a",
  onLinkClick,
  ariaLabel = "Main navigation",
  className = "",
  style,
}: CardNavProps) {
  const contentId = useId();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLElement | null>(null);
  const contentRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLButtonElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const engineRef = useRef<{ wake: () => void; refresh: () => void } | null>(
    null
  );
  const leaveRef = useRef<number>(0);
  const barRef = useRef<HTMLDivElement | null>(null);
  const introRef = useRef(intro);
  const [openState, setOpenState] = useState(defaultOpen);
  const [narrow, setNarrow] = useState(false);

  const controlled = openProp !== undefined;
  const hasCta = Boolean(cta);
  const open = controlled ? Boolean(openProp) : openState;

  const settingsRef = useRef({
    open,
    cardEffect,
    stagger: clamp(stagger, 0, 0.3),
    bounce: clamp(bounce, 0, 1),
    speed: clamp(speed, 0.2, 3),
  });

  useEffect(() => {
    settingsRef.current = {
      open,
      cardEffect,
      stagger: clamp(stagger, 0, 0.3),
      bounce: clamp(bounce, 0, 1),
      speed: clamp(speed, 0.2, 3),
    };
  });

  const setOpen = useCallback(
    (next: boolean) => {
      if (next === open) return;
      if (!controlled) setOpenState(next);
      onOpenChange?.(next);
    },
    [controlled, onOpenChange, open]
  );

  const setOpenRef = useRef(setOpen);
  useEffect(() => {
    setOpenRef.current = setOpen;
  }, [setOpen]);

  const palette = THEMES[theme] ?? THEMES.dark;
  const vars: Record<string, string> = {
    ...palette,
    "--cn-max": `${maxWidth}px`,
    "--cn-bar": `${barHeight}px`,
    "--cn-inset": "7px",
    "--cn-gap": "7px",
    "--cn-radius": "16px",
    "--cn-logo": "24px",
    "--cn-card": `${cardHeight}px`,
  };
  if (surface === "glass") {
    vars["--cn-blur"] = "blur(16px) saturate(180%)";
  }
  if (surface === "solid") {
    vars["--cn-panel"] = palette["--cn-solid"];
    vars["--cn-panel-fallback"] = palette["--cn-solid"];
    vars["--cn-sheen"] = "none";
    vars["--cn-blur"] = "none";
  }
  if (surface === "clear") {
    vars["--cn-panel"] = "transparent";
    vars["--cn-panel-fallback"] = "transparent";
    vars["--cn-edge"] = "transparent";
    vars["--cn-highlight"] = "transparent";
    vars["--cn-sheen"] = "none";
    vars["--cn-shadow"] = "none";
    vars["--cn-blur"] = "none";
  }
  if (accentColor) {
    vars["--cn-cta"] = accentColor;
    vars["--cn-cta-ink"] = contrastInk(accentColor) || "#ffffff";
    vars["--cn-cta-shadow"] =
      "inset 0 1px 0 rgba(255, 255, 255, 0.22), 0 6px 16px -6px rgba(0, 0, 0, 0.45)";
    vars["--cn-cta-hover"] = "brightness(1.08)";
  }

  useEffect(() => {
    const panel = panelRef.current;
    const content = contentRef.current;
    if (!panel || !content) return undefined;
    const reduce =
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    const state = {
      p: settingsRef.current.open ? 1 : 0,
      v: 0,
      height: content.offsetHeight,
      bar: barHeight,
    };
    let raf = 0;
    let last = 0;

    const render = () => {
      const s = settingsRef.current;
      state.bar =
        parseFloat(getComputedStyle(panel).getPropertyValue("--cn-bar")) ||
        barHeight;
      panel.style.height = `${
        state.bar + Math.max(0, state.p) * state.height
      }px`;
      content.style.visibility =
        state.p > 0.001 || s.open ? "visible" : "hidden";

      const cards = cardRefs.current.filter(
        (el): el is HTMLDivElement => el !== null
      );
      const count = cards.length;
      const lag = count > 1 ? Math.min(s.stagger, 0.7 / (count - 1)) : 0;
      const span = 1 - lag * (count - 1);
      cards.forEach((card, index) => {
        const local = clamp(
          (state.p - index * lag) / Math.max(span, 0.05),
          0,
          1
        );
        const e = easeOut(local);
        if (s.cardEffect === "unfold") {
          card.style.transform = `translateY(${(1 - e) * -10}px) rotateX(${
            (1 - e) * -72
          }deg)`;
          card.style.opacity = `${clamp(local * 1.8, 0, 1)}`;
          card.style.filter = "";
        } else if (s.cardEffect === "fade") {
          card.style.transform = `translateY(${(1 - e) * 6}px)`;
          card.style.opacity = `${e}`;
          card.style.filter = e < 0.999 ? `blur(${(1 - e) * 6}px)` : "";
        } else {
          card.style.transform = `translateY(${(1 - e) * 24}px) scale(${
            0.97 + 0.03 * e
          })`;
          card.style.opacity = `${e}`;
          card.style.filter = "";
        }
      });
    };

    const tick = (now: number) => {
      raf = 0;
      const s = settingsRef.current;
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
      last = now;
      const target = s.open ? 1 : 0;
      if (reduce) {
        state.p = target;
        state.v = 0;
      } else {
        const k = 160 * s.speed * s.speed;
        const zeta = s.open ? 1 - 0.68 * s.bounce : 1;
        const steps = Math.ceil(dt / (1 / 240));
        const h = dt / steps;
        for (let i = 0; i < steps; i++) {
          state.v +=
            (-k * (state.p - target) - 2 * zeta * Math.sqrt(k) * state.v) * h;
          state.p += state.v * h;
        }
      }
      const done =
        Math.abs(state.p - target) < 0.0005 && Math.abs(state.v) < 0.002;
      if (done) {
        state.p = target;
        state.v = 0;
      }
      render();
      if (!done) raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (!raf) {
        last = 0;
        raf = requestAnimationFrame(tick);
      }
    };

    engineRef.current = {
      wake,
      refresh: () => {
        state.height = content.offsetHeight;
        render();
      },
    };

    render();
    const observer = new ResizeObserver(() => {
      state.height = content.offsetHeight;
      render();
    });
    observer.observe(content);

    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      engineRef.current = null;
    };
  }, [items.length, hasCta, narrow, barHeight]);

  useEffect(() => {
    engineRef.current?.refresh();
    engineRef.current?.wake();
  }, [open]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;
    const measure = () => setNarrow(root.offsetWidth < NARROW);
    const frameId = requestAnimationFrame(measure);
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target;
      if (target instanceof Node && rootRef.current?.contains(target)) return;
      setOpenRef.current(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpenRef.current(false);
      menuRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => () => window.clearTimeout(leaveRef.current), []);

  useLayoutEffect(() => {
    const panel = panelRef.current;
    const bar = barRef.current;
    if (!panel || !bar || !introRef.current) return;
    introRef.current = false;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    const width = panel.offsetWidth;
    const height = panel.offsetHeight;
    const radius = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 16;
    panel.animate(
      [
        {
          clipPath: `inset(0px ${Math.max(
            0,
            (width - height) / 2
          )}px round ${height / 2}px)`,
          opacity: 0,
        },
        { clipPath: `inset(0px 0px round ${radius}px)`, opacity: 1 },
      ],
      { duration: 720, easing: EASE_OUT, fill: "backwards" }
    );
    Array.from(bar.children).forEach((child, index) => {
      child.animate(
        [
          { opacity: 0, transform: "translateY(6px)" },
          { opacity: 1, transform: "translateY(0)" },
        ],
        {
          duration: 480,
          delay: 160 + index * 60,
          easing: EASE_OUT,
          fill: "backwards",
        }
      );
    });
  }, []);

  const hover = openOn === "hover";

  const onPointerEnter = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!hover || event.pointerType === "touch") return;
    window.clearTimeout(leaveRef.current);
    setOpen(true);
  };

  const onPointerLeave = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!hover || event.pointerType === "touch") return;
    window.clearTimeout(leaveRef.current);
    leaveRef.current = window.setTimeout(() => setOpenRef.current(false), 160);
  };

  const renderAnchor = (
    target: {
      href?: string;
      external?: boolean;
      ariaLabel?: string;
      onClick?: (event: React.MouseEvent) => void;
    },
    props: {
      className: string;
      tabIndex?: number;
      onClick: (event: React.MouseEvent) => void;
    },
    children: React.ReactNode
  ) => {
    if (!target.href) {
      return (
        <button
          type="button"
          className={props.className}
          tabIndex={props.tabIndex}
          aria-label={target.ariaLabel}
          onClick={props.onClick}
        >
          {children}
        </button>
      );
    }

    if (target.external) {
      return (
        <a
          href={target.href}
          target="_blank"
          rel="noopener noreferrer"
          className={props.className}
          tabIndex={props.tabIndex}
          aria-label={target.ariaLabel}
          onClick={props.onClick}
        >
          {children}
        </a>
      );
    }

    return (
      <LinkComponent
        href={target.href}
        className={props.className}
        tabIndex={props.tabIndex}
        aria-label={target.ariaLabel}
        onClick={props.onClick}
      >
        {children}
      </LinkComponent>
    );
  };

  const ctaButton = (target: CardNavCta, wide: boolean) =>
    renderAnchor(
      target,
      {
        className: wide ? "card-nav__cta card-nav__cta--wide" : "card-nav__cta",
        tabIndex: wide && !open ? -1 : undefined,
        onClick: (event) => {
          target.onClick?.(event);
          if (wide) setOpen(false);
        },
      },
      target.label
    );

  const menuButton = (
    <button
      ref={menuRef}
      type="button"
      className="card-nav__menu"
      data-icon-only={menuLabel ? undefined : ""}
      aria-expanded={open}
      aria-controls={contentId}
      aria-label={menuLabel ? undefined : open ? "Close menu" : "Open menu"}
      onClick={() => setOpen(!open)}
    >
      <span className="card-nav__burger" aria-hidden="true">
        <span className="card-nav__line card-nav__line--top" />
        <span className="card-nav__line card-nav__line--bottom" />
      </span>
      {menuLabel && (
        <span className="card-nav__menu-label">
          <span
            className="card-nav__word card-nav__word--open"
            aria-hidden={open}
          >
            Menu
          </span>
          <span
            className="card-nav__word card-nav__word--close"
            aria-hidden={!open}
          >
            Close
          </span>
        </span>
      )}
    </button>
  );

  return (
    <div
      ref={rootRef}
      className={["card-nav", className].filter(Boolean).join(" ")}
      data-open={open ? "" : undefined}
      data-narrow={narrow ? "" : undefined}
      data-align={align}
      style={{ ...vars, ...style } as React.CSSProperties}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <nav ref={panelRef} className="card-nav__panel" aria-label={ariaLabel}>
        <div ref={barRef} className="card-nav__bar">
          {align === "split" ? (
            <>
              {logo && (
                <LinkComponent
                  href={logoHref}
                  className="card-nav__logo"
                  aria-label={logoAlt}
                >
                  {logo}
                </LinkComponent>
              )}

              {centerContent && (
                <div className="card-nav__center">{centerContent}</div>
              )}

              <div className="card-nav__right">
                {rightUtilities}
                {cta && !narrow && ctaButton(cta, false)}
                {menuButton}
              </div>
            </>
          ) : (
            <>
              {menuButton}

              {logo && (
                <LinkComponent
                  href={logoHref}
                  className="card-nav__logo"
                  aria-label={logoAlt}
                >
                  {logo}
                </LinkComponent>
              )}

              {!narrow && (rightUtilities || cta) && (
                <div className="card-nav__right">
                  {rightUtilities}
                  {cta && ctaButton(cta, false)}
                </div>
              )}
            </>
          )}
        </div>

        <div
          ref={contentRef}
          id={contentId}
          className="card-nav__content"
          aria-hidden={!open}
        >
          <div className="card-nav__cards">
            {items.map((item, index) => (
              <div
                key={`${item.label}-${index}`}
                ref={(element) => {
                  cardRefs.current[index] = element;
                }}
                className="card-nav__card"
                data-tinted={item.bgColor ? "" : undefined}
                style={
                  item.bgColor
                    ? { background: item.bgColor, color: item.textColor }
                    : undefined
                }
              >
                <div className="card-nav__card-head">
                  <span className="card-nav__label">{item.label}</span>
                  {item.description && (
                    <p className="card-nav__description">{item.description}</p>
                  )}
                </div>
                <ul className="card-nav__links">
                  {item.links.map((link, linkIndex) => (
                    <li key={`${link.label}-${linkIndex}`}>
                      {renderAnchor(
                        link,
                        {
                          className: "card-nav__link",
                          tabIndex: open ? undefined : -1,
                          onClick: (event) => {
                            link.onClick?.(event);
                            onLinkClick?.(link, item, event);
                            setOpen(false);
                          },
                        },
                        <>
                          <span className="card-nav__arrow" aria-hidden="true">
                            <ArrowUpRight
                              className="card-nav__arrow-icon card-nav__arrow-icon--out"
                              size={13}
                              strokeWidth={2}
                            />
                            <ArrowUpRight
                              className="card-nav__arrow-icon card-nav__arrow-icon--in"
                              size={13}
                              strokeWidth={2}
                            />
                          </span>
                          <span>{link.label}</span>
                        </>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {narrow && (cta || (align !== "split" && rightUtilities)) && (
            <div
              ref={(element) => {
                cardRefs.current[items.length] = element;
              }}
              className="card-nav__narrow-footer"
            >
              {align !== "split" && rightUtilities && (
                <div className="card-nav__narrow-utilities">{rightUtilities}</div>
              )}
              {cta && ctaButton(cta, true)}
            </div>
          )}
        </div>
        <span className="card-nav__rim" />
      </nav>
    </div>
  );
}

export default CardNav;

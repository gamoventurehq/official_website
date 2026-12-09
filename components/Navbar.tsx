"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";
import { ArrowIcon } from "./ArrowIcon";
import { BrandMark } from "./BrandMark";

const navRoutes = [
  { href: "/capabilities", label: "Practice" },
  { href: "/work", label: "Work" },
  { href: "/about", label: "About" },
] as const;

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [instantMode, setInstantMode] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const pathname = usePathname();
  const headerRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const firstMobileLinkRef = useRef<HTMLAnchorElement>(null);
  const lastPathnameRef = useRef(pathname);

  useEffect(() => {
    const syncScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    syncScroll();
    window.addEventListener("scroll", syncScroll, { passive: true });
    return () => window.removeEventListener("scroll", syncScroll);
  }, [pathname]);

  const isCurrent = useCallback(
    (href: string) => pathname === href || pathname.startsWith(`${href}/`),
    [pathname],
  );

  const closeMenu = useCallback((options?: { restoreFocus?: boolean; instant?: boolean }) => {
    setInstantMode(Boolean(options?.instant));
    setMenuOpen(false);
    if (options?.restoreFocus) {
      triggerRef.current?.focus({ preventScroll: true });
    }
  }, []);

  const openMenu = useCallback((options?: { instant?: boolean }) => {
    setInstantMode(Boolean(options?.instant));
    setMenuOpen(true);
  }, []);

  useEffect(() => {
    if (lastPathnameRef.current !== pathname) {
      lastPathnameRef.current = pathname;
      const frame = window.requestAnimationFrame(() => {
        closeMenu({ instant: false });
      });
      return () => window.cancelAnimationFrame(frame);
    }
    return undefined;
  }, [pathname, closeMenu]);

  useEffect(() => {
    if (!menuOpen) return;

    let focusFrame = 0;
    if (instantMode) {
      focusFrame = window.requestAnimationFrame(() => {
        firstMobileLinkRef.current?.focus({ preventScroll: true });
      });
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu({ restoreFocus: true, instant: true });
      }
    };

    const onPointerDown = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        closeMenu({ restoreFocus: false });
      }
    };

    const onFocusIn = (event: FocusEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        closeMenu({ restoreFocus: false });
      }
    };

    const desktopMedia = window.matchMedia("(min-width: 761px)");
    const onDesktopMatch = (event: MediaQueryListEvent) => {
      if (event.matches) {
        closeMenu({ restoreFocus: false, instant: true });
      }
    };

    window.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("focusin", onFocusIn);
    desktopMedia.addEventListener("change", onDesktopMatch);

    return () => {
      window.cancelAnimationFrame(focusFrame);
      window.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("focusin", onFocusIn);
      desktopMedia.removeEventListener("change", onDesktopMatch);
    };
  }, [menuOpen, instantMode, closeMenu]);

  const handleToggleClick = (event: MouseEvent<HTMLButtonElement>) => {
    const isKeyboard = event.detail === 0;
    if (menuOpen) {
      closeMenu({ restoreFocus: isKeyboard, instant: isKeyboard });
    } else {
      openMenu({ instant: isKeyboard });
    }
  };

  return (
    <header
      ref={headerRef}
      className={`site-nav-wrap${scrolled ? " is-scrolled" : ""}${menuOpen ? " is-menu-open" : ""}`}
    >
      <nav className="site-nav page-shell" aria-label="Main navigation">
        <Link
          className="wordmark wordmark--icon"
          href="/"
          aria-label="Gamoventure home"
          onClick={menuOpen ? () => closeMenu() : undefined}
        >
          <BrandMark variant="nav" size={30} />
        </Link>

        <div className="desktop-nav-links">
          {navRoutes.map((route) => {
            const active = isCurrent(route.href);
            return (
              <Link
                key={route.href}
                href={route.href}
                aria-current={active ? "page" : undefined}
              >
                {route.label}
              </Link>
            );
          })}
        </div>

        <div className="nav-actions">
          <Link
            className="nav-contact"
            href="/contact"
            aria-current={pathname === "/contact" ? "page" : undefined}
            onClick={menuOpen ? () => closeMenu() : undefined}
          >
            Start a project <ArrowIcon />
          </Link>

          <button
            className={`nav-menu-trigger${menuOpen ? " is-open" : ""}`}
            ref={triggerRef}
            type="button"
            aria-expanded={menuOpen}
            aria-controls="mobile-nav-menu"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={handleToggleClick}
          >
            <span className="nav-menu-bars" aria-hidden="true">
              <i className="nav-menu-bar nav-menu-bar--top" />
              <i className="nav-menu-bar nav-menu-bar--bottom" />
            </span>
            <span className="nav-menu-label">{menuOpen ? "Close" : "Menu"}</span>
          </button>
        </div>
      </nav>

      <div
        id="mobile-nav-menu"
        className="nav-mobile-menu"
        data-open={menuOpen ? "true" : "false"}
        data-instant={instantMode ? "true" : "false"}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <div className="nav-mobile-menu-inner page-shell">
          {navRoutes.map((route, index) => {
            const active = isCurrent(route.href);
            return (
              <Link
                key={route.href}
                ref={index === 0 ? firstMobileLinkRef : undefined}
                href={route.href}
                className={`nav-mobile-link${active ? " is-active" : ""}`}
                aria-current={active ? "page" : undefined}
                onClick={() => closeMenu()}
              >
                <span>{route.label}</span>
              </Link>
            );
          })}
          <Link
            href="/contact"
            className={`nav-mobile-link nav-mobile-link--cta${pathname === "/contact" ? " is-active" : ""}`}
            aria-current={pathname === "/contact" ? "page" : undefined}
            onClick={() => closeMenu()}
          >
            <span>Start a project</span>
            <ArrowIcon />
          </Link>
        </div>
      </div>
    </header>
  );
}

---
name: "ExperimentLab"
description: "Minimal, precision-engineered light-mode SaaS design system for live feature-flag experimentation and conversion analytics."
---

## Overview

ExperimentLab embodies the quiet confidence of modern developer infrastructure tools—clean, spacious, and mathematically structured. Designed for product engineers, growth leads, and experimentation teams, the interface pairs crisp white surfaces and deep slate-ink typography with disciplined cobalt accents. Every element earns its place through clarity: generous breathing room around the primary value proposition, tabular numerical precision in live telemetry, and transparent state communication for asynchronous Flagsmith flag evaluation.

The visual style is **Minimalist SaaS**, grounded in high-key white surfaces, hairline structural borders, subtle radial atmosphere, and understated micro-interactions.

## Colors

The palette pairs a crisp white canvas (`surface-container-lowest`) and deep ink typography (`on-surface`) with a precision cobalt primary (`primary`) for primary calls to action and active experiment indicators. Semantic status tokens (`success`, `error`) are reserved strictly for Flagsmith SDK connection, flag evaluation, and conversion tracking states.

```yaml
colors:
  success: "#15803D"
  on-success: "#FFFFFF"
  success-container: "#DCFCE7"
  on-success-container: "#14532D"
  light:
    primary: "#004AC6"
    on-primary: "#FFFFFF"
    primary-container: "#2563EB"
    on-primary-container: "#EEEFFF"
    secondary: "#495C95"
    on-secondary: "#FFFFFF"
    secondary-container: "#ACBFFF"
    on-secondary-container: "#394C84"
    tertiary: "#943700"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#BC4800"
    on-tertiary-container: "#FFEDE6"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FAF8FF"
    on-background: "#191B23"
    surface: "#FAF8FF"
    surface-dim: "#D9D9E5"
    surface-bright: "#FAF8FF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F3FE"
    surface-container: "#EDEDF9"
    surface-container-high: "#E7E7F3"
    surface-container-highest: "#E1E2ED"
    on-surface: "#191B23"
    surface-variant: "#DFE1F4"
    on-surface-variant: "#434655"
    outline: "#737686"
    outline-variant: "#C3C6D7"
    inverse-surface: "#2E3039"
    inverse-on-surface: "#F0F0FB"
    inverse-primary: "#B4C5FF"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#B4C5FF"
    on-primary: "#002A78"
    primary-container: "#2563EB"
    on-primary-container: "#EEEFFF"
    secondary: "#B4C5FF"
    on-secondary: "#182D63"
    secondary-container: "#33467E"
    on-secondary-container: "#A4B6F5"
    tertiary: "#FFB596"
    on-tertiary: "#581E00"
    tertiary-container: "#BC4800"
    on-tertiary-container: "#FFEDE6"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#11131B"
    on-background: "#E1E2ED"
    surface: "#11131B"
    surface-dim: "#11131B"
    surface-bright: "#373942"
    surface-container-lowest: "#0C0E16"
    surface-container-low: "#191B23"
    surface-container: "#1D1F27"
    surface-container-high: "#282A32"
    surface-container-highest: "#32343D"
    on-surface: "#E1E2ED"
    surface-variant: "#434655"
    on-surface-variant: "#C3C6D7"
    outline: "#8D90A0"
    outline-variant: "#434655"
    inverse-surface: "#E1E2ED"
    inverse-on-surface: "#2E3039"
    inverse-primary: "#0053DB"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

A three-role technical type system: **Mulish** delivers clean geometric authority for display and section headings, **Instrument Sans** provides crisp neo-grotesque legibility for body copy and UI controls, and **Source Code Pro** renders flag keys, variation identifiers, and live telemetry values in tabular monospace.

```yaml
typography:
  display-lg:
    fontFamily: "Mulish"
    fontSize: 56px
    fontWeight: 700
    lineHeight: 62px
    letterSpacing: -1.2px
  display-lg-mobile:
    fontFamily: "Mulish"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.6px
  headline-lg:
    fontFamily: "Mulish"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.7px
  headline-lg-mobile:
    fontFamily: "Mulish"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.4px
  headline-md:
    fontFamily: "Mulish"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.3px
  title-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

A **Fixed-Max-Width Grid** (`1120px` container) on desktop with 12-column tracks and `24px` gutters, collapsing cleanly to a **Fluid Grid** single-column stack on mobile (`390px`) with `20px` horizontal page padding. A strict `4px`/`8px` spatial grid governs all internal component padding and vertical section rhythm.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 24px
```

## Elevation & Depth

Depth is achieved primarily through **low-contrast hairline outlines** (`outline-variant`) paired with subtle **tonal layering** (`surface-container-lowest` cards resting on `surface-container-low` section bands or pure white canvas). Interactive cards and the primary CTA may use ultra-diffused, low-opacity ambient shadows on hover, never heavy drop shadows. Subtle radial surface gradients may frame the hero region without overpowering typography contrast.

## Shapes

Clean, approachable precision: buttons and interactive controls use `8px` (`DEFAULT`) corners, data and experiment cards use `16px` (`lg`) corners, and status pills or variation badges use `full` (`9999px`) pill radii. Nested elements inside padded cards step down proportionally (`12px` or `8px`).

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, purposeful, and restrained. Button presses, focus rings, and state switches settle within `120ms` (`state-change`), while card reveals and state transitions between loading, active, and error panels decelerate smoothly over `240ms` (`surface-enter`). Only `transform`, `opacity`, and color properties animate; `prefers-reduced-motion` is respected globally.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 160ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Precise, transparent, and engineering-minded. State what is happening in the experiment without marketing fluff ("Waiting for Flagsmith SDK evaluation", not "Hang tight while we work magic!").
- **Capitalisation:** Sentence case for all headings, labels, navigation links, and buttons. Flag keys and event names appear in `snake_case` monospace (`hero_cta_copy`, `cta_clicked`).
- **Terminology:** Use "variation" for the assigned experiment branch, "exposure" for the initial flag evaluation event, and "conversion" for the tracked primary CTA click.
- **Loading & error states:** Always surface clear, actionable state feedback—skeletons or subtle loading indicators while awaiting Flagsmith evaluation, and an explicit fallback message with a retry action if the SDK fails to resolve.
- **Numbers & metrics:** All percentages, counts, and timestamps use `tabular-nums`. Never fabricate or simulate live Flagsmith results when the SDK is unconnected—label uninitialized or awaiting-data metrics honestly.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Alert** → `@components/alert.html` — `alert-info`
- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`

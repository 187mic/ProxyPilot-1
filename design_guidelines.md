# Design Guidelines: Professional Proxy Management Platform

## Design Approach

**Selected Approach:** Design System - Modern Dashboard Framework

**Justification:** This is a data-intensive utility application requiring clarity, efficiency, and professional credibility. Drawing inspiration from enterprise-grade proxy services (Oxylabs, Bright Data) combined with modern SaaS dashboards (Linear, Vercel, Stripe Dashboard).

**Core Principles:**
1. Data clarity over decoration
2. Instant status comprehension through color-coded indicators
3. Professional trust through clean, organized layouts
4. Efficient workflows with predictable patterns

---

## Typography System

**Font Families:**
- Primary: Inter (via Google Fonts CDN) - body text, UI elements, data tables
- Monospace: JetBrains Mono - proxy addresses, IP displays, technical data

**Type Scale:**
- Hero Stats: text-4xl (36px) font-bold - large metric displays
- Section Headers: text-2xl (24px) font-semibold - dashboard sections
- Card Titles: text-lg (18px) font-medium - component headers
- Body/Table Text: text-sm (14px) font-normal - data rows, descriptions
- Labels: text-xs (12px) font-medium uppercase tracking-wide - table headers, tags
- Technical Data: text-sm font-mono - IPs, ports, response times

---

## Layout System

**Spacing Primitives:** Use Tailwind units of **2, 4, 6, and 8** consistently
- Tight spacing: p-2, gap-2 (8px) - within components
- Standard spacing: p-4, gap-4 (16px) - between elements
- Section spacing: p-6, gap-6 (24px) - cards, containers
- Large spacing: p-8, gap-8 (32px) - major sections

**Grid Structure:**
- Dashboard: Sidebar (64px collapsed, 256px expanded) + Main content area
- Main content: max-w-screen-2xl mx-auto px-6
- Card grids: grid-cols-1 md:grid-cols-2 lg:grid-cols-4 for stat cards
- Table layout: Full-width with horizontal scroll on mobile

---

## Component Library

### Navigation
**Sidebar (Fixed Left):**
- Collapsed: 64px width, icon-only navigation
- Expanded: 256px width, icon + label
- Icons from Heroicons (outline style)
- Active state: Subtle accent indicator on left border
- Sections: Dashboard, Proxies, Analytics, Settings

**Top Bar:**
- Height: h-16 (64px)
- Content: Search bar (max-w-md), real-time status badge, user menu
- Search: Rounded input with icon prefix, placeholder "Search proxies..."

### Dashboard Cards

**Stat Cards (4-column grid on desktop):**
- Structure: Large number (text-4xl) + label (text-xs) + trend indicator
- Content: Total Proxies, Active Proxies, Success Rate, Avg Response Time
- Trend: Small arrow icon + percentage change
- Height: Consistent h-32 (128px)

**Status Indicators:**
- Active/Online: Green dot + "Active" label
- Checking: Yellow dot + "Checking" label
- Failed: Red dot + "Failed" label
- Implementation: Inline-flex items with w-2 h-2 rounded-full dot + ml-2 text

### Data Tables

**Proxy Table:**
- Fixed header with sticky positioning
- Columns: Status (dot), IP:Port (mono font), Type (badge), Country (flag + text), Speed (ms), Anonymity, Age, Actions
- Row height: h-12 (48px) for comfortable scanning
- Zebra striping: Subtle alternating row treatment
- Hover state: Slight elevation/highlight
- Bulk actions: Checkbox column, action bar appears on selection

**Table Controls:**
- Top bar: Filters (dropdowns), Sort (dropdown), Export button, Refresh button
- Pagination: Bottom right, showing "1-50 of 1,234 proxies"
- Items per page: Dropdown (25, 50, 100, 200)

### Filtering System

**Filter Bar (Horizontal):**
- Type filter: Multi-select badges (HTTP, HTTPS, SOCKS4, SOCKS5)
- Country filter: Searchable dropdown with flags
- Speed filter: Slider with min/max values (0-2000ms)
- Anonymity filter: Dropdown (Elite, Anonymous, Transparent)
- Quick filters: "Active Only", "Fast (<500ms)", "Last 24h"

### Analytics Section

**Charts Container:**
- 2-column grid on desktop: grid-cols-1 lg:grid-cols-2
- Chart cards: p-6, min-h-[400px]
- Charts: Line chart (success rate over time), Bar chart (proxies by country), Donut chart (type distribution)

**Geographic Map:**
- Full-width card
- Interactive world map with heat zones showing proxy density
- Tooltip on hover: Country name + proxy count

### Action Buttons

**Primary Actions:**
- "Check All Proxies": Prominent, full corners rounded-lg
- "Export": Secondary style, icon prefix
- "Add Manual": Outlined style

**In-table Actions:**
- Icon buttons: Copy, Test, Remove
- Size: w-8 h-8, minimal padding
- Icons only, tooltip on hover

### Modals & Overlays

**Export Modal:**
- Centered overlay with backdrop blur
- Format selection: Radio buttons (TXT, JSON, CSV)
- Options: Checkboxes for "Active only", "Include metadata"
- Actions: Cancel (secondary) + Export (primary)

**Proxy Detail Slide-over:**
- Right-side panel: w-96 (384px)
- Content: Full proxy details, test history, performance graph
- Close: X button top-right

### Status & Feedback

**Toast Notifications:**
- Position: Top-right, stack vertically
- Types: Success (green accent), Error (red accent), Info (blue accent)
- Content: Icon + message + auto-dismiss
- Animation: Slide in from right

**Progress Indicators:**
- Checking proxies: Linear progress bar below top bar
- Loading states: Skeleton screens matching table structure

### Empty States

**No Proxies Found:**
- Centered content with icon (large, outlined Heroicons)
- Heading: "No proxies match your filters"
- Action: "Clear Filters" button

---

## Animations

**Minimal Motion:**
- Table row hover: transition-colors duration-150
- Card hover: transition-shadow duration-200
- Modal entry: fade + slide, duration-300
- Status dot pulse: animate-pulse for "Checking" state only
- NO scroll-triggered animations
- NO parallax effects

---

## Images

**Dashboard Hero/Header:**
No large hero image. This is a utility application - lead directly with stats and data.

**Empty State Illustrations:**
Use simple line illustrations or large icons for empty states (e.g., empty proxy list).

**Favicon/Logo:**
Simple geometric icon representing network/proxy concept (interconnected nodes or shield with network lines).

---

## Accessibility

- All interactive elements: Minimum 44x44px touch targets
- Table text: Minimum 14px for readability of technical data
- Status indicators: Always pair color with icon/text (never color alone)
- Keyboard navigation: Full support for tables, filters, modals
- ARIA labels: On icon-only buttons, status indicators
- Focus states: Visible ring on all interactive elements

---

## Responsive Behavior

**Mobile (< 768px):**
- Sidebar: Hidden, replaced with bottom nav or hamburger
- Stat cards: Stack to single column
- Table: Horizontal scroll with fixed first column (IP address)
- Filters: Collapse into "Filters" button opening bottom sheet
- Charts: Stack vertically, reduce height to min-h-[300px]

**Tablet (768px - 1024px):**
- Sidebar: Collapsed icon-only by default
- Stat cards: 2-column grid
- Tables: Full visibility, may scroll horizontally
- Charts: 1-column stack

**Desktop (1024px+):**
- Sidebar: Expanded by default
- Stat cards: 4-column grid
- Full table width, no horizontal scroll
- Charts: 2-column grid
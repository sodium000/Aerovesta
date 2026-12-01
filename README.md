# AeroVista Travels — *Fly Fast, Travel Smart*

Full-stack travel agency web application for **AeroVista Travels** (Dhaka, Bangladesh), featuring a scroll-choreographed Three.js 3D globe & flight-corridor stage, real commercial aircraft showcase & twilight runway package placement, an interactive tour catalog departing Hazrat Shahjalal International Airport (`DAC`), a real-time bilingual **Voice Travel Desk** (`gemini-3.8-live` via WebSocket bridge), and a **Google Maps Platform** Dhaka office & travel-hub locator.

---

## Live Walkthrough Video & Animated Preview

> Watch the complete vertical walkthrough of every section from the 3D Hero horizon to the Consultation Desk and Footer.

<video src="docs/media/aerovista-walkthrough.mp4" controls muted playsinline width="100%"></video>

- **Full HD Video File:** [`docs/media/aerovista-walkthrough.mp4`](docs/media/aerovista-walkthrough.mp4)
- **Inline Animated Preview:**

![AeroVista Travels Full-Site Walkthrough](docs/media/aerovista-preview.gif)

---

## Screenshots Showcase

### 1. 3D Earth Hero Banner & Camera Dock
Photorealistic Three.js Earth with Rayleigh atmospheric rim shader, subtle cloud layer, Dhaka (`DAC`) route arcs, real Boeing 787 aircraft cutout (`src/utils/planeCutout.ts`), primary calls to action, and collapsible 3D camera controls (`Scroll Choreography`, `Hero Horizon`, `Dhaka Route Globe`, `Altitude Tilt`).

![Hero 3D Banner](docs/media/01-hero-3d-banner.png)

### 2. Multi-Mode Trip Finder & Core Travel Capabilities (`01`–`05`)
Interactive 4-tab Trip Booking Bar (`Air Ticketing`, `Tour Packages`, `Visa Processing`, `Hotels & Transfers`) synced directly to the Consultation Quote Form, followed by the 5-card bento grid covering Air Ticketing, Visa Documentation, Curated Packages, Hotels & Transfers, and Corporate / Custom Umrah travel.

![Trip Finder and Core Capabilities](docs/media/02-booking-and-services.png)

### 3. Signature Tour Packages & Twilight Runway Plane Placement
Region-filterable catalog (`All Destinations`, `Southeast Asia`, `East Asia`, `Himalayas & South Asia`) paired with an interactive twilight airport runway placement visualizer (`PackagesPlanePlacement.tsx`) and full day-by-day itinerary modal (`PackageModal.tsx`).

![Signature Tour Packages and Plane Placement](docs/media/03-packages-plane-placement.png)

### 4. Interactive 3D Flight Corridor Explorer (`Origin: Dhaka DAC`)
Selecting or hovering any hub (`KUL`, `BKK`, `SIN`, `PEK`, `KTM`, `HND`, `CDG`) dynamically highlights its great-circle route arc on the 3D globe behind the window while displaying flight duration, starting return fares in BDT, visa timelines, and AeroVista's 4-step fulfillment workflow.

![3D Flight Corridor Explorer](docs/media/04-corridors-explorer.png)

### 5. Client Testimonials Carousel
Horizontal scrolling customer-review carousel (`TestimonialsCarousel.tsx`) highlighting verified Dhaka corporate retreats, family trips, and visa advisory experiences.

![Client Testimonials Carousel](docs/media/05-testimonials-carousel.png)

### 6. Real-Time Bilingual Voice Concierge (`VoiceConcierge.tsx`)
Low-latency bidirectional voice consultation desk bridged over `/api/live` (`api/live.ts` on Vercel) using 16 kHz microphone PCM capture, gapless 24 kHz scheduled `AudioBufferSourceNode` playback, interruption handling, an RMS microphone level bar, quick starter prompts, and live bilingual English/Bengali conversation transcripts.

![Real-Time Voice Concierge](docs/media/06-voice-concierge.png)

### 7. Google Maps Platform Dhaka Office & Hub Locator (`DhakaOfficeMap.tsx`)
Built with `@vis.gl/react-google-maps` and modern promise-based Google Maps Platform APIs:
- `<AdvancedMarker>`, `<Pin>`, and `<InfoWindow>` anchored on **AeroVista Travels Head Office** (Adabar, Mohammadpur, Dhaka 1207) and **Hazrat Shahjalal International Airport (DAC)**
- **Places API (New)** (`Place.searchByText`, `AutocompleteSuggestion.fetchAutocompleteSuggestions` with `AutocompleteSessionToken`, `place.fetchFields`) for searching Dhaka landmarks and regional destination hotels
- **Routes API** (`Route.computeRoutes`) for calculating real driving and transit distances, travel times, and route polylines from `DAC` or searched locations to the Dhaka office

![Google Maps Dhaka Office Locator](docs/media/07-google-maps-locator.png)

### 8. Traveler FAQs & Custom Quote Desk
Expandable policy accordion (advance booking windows, standalone visa processing, group customization, custom Umrah inquiries, and transparent itemized quotations) alongside a validated Custom Travel Quote form.

![Traveler FAQs and Quote Desk](docs/media/08-faq-and-quote-desk.png)

### 9. Seasonal Deal Newsletter & Floating WhatsApp Lead Button
Footer email subscription bar (`FooterNewsletter.tsx`) for weekly Dhaka airfare drops and seasonal packages, plus the persistent bottom-right **Contact on WhatsApp** CTA (`WhatsAppButton.tsx`) pre-populated with the traveler's active route or package selection.

![Footer Newsletter and WhatsApp CTA](docs/media/09-footer-newsletter-whatsapp.png)

---

## Agency Details Included

- **Brand:** AeroVista Travels — *Fly Fast, Travel Smart*
- **Dhaka Office:** Road 12, Pisciculture Housing Society (Block-Kha), Adabar, Mohammadpur, Dhaka 1207, Bangladesh
- **Hotline / WhatsApp:** `+880 1307-766138`
- **Email Desks:** `info@aerovistatravelsbd.com`, `sales.aerovistatravels@gmail.com`, `aervistatravels@gmail.com`
- **Office Hours:** Saturday – Thursday, 9:00 AM – 7:00 PM

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Motion (`motion/react`), Lucide Icons
- **3D Visualization:** Three.js (`TravelScene3D.tsx`) with custom atmospheric rim shaders and great-circle flight paths
- **Mapping & Places:** `@vis.gl/react-google-maps` (Maps JavaScript API, Places API New, Routes API)
- **Backend & Real-Time Voice:** Node.js 22, Express 4, `ws` WebSocket Server (`server.ts`), `@google/genai` (`gemini-3.8-live`)

---

## Project Structure

```text
.
├── docs/
│   └── media/                        # Project screenshots, MP4 video & GIF walkthrough
├── src/
│   ├── assets/images/                # Destination & aircraft visual assets
│   ├── components/
│   │   ├── DhakaOfficeMap.tsx        # Google Maps Platform locator, Places & Routes
│   │   ├── FooterNewsletter.tsx      # Weekly airfare & seasonal deals signup
│   │   ├── Header.tsx                # Sticky 3-zone navigation header
│   │   ├── PackageCard.tsx           # Signature package card
│   │   ├── PackageModal.tsx          # Itinerary & inclusions detail modal
│   │   ├── PackagesPlanePlacement.tsx# Interactive twilight runway plane placement
│   │   ├── SectionTransition.tsx     # Scroll reveal section wrapper
│   │   ├── TestimonialsCarousel.tsx  # Horizontal client review carousel
│   │   ├── TravelScene3D.tsx         # Persistent Three.js 3D globe & sky canvas
│   │   ├── TripBookingBar.tsx        # 4-mode quick trip finder bar
│   │   ├── VoiceConcierge.tsx        # 16kHz/24kHz WebSocket Live Voice Desk UI
│   │   └── WhatsAppButton.tsx        # Floating WhatsApp lead conversion CTA
│   ├── data/
│   │   └── travelData.ts             # Agency info, services, packages, hubs, FAQs, reviews
│   ├── server/
│   │   └── liveVoiceBridge.ts        # Shared local and Vercel voice WebSocket handler
│   ├── utils/
│   │   └── planeCutout.ts            # Real Boeing 787 background-removal processor
│   ├── App.tsx                       # Main application & section choreography
│   ├── index.css                     # Tailwind CSS v4 global stylesheet
│   └── main.tsx                      # Entry point & GMP quota defense listener
├── .env.example                      # Environment variable template
├── index.html                        # HTML entry point & SEO metadata
├── metadata.json                     # App manifest & capabilities
├── package.json                      # Dependencies & scripts
├── api/
│   ├── health.ts                     # Vercel health endpoint
│   ├── live.ts                       # Vercel live voice WebSocket function
│   └── maps-config.ts                # Vercel Maps key endpoint
├── server.ts                         # Local Express + Vite development server
├── tsconfig.json                     # TypeScript configuration
└── vite.config.ts                    # Vite build & static asset copy plugin
```

---

## Environment Setup & Running Locally

### 1. Install Dependencies

```bash
bun install
```

### 2. Configure Environment Variables

Copy `.env.example` and set your local development keys:

```bash
cp .env.example .env
```

| Variable | Where Used | Description |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | Server only | Required for the `/api/live` Voice Travel Desk (`gemini-3.8-live`) |
| `VITE_GOOGLE_MAPS_API_KEY` | Browser (`DhakaOfficeMap.tsx`) | Optional. Without it, the page shows the office details instead of the interactive map. If added later, restrict it by website referrer. |

### 3. Start Development Server

Runs Express + Vite middleware + WebSocket Live Voice bridge on port `3000`:

```bash
bun run dev
```

### 4. Typecheck, Build & Production Start

```powershell
bun run lint
bun run build
$env:NODE_ENV = "production"
bun run start
```

### 5. Deploy to Vercel

1. Push the project to a GitHub repository and import it at [vercel.com/new](https://vercel.com/new).
2. Keep the project root as the **Root Directory**. Vercel uses the Vite preset and the build settings in `vercel.json`.
3. In **Project Settings → Environment Variables**, add `GEMINI_API_KEY` for the environments you will deploy (Production and Preview as needed) if you want the live voice feature. `VITE_GOOGLE_MAPS_API_KEY` is optional; without it, the site still deploys and shows the office details instead of the interactive map.
4. Deploy. The `/api/live` WebSocket and `/api/maps-config` and `/api/health` functions are included; `vercel.json` enables Fluid compute for WebSocket support. The Gemini voice feature requires a valid `GEMINI_API_KEY`.

You can also deploy from the terminal with `vercel` for a Preview deployment and `vercel --prod` for Production after linking the project.

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");

const INDUSTRY_SEO_UPGRADES = {
  "padel-clubs": {
    ogImage: "/social_media_assets/industries/industry_01_padel-clubs.png",
    metaTitle: "CRM for Padel Club & Padel Court Booking Software ($1/Mo) | BERAXIS AI",
    metaDescription:
      "Best CRM & ERP for padel, tennis & pickleball clubs. Automate 90-min court bookings, 4-player split payments, pro-shop POS & 1-click AI setup. 1 App Free Forever or $1/mo Early Bird.",
    extraKeywords: [
      "padel club software $1/mo",
      "affordable padel club CRM",
      "pickleball club booking software",
      "padel club Odoo alternative",
      "split payment court booking app",
      "1-click AI ERP setup",
    ],
  },
  "dental-clinics": {
    ogImage: "/social_media_assets/industries/industry_03_dental-clinics.png",
    metaTitle: "Dental Clinic Management Software & Patient EMR ($1/Mo) | BERAXIS AI",
    metaDescription:
      "Affordable cloud dental clinic ERP & patient EMR. Interactive tooth charts, chair scheduling, WhatsApp recalls, lab tracking & FEFO pharmacy billing. 1 App Free Forever or $1/mo Early Bird.",
    extraKeywords: [
      "cheap dental clinic software",
      "affordable dental practice management ERP",
      "dental clinic Odoo alternative",
      "cloud dental EMR $1/mo",
      "medical clinic billing and pharmacy POS",
      "odontogram dental software cloud",
    ],
  },
  "bakeries-restaurants": {
    ogImage: "/social_media_assets/industries/industry_05_bakeries-restaurants.png",
    metaTitle: "Bakery & Restaurant POS with Kitchen Display (KDS) & Recipe BOM ($1/Mo) | BERAXIS AI",
    metaDescription:
      "High-speed bakery, cafe & restaurant POS ERP. Sub-second touch checkout, live Kitchen Display (KDS), automatic recipe ingredient BOM costing & AI bill OCR. 1 App Free Forever or $1/mo Early Bird.",
    extraKeywords: [
      "cheap restaurant POS software",
      "affordable bakery management ERP",
      "cloud kitchen KDS software",
      "restaurant recipe costing software $1/mo",
      "cafe POS Odoo alternative",
      "food cost BOM inventory system",
    ],
  },
  "automotive-garages": {
    ogImage: "/social_media_assets/industries/industry_08_automotive-garages.png",
    metaTitle: "Auto Repair Shop Software, VIN Job Cards & Garage ERP ($1/Mo) | BERAXIS AI",
    metaDescription:
      "All-in-one auto repair workshop & garage management ERP. Digital VIN job cards, mechanic bay timers, spare parts POS, service reminders & accounting. 1 App Free Forever or $1/mo Early Bird.",
    extraKeywords: [
      "cheap auto repair shop software",
      "affordable garage management ERP",
      "VIN job card software $1/mo",
      "car workshop Odoo alternative",
      "tyre and auto parts POS inventory",
      "mechanic bay tracking software",
    ],
  },
  "real-estate": {
    ogImage: "/social_media_assets/industries/industry_04_real-estate.png",
    metaTitle: "Real Estate CRM & Property Management ERP + 25M Leads ($1/Mo) | BERAXIS AI",
    metaDescription:
      "Close property deals 3x faster. Live unit availability matrix, lease & installment contracts, tenant billing, agent commission splits & 25M+ B2B leads. 1 App Free Forever or $1/mo Early Bird.",
    extraKeywords: [
      "cheap real estate CRM",
      "affordable property management ERP",
      "real estate agency Odoo alternative",
      "property lease installment software $1/mo",
      "broker commission split ERP",
      "real estate lead capture CRM",
    ],
  },
  "retail-supermarkets": {
    ogImage: "/social_media_assets/industries/industry_06_retail-supermarkets.png",
    metaTitle: "Retail POS & Multi-Store Supermarket Inventory ERP ($1/Mo) | BERAXIS AI",
    metaDescription:
      "Sub-second retail barcode POS, multi-branch stock transfers, size/color matrix, loyalty points & 3.1s AI supplier invoice OCR into GAAP ledgers. 1 App Free Forever or $1/mo Early Bird.",
    extraKeywords: [
      "cheap retail POS software",
      "affordable supermarket ERP",
      "multi-store inventory Odoo alternative",
      "barcode POS system $1/mo",
      "wholesale and retail stock software",
      "AI supplier bill OCR POS",
    ],
  },
  "construction-contracting": {
    ogImage: "/social_media_assets/industries/industry_10_construction-contracting.png",
    metaTitle: "Construction ERP, BOQ Job Costing & Subcontractor Billing ($1/Mo) | BERAXIS AI",
    metaDescription:
      "Prevent contractor overruns with live BOQ budget vs actuals, WBS milestones, progress claims (IPC), site material dispatch & built-in Excel/Word suite. 1 App Free Forever or $1/mo Early Bird.",
    extraKeywords: [
      "cheap construction ERP software",
      "affordable contractor management software",
      "BOQ job costing ERP $1/mo",
      "construction Odoo alternative",
      "subcontractor retention and IPC billing",
      "civil engineering project ERP",
    ],
  },
  "education-academies": {
    ogImage: "/social_media_assets/industries/industry_13_education-academies.png",
    metaTitle: "School & Training Academy ERP, Tuition Billing & Admissions CRM ($1/Mo) | BERAXIS AI",
    metaDescription:
      "Automate student admissions CRM, batch tuition fee invoices, parent payment alerts, campus attendance, timetables & faculty payroll in 1 click. 1 App Free Forever or $1/mo Early Bird.",
    extraKeywords: [
      "cheap school management software",
      "affordable education ERP",
      "school Odoo alternative",
      "tuition fee billing software $1/mo",
      "training academy admissions CRM",
      "student portal and campus payroll",
    ],
  },
  "ngos-non-profits": {
    ogImage: "/social_media_assets/industries/industry_15_ngos-non-profits.png",
    metaTitle: "NGO Grant Accounting, Donor CRM & Non-Profit ERP ($1/Mo) | BERAXIS AI",
    metaDescription:
      "100% audit-ready NGO & charity ERP. Manage restricted donor grants, tax receipts, fund segregation, volunteer hours & field relief inventory. 1 App Free Forever or $1/mo Early Bird.",
    extraKeywords: [
      "cheap nonprofit accounting software",
      "affordable NGO grant ERP",
      "charity donor CRM Odoo alternative",
      "restricted fund accounting $1/mo",
      "nonprofit compliance reporting software",
      "humanitarian relief inventory ERP",
    ],
  },
  "manufacturing": {
    ogImage: "/social_media_assets/industries/industry_14_manufacturing.png",
    metaTitle: "Cloud Manufacturing ERP, Multi-Level BOM & MRP Software ($1/Mo) | BERAXIS AI",
    metaDescription:
      "Modern factory & production ERP: multi-level Bills of Materials (BOM), shop-floor work orders, MRP procurement, batch QC & exact unit COGS. 1 App Free Forever or $1/mo Early Bird.",
    extraKeywords: [
      "cheap manufacturing ERP",
      "affordable MRP software",
      "manufacturing Odoo alternative",
      "multi-level BOM software $1/mo",
      "shop floor work order tracking",
      "industrial production COGS ERP",
    ],
  },
  "logistics-wholesale": {
    ogImage: "/social_media_assets/industries/industry_11_logistics-wholesale.png",
    metaTitle: "Logistics, 3PL Warehouse & Wholesale Distribution ERP ($1/Mo) | BERAXIS AI",
    metaDescription:
      "Control fleet dispatch, waybills, 3PL pallet storage, wave picking, COD settlements & multi-tier B2B wholesale pricing in 1 cloud OS. 1 App Free Forever or $1/mo Early Bird.",
    extraKeywords: [
      "cheap logistics ERP software",
      "affordable 3PL warehouse software",
      "wholesale distribution Odoo alternative",
      "fleet dispatch waybill software $1/mo",
      "B2B tiered pricing inventory ERP",
      "container and pallet WMS",
    ],
  },
  "professional-services": {
    ogImage: "/social_media_assets/industries/industry_09_professional-services.png",
    metaTitle: "Agency, Law Firm & Consulting ERP + Built-In Office ($1/Mo) | BERAXIS AI",
    metaDescription:
      "Stop paying for 5 tools. Unify client CRM, 1-click timesheet-to-invoice, retainers, 25M+ B2B leads & built-in Excel, Word & PPT Office Suite. 1 App Free Forever or $1/mo Early Bird.",
    extraKeywords: [
      "cheap agency management software",
      "affordable consulting ERP",
      "law firm billing Odoo alternative",
      "timesheet to invoice software $1/mo",
      "professional services CRM with built-in office",
      "client retainer management ERP",
    ],
  },
  "call-centers-bpo": {
    ogImage: "/social_media_assets/industries/industry_02_call-centers-bpo.png",
    metaTitle: "Call Center CRM, Power Dialer & BPO Campaign Software ($1/Mo) | BERAXIS AI",
    metaDescription:
      "Complete BPO OS: Public Form Builder synced to Lead Sheets, Pre-Dial DNC Shield, Fronter-to-Closer Warm Transfers, QA Scorecards & Sales Order automation. 1 App Free Forever or $1/mo Early Bird.",
    extraKeywords: [
      "cheap call center software",
      "affordable BPO CRM $1/mo",
      "outbound power dialer CRM",
      "warm transfer call center software",
      "DNC shield QA scorecard BPO software",
      "call center AHT tracking ERP",
    ],
  },
  "hospitality-hotels": {
    ogImage: "/social_media_assets/industries/industry_07_hospitality-hotels.png",
    metaTitle: "Cloud Hotel PMS, Resort Dining KDS POS & Hospitality ERP ($1/Mo) | BERAXIS AI",
    metaDescription:
      "Replace 5 hotel subscriptions. Unify front-desk room folios, check-in rack, restaurant & bar KDS POS, housekeeping & GAAP accounting in 30s. 1 App Free Forever or $1/mo Early Bird.",
    extraKeywords: [
      "cheap hotel management software PMS",
      "affordable resort ERP $1/mo",
      "hotel PMS Odoo alternative",
      "cloud hotel front desk and POS",
      "housekeeping turnaround PMS software",
      "travel agency CRM ERP",
    ],
  },
  "agriculture-agritech": {
    ogImage: "/social_media_assets/industries/industry_12_agriculture-agritech.png",
    metaTitle: "Agriculture Farm Management, Cold-Chain & Solar EPC ERP ($1/Mo) | BERAXIS AI",
    metaDescription:
      "Modern cloud ERP for agribusiness, livestock farms & Solar EPC contractors. Track crop batch yields, feed/fertilizer BOMs, panel serials & GAAP accounting. 1 App Free Forever or $1/mo Early Bird.",
    extraKeywords: [
      "cheap agriculture ERP software",
      "affordable farm management ERP $1/mo",
      "solar EPC project ERP",
      "agribusiness Odoo alternative",
      "crop harvest batch traceability software",
      "solar inverter serial warranty CRM",
    ],
  },
};

function updateIndustryDataFile(relPath) {
  const fullPath = path.join(ROOT, relPath);
  if (!fs.existsSync(fullPath)) return;
  let src = fs.readFileSync(fullPath, "utf8");

  // 1. Add ogImage optional field to IndustryData interface
  if (!src.includes("ogImage?: string;")) {
    src = src.replace(
      "  faqs: IndustryFAQ[];\n}",
      "  faqs: IndustryFAQ[];\n  ogImage?: string;\n}"
    );
    src = src.replace(
      "  faqs: IndustryFAQ[];\r\n}",
      "  faqs: IndustryFAQ[];\r\n  ogImage?: string;\r\n}"
    );
  }

  // 2. Fix outdated 28 modules reference in padel FAQ
  src = src.replace(
    "unlocking all 28 modules, unlimited user seats, and court management tools with zero per-booking commission fees.",
    "unlocking all 30+ modules (including Built-In Office Suite & 1-Click AI Setup), unlimited team collaboration, and court management tools with zero per-booking commission fees."
  );

  // 3. Upgrade each industry block cleanly
  for (const [slug, cfg] of Object.entries(INDUSTRY_SEO_UPGRADES)) {
    const startToken = `  "${slug}": {`;
    const idx = src.indexOf(startToken);
    if (idx === -1) {
      console.warn("Missing slug in", relPath, slug);
      continue;
    }
    // Find next industry block or end of file
    const nextIdx = src.indexOf('\n  "', idx + startToken.length);
    const blockEnd = nextIdx === -1 ? src.length : nextIdx;
    let block = src.slice(idx, blockEnd);

    // Replace metaTitle
    block = block.replace(
      /metaTitle:\s*"[^"]*"/,
      `metaTitle: ${JSON.stringify(cfg.metaTitle)}`
    );
    // Replace metaDescription
    block = block.replace(
      /metaDescription:\s*"[^"]*"/,
      `metaDescription: ${JSON.stringify(cfg.metaDescription)}`
    );
    // Add ogImage right after badge if not present
    if (!block.includes("ogImage:")) {
      block = block.replace(
        /(badge:\s*"[^"]*",)/,
        `$1\n    ogImage: ${JSON.stringify(cfg.ogImage)},`
      );
    } else {
      block = block.replace(
        /ogImage:\s*"[^"]*"/,
        `ogImage: ${JSON.stringify(cfg.ogImage)}`
      );
    }
    // Append extraKeywords cleanly if missing
    block = block.replace(/keywords:\s*\[([\s\S]*?)\]/, (m, inner) => {
      const existing = [...inner.matchAll(/"([^"]+)"/g)].map((x) => x[1]);
      const merged = Array.from(new Set([...existing, ...cfg.extraKeywords]));
      return (
        "keywords: [\n      " +
        merged.map((k) => JSON.stringify(k)).join(",\n      ") +
        "\n    ]"
      );
    });

    src = src.slice(0, idx) + block + src.slice(blockEnd);
  }

  fs.writeFileSync(fullPath, src, "utf8");
  console.log("Updated industryData:", relPath);
}

function writeIndustrySlugPage(relPath) {
  const fullPath = path.join(ROOT, relPath);
  const content = `import { Metadata } from "next";
import { notFound } from "next/navigation";
import { INDUSTRIES_MAP, IndustryData } from "@/lib/industryData";
import IndustrySlugClient from "./IndustrySlugClient";

interface IndustrySlugProps {
  params: Promise<{
    slug: string;
  }>;
}

// Aliases mapping for common user searches & alternative naming across all 15 verticals
const SLUG_ALIASES: Record<string, string> = {
  "fitness-sports-clubs": "padel-clubs",
  "gym-fitness": "padel-clubs",
  "sports-clubs": "padel-clubs",
  "padel": "padel-clubs",
  "padel-sports-clubs": "padel-clubs",
  "healthcare-wellness": "dental-clinics",
  "dental": "dental-clinics",
  "clinics": "dental-clinics",
  "clinics-healthcare": "dental-clinics",
  "food-beverage": "bakeries-restaurants",
  "bakeries": "bakeries-restaurants",
  "restaurants": "bakeries-restaurants",
  "restaurants-cafes": "bakeries-restaurants",
  "automotive-workshop": "automotive-garages",
  "auto-repair": "automotive-garages",
  "auto-repair-garages": "automotive-garages",
  "garage": "automotive-garages",
  "real-estate-agencies": "real-estate",
  "property-management": "real-estate",
  "retail-supermarket": "retail-supermarkets",
  "supermarkets": "retail-supermarkets",
  "retail": "retail-supermarkets",
  "construction": "construction-contracting",
  "construction-epc": "construction-contracting",
  "contracting": "construction-contracting",
  "education": "education-academies",
  "schools": "education-academies",
  "schools-academies": "education-academies",
  "academies": "education-academies",
  "ngos": "ngos-non-profits",
  "ngos-nonprofits": "ngos-non-profits",
  "charity": "ngos-non-profits",
  "non-profits": "ngos-non-profits",
  "manufacturing-erp": "manufacturing",
  "consulting": "professional-services",
  "agencies": "professional-services",
  "wholesale": "logistics-wholesale",
  "logistics": "logistics-wholesale",
  "logistics-3pl": "logistics-wholesale",
  "call-center": "call-centers-bpo",
  "call-centers": "call-centers-bpo",
  "bpo": "call-centers-bpo",
  "telemarketing": "call-centers-bpo",
  "hospitality": "hospitality-hotels",
  "hotels": "hospitality-hotels",
  "hotel-pms": "hospitality-hotels",
  "resorts": "hospitality-hotels",
  "agriculture": "agriculture-agritech",
  "agritech": "agriculture-agritech",
  "farming": "agriculture-agritech",
  "solar": "agriculture-agritech",
  "solar-epc": "agriculture-agritech",
};

function resolveIndustry(slug: string): IndustryData | undefined {
  if (INDUSTRIES_MAP[slug]) {
    return INDUSTRIES_MAP[slug];
  }
  const canonicalSlug = SLUG_ALIASES[slug];
  if (canonicalSlug && INDUSTRIES_MAP[canonicalSlug]) {
    return INDUSTRIES_MAP[canonicalSlug];
  }
  return undefined;
}

export async function generateStaticParams() {
  const primarySlugs = Object.keys(INDUSTRIES_MAP);
  const aliasSlugs = Object.keys(SLUG_ALIASES);
  const allSlugs = Array.from(new Set([...primarySlugs, ...aliasSlugs]));
  return allSlugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: IndustrySlugProps): Promise<Metadata> {
  const resolvedParams = await params;
  const industry = resolveIndustry(resolvedParams.slug);

  if (!industry) {
    return {
      title: "Industry Solutions | BERAXIS AI",
      description: "Pre-engineered ERP & CRM blueprints for 15 global commercial industries.",
    };
  }

  const canonicalUrl = \`https://www.beraxis.online/industries/\${industry.slug}\`;
  const ogImg = industry.ogImage
    ? \`https://www.beraxis.online\${industry.ogImage}\`
    : "https://www.beraxis.online/og-image.png";

  return {
    title: industry.metaTitle,
    description: industry.metaDescription,
    keywords: industry.keywords,
    alternates: {
      canonical: canonicalUrl,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      title: industry.metaTitle,
      description: industry.metaDescription,
      url: canonicalUrl,
      siteName: "BERAXIS AI",
      images: [
        {
          url: ogImg,
          width: 1080,
          height: 1080,
          alt: \`\${industry.name} — BERAXIS AI ERP Blueprint\`,
        },
      ],
      locale: "en_US",
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: industry.metaTitle,
      description: industry.metaDescription,
      images: [ogImg],
    },
  };
}

export default async function IndustrySlugPage({ params }: IndustrySlugProps) {
  const resolvedParams = await params;
  const industry = resolveIndustry(resolvedParams.slug);

  if (!industry) {
    return notFound();
  }

  const otherIndustries = Object.values(INDUSTRIES_MAP).filter(
    (i) => i.slug !== industry.slug
  );
  const canonicalUrl = \`https://www.beraxis.online/industries/\${industry.slug}\`;
  const ogImg = industry.ogImage
    ? \`https://www.beraxis.online\${industry.ogImage}\`
    : "https://www.beraxis.online/og-image.png";

  // 1. SoftwareApplication Rich Snippet Schema (Google App / SaaS Result)
  const softwareAppSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": \`BERAXIS AI — \${industry.name} ERP & CRM\`,
    "applicationCategory": "BusinessApplication",
    "operatingSystem": "Web, Cloud, Windows, macOS, iOS, Android",
    "url": canonicalUrl,
    "screenshot": ogImg,
    "description": industry.metaDescription,
    "featureList": [
      ...industry.keyFeatures.map((f) => \`\${f.title}: \${f.desc}\`),
      "1-Click Explain Your Business AI Auto-Setup Engine",
      "Built-In Cloud Office Suite (Excel, Word & PowerPoint)",
      "25M+ Built-In B2B Global Leads Pool",
    ],
    "offers": {
      "@type": "AggregateOffer",
      "lowPrice": "0.00",
      "highPrice": "24.99",
      "priceCurrency": "USD",
      "offerCount": "3",
      "offers": [
        {
          "@type": "Offer",
          "name": "1 App Free Forever Starter",
          "price": "0.00",
          "priceCurrency": "USD",
          "availability": "https://schema.org/InStock",
        },
        {
          "@type": "Offer",
          "name": "Early Bird All-In-One (30+ Apps)",
          "price": "1.00",
          "priceCurrency": "USD",
          "priceValidUntil": "2027-12-31",
          "availability": "https://schema.org/InStock",
        },
        {
          "@type": "Offer",
          "name": "Standard Monthly Per User",
          "price": "24.99",
          "priceCurrency": "USD",
          "availability": "https://schema.org/InStock",
        },
      ],
    },
  };

  // 2. FAQPage Schema
  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": industry.faqs.map((faq) => ({
      "@type": "Question",
      "name": faq.q,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.a,
      },
    })),
  };

  // 3. Service Schema
  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": \`\${industry.name} ERP & Management Software\`,
    "serviceType": "Cloud ERP, POS & CRM Software",
    "provider": {
      "@type": "Organization",
      "name": "BERAXIS AI Systems",
      "url": "https://www.beraxis.online",
    },
    "offers": {
      "@type": "Offer",
      "price": "1.00",
      "priceCurrency": "USD",
      "priceValidUntil": "2027-12-31",
      "availability": "https://schema.org/InStock",
    },
    "description": industry.metaDescription,
    "url": canonicalUrl,
  };

  // 4. BreadcrumbList Schema
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      {
        "@type": "ListItem",
        "position": 1,
        "name": "Home",
        "item": "https://www.beraxis.online",
      },
      {
        "@type": "ListItem",
        "position": 2,
        "name": "Industries",
        "item": "https://www.beraxis.online/industries",
      },
      {
        "@type": "ListItem",
        "position": 3,
        "name": industry.name,
        "item": canonicalUrl,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(softwareAppSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />

      <IndustrySlugClient industry={industry} otherIndustries={otherIndustries} />
    </>
  );
}
`;
  fs.writeFileSync(fullPath, content, "utf8");
  console.log("Updated [slug]/page.tsx:", relPath);
}

function updateIndustrySlugClient(relPath) {
  const fullPath = path.join(ROOT, relPath);
  if (!fs.existsSync(fullPath)) return;
  let src = fs.readFileSync(fullPath, "utf8");

  src = src.replace(
    "Full 28 Modules Unlocked",
    "30+ Enterprise Apps • 1-Click AI Auto-Setup"
  );
  src = src.replace(
    "Unlimited User Seats",
    "Built-In Office Suite (Excel/Word/PPT)"
  );
  src = src.replace(
    "all 28 modules, unlimited team seats, and the global leads directory",
    "all 30+ apps, Built-In Office Suite (Excel/Word/PPT), and 25M+ B2B leads directory"
  );
  src = src.replace(
    "Beraxis comes pre-engineered for 12 global commercial sectors",
    "BERAXIS AI comes pre-engineered for all 15 global commercial sectors — plus 1-Click Explain Your Business Auto-Setup"
  );
  // Expose ALL 14 sibling industries for maximum internal PageRank & crawl depth
  src = src.replace("otherIndustries.slice(0, 8).map", "otherIndustries.map");

  // Add 1-Click AI Setup & Internal SEO Cluster Card before Other Industries Grid if not present
  if (!src.includes("/ai-auto-setup")) {
    const marker = "{/* Other Industries Grid */}";
    const aiBlock = `        {/* 1-Click AI Business Auto-Setup SEO Internal Cluster */}
        <div className="mb-16 p-7 sm:p-9 rounded-3xl bg-[#070B16] border border-cyan-500/25 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="text-[11px] font-bold uppercase tracking-widest text-cyan-300 bg-cyan-500/10 border border-cyan-500/30 px-3 py-1 rounded-full inline-block">
              New • 1-Click AI Auto-Setup Engine
            </span>
            <h3 className="text-xl sm:text-2xl font-extrabold text-white">
              Explain Your {industry.name} Workflow — BERAXIS Auto-Sets Up Your Apps
            </h3>
            <p className="text-xs sm:text-sm text-gray-400">
              Skip $15,000 Odoo or Salesforce consultants. Describe your operation in 1 sentence and BERAXIS AI automatically provisions your modules, Chart of Accounts, Built-In Office Suite, and roles in 30 seconds.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Link
              href="/ai-auto-setup"
              className="px-5 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-black text-xs font-bold flex items-center gap-1.5 transition"
            >
              <span>Try 1-Click AI Setup</span>
              <ArrowRight size={14} />
            </Link>
            <Link
              href="/compare/odoo-alternative"
              className="px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white text-xs font-semibold transition"
            >
              Compare vs Odoo ($960/mo)
            </Link>
          </div>
        </div>

        {/* Other Industries Grid */}`;
    src = src.replace(marker, aiBlock);
  }

  fs.writeFileSync(fullPath, src, "utf8");
  console.log("Updated IndustrySlugClient:", relPath);
}

function updateIndustriesHub(relPath) {
  const fullPath = path.join(ROOT, relPath);
  if (!fs.existsSync(fullPath)) return;
  let src = fs.readFileSync(fullPath, "utf8");

  src = src.replace(
    `"school management system",\n    "manufacturing MRP cloud"`,
    `"school management system",
    "manufacturing MRP cloud",
    "call center CRM software",
    "hotel PMS ERP software",
    "agriculture farm ERP and solar EPC",
    "affordable cloud ERP $1/mo",
    "1-click AI ERP auto setup",
    "Odoo alternative for small business"`
  );
  src = src.replace(
    `description: "Explore tailored ERP, CRM, and POS blueprints for 15 global industries: padel clubs, dental clinics, artisan bakeries, auto workshops, real estate, and schools for $1/month.",`,
    `description: "Explore 15 industry ERP, CRM & POS blueprints (Padel Clubs, Call Centers, Hotels, Clinics, Bakeries, Real Estate, Retail, Construction & Solar EPC) with 1-Click AI Auto-Setup. 1 App Free Forever or $1/month Early Bird.",`
  );
  src = src.replace("{/* 12 Industries Grid */}", "{/* 15 Industries Grid */}");
  src = src.replace(
    `<Link
              href="/signup"
              className="px-7 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white text-sm font-semibold"
            >
              Start Free Workspace
            </Link>`,
    `<Link
              href="/ai-auto-setup"
              className="px-7 py-3.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white text-sm font-semibold"
            >
              Try 1-Click Explain Your Business AI
            </Link>`
  );

  fs.writeFileSync(fullPath, src, "utf8");
  console.log("Updated industries hub:", relPath);
}

function updateSitemap(relPath) {
  const fullPath = path.join(ROOT, relPath);
  if (!fs.existsSync(fullPath)) return;
  const content = `import { MetadataRoute } from 'next';
import { BLOG_POSTS } from '@/lib/blog-data';
import { COMPARISONS } from '@/lib/comparisonData';
import { INDUSTRIES_MAP } from '@/lib/industryData';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://www.beraxis.online';
  const now = new Date().toISOString();

  // Core Static Landing & Product Routes (deduplicated)
  const staticRoutes: MetadataRoute.Sitemap = [
    { url: \`\${baseUrl}\`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: \`\${baseUrl}/erp\`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: \`\${baseUrl}/crm-software\`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: \`\${baseUrl}/ai\`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: \`\${baseUrl}/ai-auto-setup\`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: \`\${baseUrl}/leads-pool\`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: \`\${baseUrl}/compare\`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: \`\${baseUrl}/pricing\`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: \`\${baseUrl}/affordable-cloud-erp\`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: \`\${baseUrl}/one-dollar-erp\`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: \`\${baseUrl}/cheap-erp-for-small-business\`, lastModified: now, changeFrequency: 'daily', priority: 0.95 },
    { url: \`\${baseUrl}/cheap-erp-system\`, lastModified: now, changeFrequency: 'daily', priority: 0.95 },
    { url: \`\${baseUrl}/industries\`, lastModified: now, changeFrequency: 'daily', priority: 1.0 },
    { url: \`\${baseUrl}/migration\`, lastModified: now, changeFrequency: 'daily', priority: 0.95 },
    { url: \`\${baseUrl}/features\`, lastModified: now, changeFrequency: 'daily', priority: 0.95 },
    { url: \`\${baseUrl}/affiliates\`, lastModified: now, changeFrequency: 'daily', priority: 0.95 },
    { url: \`\${baseUrl}/pitch-deck\`, lastModified: now, changeFrequency: 'weekly', priority: 0.90 },
    { url: \`\${baseUrl}/donate\`, lastModified: now, changeFrequency: 'daily', priority: 0.90 },
    { url: \`\${baseUrl}/blog\`, lastModified: now, changeFrequency: 'daily', priority: 0.90 },
    { url: \`\${baseUrl}/launch-creatives\`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: \`\${baseUrl}/shop\`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: \`\${baseUrl}/apps\`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: \`\${baseUrl}/spreadsheets\`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: \`\${baseUrl}/slides\`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: \`\${baseUrl}/referrals\`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: \`\${baseUrl}/about\`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: \`\${baseUrl}/contact\`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: \`\${baseUrl}/team\`, lastModified: now, changeFrequency: 'weekly', priority: 0.80 },
    { url: \`\${baseUrl}/refund-policy\`, lastModified: now, changeFrequency: 'monthly', priority: 0.75 },
    { url: \`\${baseUrl}/privacy\`, lastModified: now, changeFrequency: 'monthly', priority: 0.70 },
    { url: \`\${baseUrl}/terms\`, lastModified: now, changeFrequency: 'monthly', priority: 0.70 },
    { url: \`\${baseUrl}/acceptable-use\`, lastModified: now, changeFrequency: 'monthly', priority: 0.70 },
    { url: \`\${baseUrl}/sla\`, lastModified: now, changeFrequency: 'monthly', priority: 0.70 },
    { url: \`\${baseUrl}/security\`, lastModified: now, changeFrequency: 'monthly', priority: 0.70 },
    { url: \`\${baseUrl}/cookies\`, lastModified: now, changeFrequency: 'monthly', priority: 0.70 },
    { url: \`\${baseUrl}/signup\`, lastModified: now, changeFrequency: 'weekly', priority: 0.85 },
    { url: \`\${baseUrl}/login\`, lastModified: now, changeFrequency: 'monthly', priority: 0.70 },
  ];

  // Semantic Feature Landing Routes
  const featureRoutes: MetadataRoute.Sitemap = [
    'crm-pipeline',
    'inventory',
    'voice-pilot',
    'office-suite'
  ].map(slug => ({
    url: \`\${baseUrl}/features/\${slug}\`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.90,
  }));

  // Dedicated Industry Landing Routes (All 15 Vertical Archetypes + High-Res OG Blueprint Image)
  const industrySubRoutes: MetadataRoute.Sitemap = Object.values(INDUSTRIES_MAP).map(ind => ({
    url: \`\${baseUrl}/industries/\${ind.slug}\`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: 0.95,
    images: [ind.ogImage ? \`\${baseUrl}\${ind.ogImage}\` : \`\${baseUrl}/og-image.png\`],
  }));

  // Programmatic Competitor Comparison Routes (Odoo prioritized at 1.0)
  const comparisonRoutes: MetadataRoute.Sitemap = Object.keys(COMPARISONS).map(slug => ({
    url: \`\${baseUrl}/compare/\${slug}\`,
    lastModified: now,
    changeFrequency: 'daily',
    priority: slug === 'odoo-alternative' ? 1.0 : 0.95,
  }));

  // Legacy Industry Landing Routes (Compatibility)
  const legacyIndustryRoutes: MetadataRoute.Sitemap = [
    'automotive',
    'club',
    'education',
    'ngos',
    'real-estate',
  ].map(ind => ({
    url: \`\${baseUrl}/\${ind}\`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.80,
  }));

  // Blog Article Routes
  const blogRoutes: MetadataRoute.Sitemap = BLOG_POSTS.map(post => ({
    url: \`\${baseUrl}/blog/\${post.slug}\`,
    lastModified: now,
    changeFrequency: post.slug.includes('odoo') ? 'daily' : 'weekly',
    priority: post.slug.includes('odoo') ? 0.95 : 0.85,
  }));

  return [
    ...staticRoutes,
    ...featureRoutes,
    ...industrySubRoutes,
    ...comparisonRoutes,
    ...legacyIndustryRoutes,
    ...blogRoutes
  ];
}
`;
  fs.writeFileSync(fullPath, content, "utf8");
  console.log("Updated sitemap:", relPath);
}

for (const base of ["", "frontend/"]) {
  updateIndustryDataFile(`${base}lib/industryData.ts`);
  writeIndustrySlugPage(`${base}app/industries/[slug]/page.tsx`);
  updateIndustrySlugClient(`${base}app/industries/[slug]/IndustrySlugClient.tsx`);
  updateIndustriesHub(`${base}app/industries/page.tsx`);
  updateSitemap(`${base}app/sitemap.ts`);
}

console.log("ALL 15 INDUSTRIES SEO UPGRADES APPLIED ACROSS ROOT & FRONTEND!");

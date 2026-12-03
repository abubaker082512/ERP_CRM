import { Metadata } from "next";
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

  const canonicalUrl = `https://www.beraxis.online/industries/${industry.slug}`;
  const ogImg = industry.ogImage
    ? `https://www.beraxis.online${industry.ogImage}`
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
          alt: `${industry.name} — BERAXIS AI ERP Blueprint`,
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
  const canonicalUrl = `https://www.beraxis.online/industries/${industry.slug}`;
  const ogImg = industry.ogImage
    ? `https://www.beraxis.online${industry.ogImage}`
    : "https://www.beraxis.online/og-image.png";

  // 1. SoftwareApplication Rich Snippet Schema (Google App / SaaS Result)
  const softwareAppSchema = {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    "name": `BERAXIS AI — ${industry.name} ERP & CRM`,
    "applicationCategory": "BusinessApplication",
    "operatingSystem": "Web, Cloud, Windows, macOS, iOS, Android",
    "url": canonicalUrl,
    "screenshot": ogImg,
    "description": industry.metaDescription,
    "featureList": [
      ...industry.keyFeatures.map((f) => `${f.title}: ${f.desc}`),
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
    "name": `${industry.name} ERP & Management Software`,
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

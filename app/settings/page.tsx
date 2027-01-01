"use client";

import { useState, useEffect, useRef } from "react";
import StandardModuleHeader from "@/components/shared/StandardModuleHeader";
import { Settings, Save, Mail, Building2, Globe, Database, CreditCard, Scale, Plus, Trash2, Check, Search, ChevronDown, X, Printer, Receipt } from "lucide-react";
import DataExportCenter from "@/components/settings/DataExportCenter";

// Default global units of measure
const DEFAULT_UOMS = [
  { id: "unit", name: "Units", category: "Unit", ratio: 1.0, active: true },
  { id: "kg", name: "Kilograms (kg)", category: "Weight", ratio: 1.0, active: true },
  { id: "g", name: "Grams (g)", category: "Weight", ratio: 1000.0, active: true },
  { id: "lb", name: "Pounds (lb)", category: "Weight", ratio: 2.2046, active: true },
  { id: "l", name: "Liters (L)", category: "Volume", ratio: 1.0, active: true },
  { id: "ml", name: "Milliliters (ml)", category: "Volume", ratio: 1000.0, active: true },
  { id: "m", name: "Meters (m)", category: "Length", ratio: 1.0, active: true },
  { id: "cm", name: "Centimeters (cm)", category: "Length", ratio: 100.0, active: true },
  { id: "inch", name: "Inches (in)", category: "Length", ratio: 39.37, active: true },
];

// Comprehensive worldwide dataset for Country, Currency, and Timezone autocompletion
const WORLD_LOCALE_DATA = [
  { country: "Afghanistan", code: "AF", currency: "AFN", currencyName: "Afghan Afghani", timezone: "Asia/Kabul" },
  { country: "Albania", code: "AL", currency: "ALL", currencyName: "Albanian Lek", timezone: "Europe/Tirane" },
  { country: "Algeria", code: "DZ", currency: "DZD", currencyName: "Algerian Dinar", timezone: "Africa/Algiers" },
  { country: "Andorra", code: "AD", currency: "EUR", currencyName: "Euro", timezone: "Europe/Andorra" },
  { country: "Angola", code: "AO", currency: "AOA", currencyName: "Angolan Kwanza", timezone: "Africa/Luanda" },
  { country: "Argentina", code: "AR", currency: "ARS", currencyName: "Argentine Peso", timezone: "America/Argentina/Buenos_Aires" },
  { country: "Armenia", code: "AM", currency: "AMD", currencyName: "Armenian Dram", timezone: "Asia/Yerevan" },
  { country: "Australia", code: "AU", currency: "AUD", currencyName: "Australian Dollar", timezone: "Australia/Sydney" },
  { country: "Austria", code: "AT", currency: "EUR", currencyName: "Euro", timezone: "Europe/Vienna" },
  { country: "Azerbaijan", code: "AZ", currency: "AZN", currencyName: "Azerbaijani Manat", timezone: "Asia/Baku" },
  { country: "Bahamas", code: "BS", currency: "BSD", currencyName: "Bahamian Dollar", timezone: "America/Nassau" },
  { country: "Bahrain", code: "BH", currency: "BHD", currencyName: "Bahraini Dinar", timezone: "Asia/Bahrain" },
  { country: "Bangladesh", code: "BD", currency: "BDT", currencyName: "Bangladeshi Taka", timezone: "Asia/Dhaka" },
  { country: "Barbados", code: "BB", currency: "BBD", currencyName: "Barbadian Dollar", timezone: "America/Barbados" },
  { country: "Belarus", code: "BY", currency: "BYN", currencyName: "Belarusian Ruble", timezone: "Europe/Minsk" },
  { country: "Belgium", code: "BE", currency: "EUR", currencyName: "Euro", timezone: "Europe/Brussels" },
  { country: "Belize", code: "BZ", currency: "BZD", currencyName: "Belize Dollar", timezone: "America/Belize" },
  { country: "Benin", code: "BJ", currency: "XOF", currencyName: "West African CFA Franc", timezone: "Africa/Porto-Novo" },
  { country: "Bhutan", code: "BT", currency: "BTN", currencyName: "Bhutanese Ngultrum", timezone: "Asia/Thimphu" },
  { country: "Bolivia", code: "BO", currency: "BOB", currencyName: "Bolivian Boliviano", timezone: "America/La_Paz" },
  { country: "Bosnia and Herzegovina", code: "BA", currency: "BAM", currencyName: "Convertible Mark", timezone: "Europe/Sarajevo" },
  { country: "Botswana", code: "BW", currency: "BWP", currencyName: "Botswana Pula", timezone: "Africa/Gaborone" },
  { country: "Brazil", code: "BR", currency: "BRL", currencyName: "Brazilian Real", timezone: "America/Sao_Paulo" },
  { country: "Brunei", code: "BN", currency: "BND", currencyName: "Brunei Dollar", timezone: "Asia/Bandar_Seri_Begawan" },
  { country: "Bulgaria", code: "BG", currency: "BGN", currencyName: "Bulgarian Lev", timezone: "Europe/Sofia" },
  { country: "Burkina Faso", code: "BF", currency: "XOF", currencyName: "West African CFA Franc", timezone: "Africa/Ouagadougou" },
  { country: "Burundi", code: "BI", currency: "BIF", currencyName: "Burundian Franc", timezone: "Africa/Bujumbura" },
  { country: "Cambodia", code: "KH", currency: "KHR", currencyName: "Cambodian Riel", timezone: "Asia/Phnom_Penh" },
  { country: "Cameroon", code: "CM", currency: "XAF", currencyName: "Central African CFA Franc", timezone: "Africa/Douala" },
  { country: "Canada", code: "CA", currency: "CAD", currencyName: "Canadian Dollar", timezone: "America/Toronto" },
  { country: "Cape Verde", code: "CV", currency: "CVE", currencyName: "Cape Verdean Escudo", timezone: "Atlantic/Cape_Verde" },
  { country: "Chile", code: "CL", currency: "CLP", currencyName: "Chilean Peso", timezone: "America/Santiago" },
  { country: "China", code: "CN", currency: "CNY", currencyName: "Chinese Yuan", timezone: "Asia/Shanghai" },
  { country: "Colombia", code: "CO", currency: "COP", currencyName: "Colombian Peso", timezone: "America/Bogota" },
  { country: "Costa Rica", code: "CR", currency: "CRC", currencyName: "Costa Rican Colón", timezone: "America/Costa_Rica" },
  { country: "Croatia", code: "HR", currency: "EUR", currencyName: "Euro", timezone: "Europe/Zagreb" },
  { country: "Cuba", code: "CU", currency: "CUP", currencyName: "Cuban Peso", timezone: "America/Havana" },
  { country: "Cyprus", code: "CY", currency: "EUR", currencyName: "Euro", timezone: "Asia/Nicosia" },
  { country: "Czech Republic", code: "CZ", currency: "CZK", currencyName: "Czech Koruna", timezone: "Europe/Prague" },
  { country: "Denmark", code: "DK", currency: "DKK", currencyName: "Danish Krone", timezone: "Europe/Copenhagen" },
  { country: "Ecuador", code: "EC", currency: "USD", currencyName: "US Dollar", timezone: "America/Guayaquil" },
  { country: "Egypt", code: "EG", currency: "EGP", currencyName: "Egyptian Pound", timezone: "Africa/Cairo" },
  { country: "El Salvador", code: "SV", currency: "USD", currencyName: "US Dollar", timezone: "America/El_Salvador" },
  { country: "Estonia", code: "EE", currency: "EUR", currencyName: "Euro", timezone: "Europe/Tallinn" },
  { country: "Ethiopia", code: "ET", currency: "ETB", currencyName: "Ethiopian Birr", timezone: "Africa/Addis_Ababa" },
  { country: "Fiji", code: "FJ", currency: "FJD", currencyName: "Fijian Dollar", timezone: "Pacific/Fiji" },
  { country: "Finland", code: "FI", currency: "EUR", currencyName: "Euro", timezone: "Europe/Helsinki" },
  { country: "France", code: "FR", currency: "EUR", currencyName: "Euro", timezone: "Europe/Paris" },
  { country: "Georgia", code: "GE", currency: "GEL", currencyName: "Georgian Lari", timezone: "Asia/Tbilisi" },
  { country: "Germany", code: "DE", currency: "EUR", currencyName: "Euro", timezone: "Europe/Berlin" },
  { country: "Ghana", code: "GH", currency: "GHS", currencyName: "Ghanaian Cedi", timezone: "Africa/Accra" },
  { country: "Greece", code: "GR", currency: "EUR", currencyName: "Euro", timezone: "Europe/Athens" },
  { country: "Guatemala", code: "GT", currency: "GTQ", currencyName: "Guatemalan Quetzal", timezone: "America/Guatemala" },
  { country: "Honduras", code: "HN", currency: "HNL", currencyName: "Honduran Lempira", timezone: "America/Tegucigalpa" },
  { country: "Hungary", code: "HU", currency: "HUF", currencyName: "Hungarian Forint", timezone: "Europe/Budapest" },
  { country: "Iceland", code: "IS", currency: "ISK", currencyName: "Icelandic Króna", timezone: "Atlantic/Reykjavik" },
  { country: "India", code: "IN", currency: "INR", currencyName: "Indian Rupee", timezone: "Asia/Kolkata" },
  { country: "Indonesia", code: "ID", currency: "IDR", currencyName: "Indonesian Rupiah", timezone: "Asia/Jakarta" },
  { country: "Iran", code: "IR", currency: "IRR", currencyName: "Iranian Rial", timezone: "Asia/Tehran" },
  { country: "Iraq", code: "IQ", currency: "IQD", currencyName: "Iraqi Dinar", timezone: "Asia/Baghdad" },
  { country: "Ireland", code: "IE", currency: "EUR", currencyName: "Euro", timezone: "Europe/Dublin" },
  { country: "Israel", code: "IL", currency: "ILS", currencyName: "Israeli New Shekel", timezone: "Asia/Jerusalem" },
  { country: "Italy", code: "IT", currency: "EUR", currencyName: "Euro", timezone: "Europe/Rome" },
  { country: "Jamaica", code: "JM", currency: "JMD", currencyName: "Jamaican Dollar", timezone: "America/Jamaica" },
  { country: "Japan", code: "JP", currency: "JPY", currencyName: "Japanese Yen", timezone: "Asia/Tokyo" },
  { country: "Jordan", code: "JO", currency: "JOD", currencyName: "Jordanian Dinar", timezone: "Asia/Amman" },
  { country: "Kazakhstan", code: "KZ", currency: "KZT", currencyName: "Kazakhstani Tenge", timezone: "Asia/Almaty" },
  { country: "Kenya", code: "KE", currency: "KES", currencyName: "Kenyan Shilling", timezone: "Africa/Nairobi" },
  { country: "Korea, South", code: "KR", currency: "KRW", currencyName: "South Korean Won", timezone: "Asia/Seoul" },
  { country: "Kuwait", code: "KW", currency: "KWD", currencyName: "Kuwaiti Dinar", timezone: "Asia/Kuwait" },
  { country: "Lebanon", code: "LB", currency: "LBP", currencyName: "Lebanese Pound", timezone: "Asia/Beirut" },
  { country: "Libya", code: "LY", currency: "LYD", currencyName: "Libyan Dinar", timezone: "Africa/Tripoli" },
  { country: "Luxembourg", code: "LU", currency: "EUR", currencyName: "Euro", timezone: "Europe/Luxembourg" },
  { country: "Malaysia", code: "MY", currency: "MYR", currencyName: "Malaysian Ringgit", timezone: "Asia/Kuala_Lumpur" },
  { country: "Mexico", code: "MX", currency: "MXN", currencyName: "Mexican Peso", timezone: "America/Mexico_City" },
  { country: "Monaco", code: "MC", currency: "EUR", currencyName: "Euro", timezone: "Europe/Monaco" },
  { country: "Morocco", code: "MA", currency: "MAD", currencyName: "Moroccan Dirham", timezone: "Africa/Casablanca" },
  { country: "Nepal", code: "NP", currency: "NPR", currencyName: "Nepalese Rupee", timezone: "Asia/Kathmandu" },
  { country: "Netherlands", code: "NL", currency: "EUR", currencyName: "Euro", timezone: "Europe/Amsterdam" },
  { country: "New Zealand", code: "NZ", currency: "NZD", currencyName: "New Zealand Dollar", timezone: "Pacific/Auckland" },
  { country: "Nigeria", code: "NG", currency: "NGN", currencyName: "Nigerian Naira", timezone: "Africa/Lagos" },
  { country: "Norway", code: "NO", currency: "NOK", currencyName: "Norwegian Krone", timezone: "Europe/Oslo" },
  { country: "Oman", code: "OM", currency: "OMR", currencyName: "Omani Rial", timezone: "Asia/Muscat" },
  { country: "Pakistan", code: "PK", currency: "PKR", currencyName: "Pakistani Rupee", timezone: "Asia/Karachi" },
  { country: "Panama", code: "PA", currency: "PAB", currencyName: "Panamanian Balboa", timezone: "America/Panama" },
  { country: "Peru", code: "PE", currency: "PEN", currencyName: "Peruvian Sol", timezone: "America/Lima" },
  { country: "Philippines", code: "PH", currency: "PHP", currencyName: "Philippine Peso", timezone: "Asia/Manila" },
  { country: "Poland", code: "PL", currency: "PLN", currencyName: "Polish Zloty", timezone: "Europe/Warsaw" },
  { country: "Portugal", code: "PT", currency: "EUR", currencyName: "Euro", timezone: "Europe/Lisbon" },
  { country: "Qatar", code: "QA", currency: "QAR", currencyName: "Qatari Riyal", timezone: "Asia/Qatar" },
  { country: "Romania", code: "RO", currency: "RON", currencyName: "Romanian Leu", timezone: "Europe/Bucharest" },
  { country: "Russia", code: "RU", currency: "RUB", currencyName: "Russian Ruble", timezone: "Europe/Moscow" },
  { country: "Saudi Arabia", code: "SA", currency: "SAR", currencyName: "Saudi Riyal", timezone: "Asia/Riyadh" },
  { country: "Singapore", code: "SG", currency: "SGD", currencyName: "Singapore Dollar", timezone: "Asia/Singapore" },
  { country: "South Africa", code: "ZA", currency: "ZAR", currencyName: "South African Rand", timezone: "Africa/Johannesburg" },
  { country: "Spain", code: "ES", currency: "EUR", currencyName: "Euro", timezone: "Europe/Madrid" },
  { country: "Sri Lanka", code: "LK", currency: "LKR", currencyName: "Sri Lankan Rupee", timezone: "Asia/Colombo" },
  { country: "Sweden", code: "SE", currency: "SEK", currencyName: "Swedish Krona", timezone: "Europe/Stockholm" },
  { country: "Switzerland", code: "CH", currency: "CHF", currencyName: "Swiss Franc", timezone: "Europe/Zurich" },
  { country: "Taiwan", code: "TW", currency: "TWD", currencyName: "New Taiwan Dollar", timezone: "Asia/Taipei" },
  { country: "Thailand", code: "TH", currency: "THB", currencyName: "Thai Baht", timezone: "Asia/Bangkok" },
  { country: "Turkey", code: "TR", currency: "TRY", currencyName: "Turkish Lira", timezone: "Europe/Istanbul" },
  { country: "Ukraine", code: "UA", currency: "UAH", currencyName: "Ukrainian Hryvnia", timezone: "Europe/Kiev" },
  { country: "United Arab Emirates", code: "AE", currency: "AED", currencyName: "UAE Dirham", timezone: "Asia/Dubai" },
  { country: "United Kingdom", code: "GB", currency: "GBP", currencyName: "British Pound", timezone: "Europe/London" },
  { country: "United States", code: "US", currency: "USD", currencyName: "US Dollar", timezone: "America/New_York" },
  { country: "Uruguay", code: "UY", currency: "UYU", currencyName: "Uruguayan Peso", timezone: "America/Montevideo" },
  { country: "Uzbekistan", code: "UZ", currency: "UZS", currencyName: "Uzbekistani Som", timezone: "Asia/Tashkent" },
  { country: "Venezuela", code: "VE", currency: "VES", currencyName: "Venezuelan Bolívar", timezone: "America/Caracas" },
  { country: "Vietnam", code: "VN", currency: "VND", currencyName: "Vietnamese Dong", timezone: "Asia/Ho_Chi_Minh" },
  { country: "Yemen", code: "YE", currency: "YER", currencyName: "Yemeni Rial", timezone: "Asia/Aden" },
  { country: "Zimbabwe", code: "ZW", currency: "ZWL", currencyName: "Zimbabwean Dollar", timezone: "Africa/Harare" }
];

import { useBranchContext } from "@/lib/branchContext";
import { ALL_SYSTEM_MODULES, DEFAULT_CUSTOM_ROLES } from "@/lib/teamStorage";
import { CustomRoleDefinition } from "@/lib/teamTypes";
import Link from "next/link";
import { ShieldCheck, Lock, Sparkles, ArrowRight, CheckCircle2 } from "lucide-react";

export default function SettingsPage() {
  const { activeBranch, getEntityStorageKey, updateBranch, planTier, isFreePlan, freePlanModule } = useBranchContext();
  const [activeTab, setActiveTab] = useState("general");
  const [saving, setSaving] = useState(false);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteRole, setInviteRole] = useState("Accountant");
  const [inviting, setInviting] = useState(false);
  const [teamMembers, setTeamMembers] = useState<{ name: string; email: string; role: string; allowedModules?: string[] }[]>([]);
  const [customRoles, setCustomRoles] = useState<CustomRoleDefinition[]>(DEFAULT_CUSTOM_ROLES);
  const [newRoleName, setNewRoleName] = useState("");
  const [newRoleDesc, setNewRoleDesc] = useState("");
  const [newRoleModules, setNewRoleModules] = useState<string[]>(["pos", "sales"]);
  const [testingEmail, setTestingEmail] = useState(false);
  const [testEmailStatus, setTestEmailStatus] = useState<{ ok: boolean; msg: string } | null>(null);

  // General settings state (isolated per entity)
  const [companyName, setCompanyName] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [timezone, setTimezone] = useState("UTC");
  const [country, setCountry] = useState("US");
  const [dateFormat, setDateFormat] = useState("YYYY-MM-DD");

  // Multinational operating regions, currencies & timezones per company
  type MultiLocale = {
    id: string;
    country: string;
    currency: string;
    exchangeRate: string;
    timezone: string;
    regionLabel: string;
  };
  const [multiLocales, setMultiLocales] = useState<MultiLocale[]>([]);
  const [newLocaleCountry, setNewLocaleCountry] = useState("");
  const [newLocaleCurrency, setNewLocaleCurrency] = useState("");
  const [newLocaleRate, setNewLocaleRate] = useState("1.00");
  const [newLocaleTz, setNewLocaleTz] = useState("");
  const [newLocaleRegion, setNewLocaleRegion] = useState("");

  // Tax & Fiscal settings per company
  const [taxId, setTaxId] = useState("");
  const [salesTaxRate, setSalesTaxRate] = useState("0");
  const [purchaseTaxRate, setPurchaseTaxRate] = useState("0");
  const [fiscalStartMonth, setFiscalStartMonth] = useState("January");
  const [invoicePrefix, setInvoicePrefix] = useState("INV/2026/");

  // Security & Session settings per company
  const [sessionTimeoutMins, setSessionTimeoutMins] = useState("30");
  const [enforceSingleSession, setEnforceSingleSession] = useState(true);
  const [smtpFromName, setSmtpFromName] = useState("");
  const [smtpFromEmail, setSmtpFromEmail] = useState("");
  const [smtpPassword, setSmtpPassword] = useState("");
  const [whatsappWebhookUrl, setWhatsappWebhookUrl] = useState("");
  const [smsWebhookUrl, setSmsWebhookUrl] = useState("");
  const [dispatchTestStatus, setDispatchTestStatus] = useState("");

  // POS Receipt template states
  const [receiptHeader, setReceiptHeader] = useState("Welcome to Our Store");
  const [receiptFooter, setReceiptFooter] = useState("Thank you for your business!");
  const [receiptPaperSize, setReceiptPaperSize] = useState("58mm");

  // Search filter query for general locale search
  const [searchLocale, setSearchLocale] = useState("");
  const [isLocaleDropdownOpen, setIsLocaleDropdownOpen] = useState(false);

  // Email settings state
  const [smtpServer, setSmtpServer] = useState("");
  const [smtpPort, setSmtpPort] = useState("587");
  const [encryption, setEncryption] = useState("tls");
  const [smtpUser, setSmtpUser] = useState("");

  // Units of Measure state
  const [uoms, setUoms] = useState<any[]>(DEFAULT_UOMS);
  const [newUomName, setNewUomName] = useState("");
  const [newUomCat, setNewUomCat] = useState("Unit");
  const [newUomRatio, setNewUomRatio] = useState("1.0");
  const [isAddUomOpen, setIsAddUomOpen] = useState(false);

  const localeDropdownRef = useRef<HTMLDivElement>(null);

  // Live Isolated Micro-Database Cluster Diagnostics
  const [clusterDiagnostics, setClusterDiagnostics] = useState<{
    clusterId: string;
    isolationMode: "solo_individual" | "company_cluster";
    interlinkedUsersAllowed: boolean;
    allowedEmails: string[];
    collections: string[];
    vaultMode: string;
    ownedClustersCount: number;
  } | null>(null);

  useEffect(() => {
    let userEmail = "";
    let entityType: "individual" | "company" = "company";
    try {
      const uStr = localStorage.getItem("user");
      if (uStr) {
        const u = JSON.parse(uStr);
        userEmail = u.email || "";
        if (u.account_type === "individual" || u.entity_type === "individual") {
          entityType = "individual";
        }
      }
      if (activeBranch?.id?.endsWith("-SOLO")) {
        entityType = "individual";
      }
    } catch {}

    const params = new URLSearchParams();
    if (activeBranch?.id) params.set("cluster_id", activeBranch.id);
    if (userEmail) params.set("email", userEmail);
    if (activeBranch?.name) params.set("company_name", activeBranch.name);
    params.set("entity_type", entityType);

    fetch(`/api/workspace/cluster?${params.toString()}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (data?.success && data?.manifest) {
          setClusterDiagnostics({
            clusterId: data.clusterId || data.manifest.clusterId,
            isolationMode: data.manifest.isolationMode,
            interlinkedUsersAllowed: Boolean(data.manifest.interlinkedUsersAllowed),
            allowedEmails: Array.isArray(data.manifest.allowedEmails) ? data.manifest.allowedEmails : [],
            collections: Array.isArray(data.manifest.collections) ? data.manifest.collections : [],
            vaultMode: data.vaultMode || "supabase_private_vault",
            ownedClustersCount: Array.isArray(data.ownedClusters) ? data.ownedClusters.length : 1,
          });
        }
      })
      .catch(() => {});
  }, [activeBranch?.id, activeBranch?.name]);

  useEffect(() => {
    const keyPrefix = getEntityStorageKey("settings");
    const savedCompany = localStorage.getItem(`${keyPrefix}_company_name`);
    const savedCurrency = localStorage.getItem(`${keyPrefix}_currency`);
    const savedTimezone = localStorage.getItem(`${keyPrefix}_timezone`);
    const savedCountry = localStorage.getItem(`${keyPrefix}_country`);
    const savedDateFormat = localStorage.getItem(`${keyPrefix}_date_format`);
    const savedSmtp = localStorage.getItem(`${keyPrefix}_smtp_server`);
    const savedPort = localStorage.getItem(`${keyPrefix}_smtp_port`);
    const savedEnc = localStorage.getItem(`${keyPrefix}_encryption`);
    const savedUser = localStorage.getItem(`${keyPrefix}_smtp_username`);
    const savedUoms = localStorage.getItem(`${keyPrefix}_uoms`);
    const savedRecHeader = localStorage.getItem(`${keyPrefix}_receipt_header`);
    const savedRecFooter = localStorage.getItem(`${keyPrefix}_receipt_footer`);
    const savedRecSize = localStorage.getItem(`${keyPrefix}_receipt_size`);

    let defaultEntityName = activeBranch?.name || "";
    let defaultEmail = "";
    try {
      const uStr = localStorage.getItem("user");
      if (uStr) {
        const u = JSON.parse(uStr);
        if (!defaultEntityName) defaultEntityName = u.company_name || u.name || "My Company";
        defaultEmail = u.email || "";
      }
    } catch {}

    setCompanyName(savedCompany || defaultEntityName || "My Workspace");
    const rawCur = savedCurrency || activeBranch?.currency || "USD";
    const normCur = rawCur.toUpperCase().includes("PKR")
      ? "PKR"
      : rawCur.toUpperCase().includes("USD")
      ? "USD"
      : rawCur.replace(/^[^A-Z]+/i, "").trim().toUpperCase() || "USD";
    setCurrency(normCur);
    if (savedTimezone) setTimezone(savedTimezone);
    if (savedCountry) {
      const byCode = WORLD_LOCALE_DATA.find((l) => l.code.toLowerCase() === savedCountry.toLowerCase());
      setCountry(byCode ? byCode.country : savedCountry);
    }
    if (savedDateFormat) setDateFormat(savedDateFormat);
    setSmtpServer(savedSmtp || "");
    if (savedPort) setSmtpPort(savedPort);
    if (savedEnc) setEncryption(savedEnc);
    setSmtpUser(savedUser || defaultEmail);
    setReceiptHeader(savedRecHeader || `Welcome to ${savedCompany || defaultEntityName || "Our Workspace"}`);
    if (savedRecFooter) setReceiptFooter(savedRecFooter);
    if (savedRecSize) setReceiptPaperSize(savedRecSize);
    if (savedUoms) {
      try { setUoms(JSON.parse(savedUoms)); } catch (e) {}
    }
    try {
      const savedMulti = localStorage.getItem(`${keyPrefix}_multinational_locales`);
      setMultiLocales(savedMulti ? JSON.parse(savedMulti) : []);
      const savedTax = localStorage.getItem(`${keyPrefix}_tax_fiscal`);
      if (savedTax) {
        const t = JSON.parse(savedTax);
        setTaxId(t.taxId || "");
        setSalesTaxRate(t.salesTaxRate || "0");
        setPurchaseTaxRate(t.purchaseTaxRate || "0");
        setFiscalStartMonth(t.fiscalStartMonth || "January");
        setInvoicePrefix(t.invoicePrefix || "INV/2026/");
      }
      const savedSec = localStorage.getItem(`${keyPrefix}_security`);
      if (savedSec) {
        const s = JSON.parse(savedSec);
        setSessionTimeoutMins(s.sessionTimeoutMins || "30");
        if (typeof s.enforceSingleSession === "boolean") setEnforceSingleSession(s.enforceSingleSession);
      }
      const savedSmtpExtra = localStorage.getItem(`${keyPrefix}_smtp_extra`);
      if (savedSmtpExtra) {
        const ex = JSON.parse(savedSmtpExtra);
        setSmtpFromName(ex.smtpFromName || "");
        setSmtpFromEmail(ex.smtpFromEmail || "");
        setSmtpPassword(ex.smtpPassword || "");
      }
      const savedRoles = localStorage.getItem(`${keyPrefix}_custom_roles`);
      if (savedRoles) {
        const parsedRoles = JSON.parse(savedRoles);
        if (Array.isArray(parsedRoles) && parsedRoles.length > 0) setCustomRoles(parsedRoles);
      } else {
        setCustomRoles(DEFAULT_CUSTOM_ROLES);
      }
      const savedMembers = localStorage.getItem(`${keyPrefix}_team_members`);
      if (savedMembers) {
        const parsedMembers = JSON.parse(savedMembers);
        if (Array.isArray(parsedMembers)) setTeamMembers(parsedMembers);
      } else {
        setTeamMembers([]);
      }
    } catch {}

    // Close locale dropdown when clicking outside
    const handleClickOutside = (e: MouseEvent) => {
      if (localeDropdownRef.current && !localeDropdownRef.current.contains(e.target as Node)) {
        setIsLocaleDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [activeBranch, getEntityStorageKey]);

  const handleSave = () => {
    setSaving(true);
    setTimeout(() => {
      const keyPrefix = getEntityStorageKey("settings");
      localStorage.setItem(`${keyPrefix}_company_name`, companyName);
      localStorage.setItem(`${keyPrefix}_currency`, currency);
      localStorage.setItem(`${keyPrefix}_timezone`, timezone);
      localStorage.setItem(`${keyPrefix}_country`, country);
      localStorage.setItem(`${keyPrefix}_date_format`, dateFormat);
      localStorage.setItem(`${keyPrefix}_smtp_server`, smtpServer);
      localStorage.setItem(`${keyPrefix}_smtp_port`, smtpPort);
      localStorage.setItem(`${keyPrefix}_encryption`, encryption);
      localStorage.setItem(`${keyPrefix}_smtp_username`, smtpUser);
      localStorage.setItem(`${keyPrefix}_uoms`, JSON.stringify(uoms));
      localStorage.setItem(`${keyPrefix}_receipt_header`, receiptHeader);
      localStorage.setItem(`${keyPrefix}_receipt_footer`, receiptFooter);
      localStorage.setItem(`${keyPrefix}_receipt_size`, receiptPaperSize);
      localStorage.setItem(`${keyPrefix}_multinational_locales`, JSON.stringify(multiLocales));
      localStorage.setItem(
        `${keyPrefix}_tax_fiscal`,
        JSON.stringify({ taxId, salesTaxRate, purchaseTaxRate, fiscalStartMonth, invoicePrefix })
      );
      localStorage.setItem(
        `${keyPrefix}_security`,
        JSON.stringify({ sessionTimeoutMins, enforceSingleSession })
      );
      localStorage.setItem(
        `${keyPrefix}_smtp_extra`,
        JSON.stringify({ smtpFromName, smtpFromEmail, smtpPassword })
      );
      if (activeBranch && companyName.trim()) {
        updateBranch(activeBranch.id, { name: companyName.trim(), currency });
      }
      setSaving(false);
      setSaveSuccessMsg("Settings saved for your entity!");
      setTimeout(() => setSaveSuccessMsg(null), 3500);
    }, 500);
  };

  const uniqueCurrencies = Array.from(
    new Map(WORLD_LOCALE_DATA.map((item) => [item.currency, `${item.currency} — ${item.currencyName}`])).entries()
  ).sort((a, b) => a[0].localeCompare(b[0]));

  const uniqueTimezones = Array.from(new Set(WORLD_LOCALE_DATA.map((item) => item.timezone))).sort();

  const applyPrimaryLocale = (nextCountry: string, nextCurrency: string, nextTimezone: string) => {
    setCountry(nextCountry);
    setCurrency(nextCurrency);
    setTimezone(nextTimezone);
    const keyPrefix = getEntityStorageKey("settings");
    try {
      localStorage.setItem(`${keyPrefix}_country`, nextCountry);
      localStorage.setItem(`${keyPrefix}_currency`, nextCurrency);
      localStorage.setItem(`${keyPrefix}_timezone`, nextTimezone);
    } catch {}
    if (activeBranch) {
      updateBranch(activeBranch.id, { currency: nextCurrency });
    }
    setSaveSuccessMsg(`Primary locale updated to ${nextCountry} (${nextCurrency} · ${nextTimezone})`);
    setTimeout(() => setSaveSuccessMsg(null), 3000);
  };

  const handleSelectLocale = (item: any) => {
    applyPrimaryLocale(item.country, item.currency, item.timezone);
    setSearchLocale(item.country);
    setIsLocaleDropdownOpen(false);
  };

  const handleAddUom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUomName.trim() || !newUomRatio) return;

    const newUom = {
      id: newUomName.toLowerCase().replace(/\s+/g, "-"),
      name: newUomName.trim(),
      category: newUomCat,
      ratio: parseFloat(newUomRatio) || 1.0,
      active: true
    };

    const updated = [...uoms, newUom];
    setUoms(updated);
    localStorage.setItem(`${getEntityStorageKey("settings")}_uoms`, JSON.stringify(updated));

    setNewUomName("");
    setNewUomRatio("1.0");
    setIsAddUomOpen(false);
  };

  const toggleUom = (id: string) => {
    const updated = uoms.map(u => u.id === id ? { ...u, active: !u.active } : u);
    setUoms(updated);
    localStorage.setItem(`${getEntityStorageKey("settings")}_uoms`, JSON.stringify(updated));
  };

  const deleteUom = (id: string) => {
    const updated = uoms.filter(u => u.id !== id);
    setUoms(updated);
    localStorage.setItem(`${getEntityStorageKey("settings")}_uoms`, JSON.stringify(updated));
  };

  const handleAddMultiLocale = () => {
    if (!newLocaleCountry.trim() || !newLocaleCurrency.trim() || !newLocaleTz.trim()) return;
    const entry: MultiLocale = {
      id: `loc_${Date.now()}`,
      country: newLocaleCountry.trim(),
      currency: newLocaleCurrency.trim().toUpperCase(),
      exchangeRate: newLocaleRate.trim() || "1.00",
      timezone: newLocaleTz.trim(),
      regionLabel: newLocaleRegion.trim() || "Regional Office",
    };
    const updated = [...multiLocales, entry];
    setMultiLocales(updated);
    try {
      localStorage.setItem(`${getEntityStorageKey("settings")}_multinational_locales`, JSON.stringify(updated));
    } catch {}
    setNewLocaleCountry("");
    setNewLocaleCurrency("");
    setNewLocaleRate("1.00");
    setNewLocaleTz("");
    setNewLocaleRegion("");
    setSaveSuccessMsg(`Added ${entry.country} (${entry.currency}) to ${activeBranch?.name || "this company"}!`);
    setTimeout(() => setSaveSuccessMsg(null), 3500);
  };

  const handleRemoveMultiLocale = (id: string) => {
    const updated = multiLocales.filter((m) => m.id !== id);
    setMultiLocales(updated);
    try {
      localStorage.setItem(`${getEntityStorageKey("settings")}_multinational_locales`, JSON.stringify(updated));
    } catch {}
  };

  const handlePromoteMultiLocale = (item: MultiLocale) => {
    const keyPrefix = getEntityStorageKey("settings");
    try {
      localStorage.setItem(`${keyPrefix}_country`, item.country);
      localStorage.setItem(`${keyPrefix}_currency`, item.currency);
      localStorage.setItem(`${keyPrefix}_timezone`, item.timezone);
    } catch {}
    setCountry(item.country);
    setCurrency(item.currency);
    setTimezone(item.timezone);
    if (activeBranch) {
      updateBranch(activeBranch.id, { currency: item.currency });
    }
    setSaveSuccessMsg(`Set ${item.country} (${item.currency} · ${item.timezone}) as Primary!`);
    setTimeout(() => setSaveSuccessMsg(null), 3500);
  };

  const tabs = [
    { id: "general", label: "General & Multinational", icon: Building2 },
    { id: "tax", label: "Tax & Fiscal Rules", icon: Receipt },
    { id: "pos", label: "POS Receipts", icon: Printer },
    { id: "uom", label: "Units of Measure", icon: Scale },
    { id: "email", label: "Email Setup (SMTP)", icon: Mail },
    { id: "users", label: "Users & Teams", icon: Globe },
    { id: "security", label: "Security & Sessions", icon: ShieldCheck },
    { id: "billing", label: "Billing & Plans", icon: CreditCard },
    { id: "backup", label: "Data Backup & Export", icon: Database },
  ];

  const filteredLocales = WORLD_LOCALE_DATA.filter(loc => 
    loc.country.toLowerCase().includes(searchLocale.toLowerCase()) ||
    loc.currency.toLowerCase().includes(searchLocale.toLowerCase()) ||
    loc.timezone.toLowerCase().includes(searchLocale.toLowerCase())
  );

  return (
    <div className="flex flex-col min-h-screen bg-[#0B101E] text-white overflow-x-hidden">
      <StandardModuleHeader
        moduleName="Settings"
        moduleIcon={<Settings size={20} />}
        menuItems={[]}
        searchPlaceholder="Search settings..."
      />

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden max-w-7xl mx-auto w-full px-4 sm:px-6 pb-20 gap-6">
        {/* Mobile Section Selector */}
        <div className="lg:hidden mt-4">
          <select
            value={activeTab}
            onChange={(e) => setActiveTab(e.target.value)}
            className="w-full bg-[#0F172A] border border-gray-700 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-white"
          >
            {tabs.map((t) => (
              <option key={t.id} value={t.id}>{t.label}</option>
            ))}
          </select>
        </div>

        {/* Desktop Sidebar */}
        <div className="hidden lg:block w-64 shrink-0 space-y-1 mt-4">
          <h2 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4 px-2">Configuration</h2>
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                activeTab === tab.id ? "bg-purple-600/20 text-purple-400" : "text-gray-400 hover:bg-white/5 hover:text-gray-200"
              }`}
            >
              <tab.icon size={18} className={activeTab === tab.id ? "text-purple-400" : "text-gray-500"} />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto mt-4">
          <div className="beraxis-bento-card p-6 sm:p-8 border border-white/10">
            <div className="flex justify-between items-center mb-8 pb-6 border-b border-gray-800">
              <div>
                <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                  {tabs.find(t => t.id === activeTab)?.label}
                </h1>
                <p className="text-sm text-gray-400 mt-1">Manage your platform configurations and preferences.</p>
              </div>
              {!["billing", "backup", "users"].includes(activeTab) && (
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white px-6 py-2.5 rounded-xl text-sm font-bold transition-colors shadow-lg shadow-purple-600/20 active:scale-95"
                >
                  <Save size={16} /> {saving ? "Saving..." : "Save Changes"}
                </button>
              )}
            </div>
            {saveSuccessMsg && (
              <div className="mb-6 flex items-center gap-2 rounded-xl bg-emerald-500/15 border border-emerald-500/30 px-4 py-3 text-sm font-semibold text-emerald-300">
                <CheckCircle2 size={16} /> {saveSuccessMsg}
              </div>
            )}

            {/* General Tab */}
            {activeTab === "general" && (
              <div className="space-y-6 max-w-3xl">
                {/* Isolated Micro-Database Cluster Status Card */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950/30 via-[#0F172A] to-purple-950/25 border border-emerald-500/30 shadow-lg">
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                        <Database size={18} />
                      </div>
                      <div>
                        <h4 className="text-sm font-bold text-white flex items-center gap-2">
                          Isolated Micro-Database Cluster
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                            Active Vault
                          </span>
                        </h4>
                        <p className="text-[11px] text-gray-400 mt-0.5">
                          Dedicated per-company / per-solo-user database partition — zero shared cross-tenant tables.
                        </p>
                      </div>
                    </div>
                    <span className="px-2.5 py-1 rounded-lg bg-[#0B101E] border border-purple-500/30 text-[11px] font-mono font-bold text-purple-300">
                      {clusterDiagnostics?.clusterId || activeBranch?.id || "CLS-PROVISIONING"}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-3 text-xs">
                    <div className="p-3 rounded-xl bg-[#0B101E]/80 border border-white/10">
                      <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">Isolation Mode</div>
                      <div className="font-bold text-emerald-300 mt-1 flex items-center gap-1.5">
                        <Lock size={12} />
                        {clusterDiagnostics?.isolationMode === "solo_individual"
                          ? "Solo Vault (0 Interlinked Users)"
                          : "Dedicated Company Cluster"}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#0B101E]/80 border border-white/10">
                      <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">Authorized Identities</div>
                      <div className="font-bold text-white mt-1">
                        {clusterDiagnostics?.isolationMode === "solo_individual"
                          ? "1 Solo Owner Only (Locked)"
                          : `${Math.max(1, clusterDiagnostics?.allowedEmails?.length || 1)} Authorized Member(s)`}
                      </div>
                    </div>
                    <div className="p-3 rounded-xl bg-[#0B101E]/80 border border-white/10">
                      <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">Vault Storage Engine</div>
                      <div className="font-bold text-cyan-300 mt-1 font-mono text-[11px]">
                        beraxis-tenant-clusters
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-white/10 flex flex-wrap items-center gap-1.5">
                    <span className="text-[10px] text-gray-400 font-semibold mr-1">Isolated Collections:</span>
                    {(clusterDiagnostics?.collections || [
                      "workspace_state",
                      "public_forms",
                      "form_submissions",
                      "crm_leads",
                      "calendar_events",
                      "discuss",
                      "approvals",
                      "team_members",
                    ]).map((col) => (
                      <span
                        key={col}
                        className="px-2 py-0.5 rounded-md bg-white/5 border border-white/10 text-[10px] font-mono text-gray-300"
                      >
                        {col}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Company Name</label>
                  <input 
                    type="text" 
                    value={companyName} 
                    onChange={e => setCompanyName(e.target.value)} 
                    className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 outline-none" 
                  />
                </div>

                {/* Searchable World Country, Currency, and Timezone Wizard */}
                <div className="p-5 bg-purple-900/10 border border-purple-500/25 rounded-2xl relative" ref={localeDropdownRef}>
                  <div className="flex items-center gap-2.5 mb-3">
                    <Globe size={18} className="text-purple-400" />
                    <div>
                      <h4 className="text-sm font-bold text-white">Searchable World Locale Wizard</h4>
                      <p className="text-[10px] text-gray-400 mt-0.5">Search any country to automatically configure national currency & timezone settings.</p>
                    </div>
                  </div>
                  <div className="relative">
                    <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                    <input 
                      type="text"
                      placeholder="Type country name (e.g. Canada, Germany, Pakistan)..."
                      value={searchLocale}
                      onChange={e => { setSearchLocale(e.target.value); setIsLocaleDropdownOpen(true); }}
                      onFocus={() => setIsLocaleDropdownOpen(true)}
                      className="w-full bg-[#0B101E] border border-gray-700 rounded-xl pl-10 pr-10 py-3 text-sm text-white focus:border-purple-500 outline-none transition-all"
                    />
                    {searchLocale && (
                      <button 
                        onClick={() => { setSearchLocale(""); setIsLocaleDropdownOpen(false); }}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                      >
                        <X size={15} />
                      </button>
                    )}
                  </div>

                  {/* Dropdown Results */}
                  {isLocaleDropdownOpen && (
                    <div className="absolute left-5 right-5 mt-1 max-h-56 bg-[#1A2236] border border-gray-700 rounded-xl overflow-y-auto z-20 shadow-2xl divide-y divide-white/5">
                      {filteredLocales.length === 0 ? (
                        <div className="p-4 text-center text-xs text-gray-500">No matching country or currency found.</div>
                      ) : (
                        filteredLocales.map((item, index) => (
                          <div 
                            key={index}
                            onClick={() => handleSelectLocale(item)}
                            className="p-3 hover:bg-purple-600/10 cursor-pointer flex items-center justify-between text-xs text-gray-300 transition-colors"
                          >
                            <span className="font-semibold text-white">{item.country} ({item.code})</span>
                            <span className="text-[10px] text-gray-400 font-mono">Currency: {item.currency} | Timezone: {item.timezone}</span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Primary Country / Region</label>
                    <select
                      value={country}
                      onChange={(e) => {
                        const val = e.target.value;
                        const match = WORLD_LOCALE_DATA.find((l) => l.country === val);
                        if (match) {
                          applyPrimaryLocale(match.country, match.currency, match.timezone);
                        } else {
                          setCountry(val);
                          try {
                            localStorage.setItem(`${getEntityStorageKey("settings")}_country`, val);
                          } catch {}
                        }
                      }}
                      className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-3.5 py-3 text-sm text-white focus:border-purple-500 outline-none cursor-pointer"
                    >
                      {!WORLD_LOCALE_DATA.some((l) => l.country === country) && country && (
                        <option value={country}>{country}</option>
                      )}
                      {WORLD_LOCALE_DATA.map((l) => (
                        <option key={l.code + l.country} value={l.country}>
                          {l.country} ({l.code})
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Primary Currency</label>
                    <select
                      value={currency}
                      onChange={(e) => {
                        const nextCur = e.target.value;
                        setCurrency(nextCur);
                        try {
                          localStorage.setItem(`${getEntityStorageKey("settings")}_currency`, nextCur);
                        } catch {}
                        if (activeBranch) {
                          updateBranch(activeBranch.id, { currency: nextCur });
                        }
                        setSaveSuccessMsg(`Workspace currency updated to ${nextCur}`);
                        setTimeout(() => setSaveSuccessMsg(null), 2500);
                      }}
                      className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-3.5 py-3 text-sm text-white focus:border-purple-500 outline-none cursor-pointer"
                    >
                      {!uniqueCurrencies.some(([code]) => code === currency) && currency && (
                        <option value={currency}>{currency}</option>
                      )}
                      {uniqueCurrencies.map(([code, label]) => (
                        <option key={code} value={code}>
                          {label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Primary Timezone</label>
                    <select
                      value={timezone}
                      onChange={(e) => {
                        const nextTz = e.target.value;
                        setTimezone(nextTz);
                        try {
                          localStorage.setItem(`${getEntityStorageKey("settings")}_timezone`, nextTz);
                        } catch {}
                      }}
                      className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-3.5 py-3 text-sm text-white focus:border-purple-500 outline-none cursor-pointer"
                    >
                      {!uniqueTimezones.includes(timezone) && timezone && (
                        <option value={timezone}>{timezone}</option>
                      )}
                      {uniqueTimezones.map((tz) => (
                        <option key={tz} value={tz}>
                          {tz}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Multinational Regions, Currencies & Timezones Manager */}
                <div className="p-5 bg-[#0F172A]/80 border border-cyan-500/30 rounded-2xl space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-bold text-white flex items-center gap-2">
                        <Globe size={16} className="text-cyan-400" />
                        Multinational Countries, Currencies &amp; Timezones ({activeBranch?.name || "Active Company"})
                      </h3>
                      <p className="text-xs text-gray-400 mt-0.5">
                        Add additional countries, operating currencies (with exchange rates), and regional timezones for this company.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-400 mb-1">Country</label>
                      <select
                        value={newLocaleCountry}
                        onChange={(e) => {
                          const val = e.target.value;
                          setNewLocaleCountry(val);
                          const match = WORLD_LOCALE_DATA.find((l) => l.country === val);
                          if (match) {
                            setNewLocaleCurrency(match.currency);
                            setNewLocaleTz(match.timezone);
                          }
                        }}
                        className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-3 py-2.5 text-xs text-white focus:border-cyan-500 outline-none cursor-pointer"
                      >
                        <option value="">Select country...</option>
                        {WORLD_LOCALE_DATA.map((l) => (
                          <option key={l.code + l.country} value={l.country}>
                            {l.country} ({l.code})
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-400 mb-1">Currency</label>
                      <select
                        value={newLocaleCurrency}
                        onChange={(e) => setNewLocaleCurrency(e.target.value)}
                        className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-3 py-2.5 text-xs text-white focus:border-cyan-500 outline-none cursor-pointer"
                      >
                        <option value="">Select currency...</option>
                        {uniqueCurrencies.map(([code, label]) => (
                          <option key={code} value={code}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-400 mb-1">Timezone</label>
                      <select
                        value={newLocaleTz}
                        onChange={(e) => setNewLocaleTz(e.target.value)}
                        className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-3 py-2.5 text-xs text-white focus:border-cyan-500 outline-none cursor-pointer"
                      >
                        <option value="">Select timezone...</option>
                        {uniqueTimezones.map((tz) => (
                          <option key={tz} value={tz}>
                            {tz}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-400 mb-1">Rate vs Primary</label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          placeholder="1.00"
                          value={newLocaleRate}
                          onChange={(e) => setNewLocaleRate(e.target.value)}
                          className="w-20 bg-[#1E293B] border border-gray-700 rounded-xl px-3 py-2.5 text-xs text-white focus:border-cyan-500 outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleAddMultiLocale}
                          className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white rounded-xl px-3 py-2.5 text-xs font-bold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <Plus size={14} /> Add
                        </button>
                      </div>
                    </div>
                  </div>

                  {multiLocales.length > 0 && (
                    <div className="border border-gray-800 rounded-xl divide-y divide-gray-800 bg-[#0B101E]">
                      {multiLocales.map((loc) => (
                        <div key={loc.id} className="px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-3">
                            <span className="font-bold text-white">{loc.country}</span>
                            <span className="px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 font-mono font-bold">{loc.currency} (1:{loc.exchangeRate})</span>
                            <span className="text-gray-400 font-mono">{loc.timezone}</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handlePromoteMultiLocale(loc)}
                              className="px-2.5 py-1 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 font-semibold cursor-pointer"
                            >
                              Set Primary
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveMultiLocale(loc.id)}
                              className="p-1 text-gray-500 hover:text-red-400 cursor-pointer"
                              title="Remove locale"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Date Format</label>
                  <select 
                    value={dateFormat} 
                    onChange={e => setDateFormat(e.target.value)}
                    className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 outline-none"
                  >
                    <option value="YYYY-MM-DD">YYYY-MM-DD (e.g. 2026-07-22)</option>
                    <option value="MM/DD/YYYY">MM/DD/YYYY (e.g. 07/22/2026)</option>
                    <option value="DD/MM/YYYY">DD/MM/YYYY (e.g. 22/07/2026)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Company Logo</label>
                  <div className="border-2 border-dashed border-gray-800 rounded-xl p-6 text-center hover:border-purple-500 transition-colors cursor-pointer bg-[#0F172A]">
                    <p className="text-sm text-gray-400">Drag and drop your logo here, or click to browse</p>
                    <p className="text-xs text-gray-500 mt-2">Recommended size: 512x512px</p>
                  </div>
                </div>
              </div>
            )}

            {/* Tax & Fiscal Rules Tab */}
            {activeTab === "tax" && (
              <div className="space-y-6 max-w-2xl">
                <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-2xl text-xs text-purple-200">
                  Configure Tax Registration, VAT/GST defaults, Fiscal Year Start, and Invoice Numbering for <strong className="text-white">{activeBranch?.name || "your company"}</strong>.
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Company Tax ID / VAT / EIN</label>
                    <input type="text" value={taxId} onChange={(e) => setTaxId(e.target.value)} placeholder="e.g. US-94-3829104" className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-4 py-3 text-white outline-none focus:border-purple-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Invoice Sequence Prefix</label>
                    <input type="text" value={invoicePrefix} onChange={(e) => setInvoicePrefix(e.target.value)} className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-4 py-3 text-white outline-none focus:border-purple-500" />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Default Sales Tax (%)</label>
                    <input type="number" step="0.1" value={salesTaxRate} onChange={(e) => setSalesTaxRate(e.target.value)} className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-4 py-3 text-white outline-none focus:border-purple-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Default Purchase Tax (%)</label>
                    <input type="number" step="0.1" value={purchaseTaxRate} onChange={(e) => setPurchaseTaxRate(e.target.value)} className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-4 py-3 text-white outline-none focus:border-purple-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Fiscal Year Start</label>
                    <select value={fiscalStartMonth} onChange={(e) => setFiscalStartMonth(e.target.value)} className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-4 py-3 text-white outline-none focus:border-purple-500">
                      <option>January</option>
                      <option>April</option>
                      <option>July</option>
                      <option>October</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Security & Sessions Tab */}
            {activeTab === "security" && (
              <div className="space-y-6 max-w-2xl">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Idle Session Timeout</label>
                  <select value={sessionTimeoutMins} onChange={(e) => setSessionTimeoutMins(e.target.value)} className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-4 py-3 text-white outline-none focus:border-purple-500">
                    <option value="15">15 Minutes (High Security)</option>
                    <option value="30">30 Minutes (Recommended)</option>
                    <option value="60">60 Minutes</option>
                  </select>
                </div>
                <label className="flex items-center justify-between p-4 rounded-2xl bg-[#1E293B] border border-gray-700 cursor-pointer">
                  <div>
                    <div className="text-sm font-bold text-white">Enforce Single Active Session Worldwide</div>
                    <div className="text-xs text-gray-400">Automatically sign out older sessions when logging in from a new device.</div>
                  </div>
                  <input type="checkbox" checked={enforceSingleSession} onChange={(e) => setEnforceSingleSession(e.target.checked)} className="w-4 h-4 accent-purple-500" />
                </label>
              </div>
            )}

            {/* POS Receipt Tab */}
            {activeTab === "pos" && (
              <div className="space-y-6 max-w-2xl">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Receipt Header Text</label>
                  <input 
                    type="text" 
                    value={receiptHeader} 
                    onChange={e => setReceiptHeader(e.target.value)} 
                    className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 outline-none"
                    placeholder="Welcome message or shop details..." 
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Receipt Footer Text</label>
                  <input 
                    type="text" 
                    value={receiptFooter} 
                    onChange={e => setReceiptFooter(e.target.value)} 
                    className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 outline-none"
                    placeholder="Thank you message, return policies, or social tags..." 
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Default Receipt Paper Size</label>
                  <select 
                    value={receiptPaperSize} 
                    onChange={e => setReceiptPaperSize(e.target.value)}
                    className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 outline-none"
                  >
                    <option value="58mm">Thermal Roll - 58mm (Ultra Compact POS)</option>
                    <option value="80mm">Thermal Roll - 80mm (Standard POS)</option>
                    <option value="A4">A4 / Letter (Standard Office Printer)</option>
                  </select>
                  <p className="text-xs text-gray-500 mt-2">Adjusts receipt formatting and column spacing when sending orders to the printer.</p>
                </div>
              </div>
            )}

            {/* Units of Measure Tab */}
            {activeTab === "uom" && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-bold text-white">Worldwide Units of Measure (UoM)</h3>
                    <p className="text-xs text-gray-400 mt-1">Configure standard conversion factors and ratios for purchase, sales, and manufacturing stock consumption.</p>
                  </div>
                  <button 
                    onClick={() => setIsAddUomOpen(true)}
                    className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition-all shadow-md"
                  >
                    <Plus size={14} /> Add UoM
                  </button>
                </div>

                <div className="galaxy-card overflow-hidden border border-gray-800">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-[#1E293B] text-[10px] uppercase tracking-widest text-gray-500 border-b border-gray-800">
                      <tr>
                        <th className="px-6 py-4">UoM Name</th>
                        <th className="px-6 py-4">Category</th>
                        <th className="px-6 py-4">Ratio (to Category Base)</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-800">
                      {uoms.map(u => (
                        <tr key={u.id} className="hover:bg-white/5 transition-colors">
                          <td className="px-6 py-4 font-semibold text-gray-200">{u.name}</td>
                          <td className="px-6 py-4 text-gray-400">{u.category}</td>
                          <td className="px-6 py-4 font-mono text-gray-500">{u.ratio}</td>
                          <td className="px-6 py-4">
                            <button 
                              onClick={() => toggleUom(u.id)}
                              className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${
                                u.active 
                                  ? "bg-green-500/10 text-green-400 border border-green-500/20" 
                                  : "bg-gray-500/10 text-gray-400 border border-gray-500/20"
                              }`}
                            >
                              {u.active ? "Active" : "Inactive"}
                            </button>
                          </td>
                          <td className="px-6 py-4 text-right">
                            <button 
                              onClick={() => deleteUom(u.id)}
                              className="text-gray-500 hover:text-red-400 p-1.5 rounded-lg hover:bg-white/5 transition-colors"
                              title="Delete UoM"
                            >
                              <Trash2 size={14} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {isAddUomOpen && (
                  <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
                    <div className="bg-[#1A2236] rounded-2xl p-6 w-full max-w-md border border-white/8 shadow-2xl">
                      <div className="flex items-center justify-between mb-5">
                        <h3 className="text-lg font-bold text-white">Add Unit of Measure</h3>
                        <button onClick={() => setIsAddUomOpen(false)} className="text-gray-500 hover:text-white">
                          <X size={18} />
                        </button>
                      </div>

                      <form onSubmit={handleAddUom} className="space-y-4">
                        <div>
                          <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">UoM Name *</label>
                          <input 
                            type="text" 
                            required
                            value={newUomName}
                            onChange={e => setNewUomName(e.target.value)}
                            placeholder="e.g. Liters (L) or Meters (m)" 
                            className="w-full bg-[#0F172A] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-purple-500 outline-none"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Category *</label>
                            <select 
                              value={newUomCat} 
                              onChange={e => setNewUomCat(e.target.value)}
                              className="w-full bg-[#0F172A] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-purple-500 outline-none"
                            >
                              <option value="Unit">Unit / Count</option>
                              <option value="Weight">Weight</option>
                              <option value="Volume">Volume</option>
                              <option value="Length">Length</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">Ratio to Base *</label>
                            <input 
                              type="number" 
                              step="0.0001"
                              required
                              value={newUomRatio}
                              onChange={e => setNewUomRatio(e.target.value)}
                              className="w-full bg-[#0F172A] border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-purple-500 outline-none"
                            />
                          </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-white/5">
                          <button type="button" onClick={() => setIsAddUomOpen(false)} className="px-4 py-2 text-sm text-gray-400">Cancel</button>
                          <button type="submit" className="bg-purple-600 text-white px-6 py-2 rounded-xl text-sm font-bold">Add UoM</button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Email Tab */}
            {activeTab === "email" && (
              <div className="space-y-6 max-w-2xl">
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">SMTP Server</label>
                  <input 
                    type="text" 
                    value={smtpServer} 
                    onChange={e => setSmtpServer(e.target.value)}
                    placeholder="e.g. smtp.gmail.com"
                    className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 outline-none" 
                  />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">SMTP Port</label>
                    <input 
                      type="text" 
                      value={smtpPort} 
                      onChange={e => setSmtpPort(e.target.value)}
                      className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 outline-none" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Encryption</label>
                    <select 
                      value={encryption} 
                      onChange={e => setEncryption(e.target.value)}
                      className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 outline-none"
                    >
                      <option value="tls">TLS</option>
                      <option value="ssl">SSL</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">SMTP Username</label>
                  <input 
                    type="text" 
                    value={smtpUser} 
                    onChange={e => setSmtpUser(e.target.value)}
                    className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 outline-none" 
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Sender Display Name</label>
                    <input type="text" value={smtpFromName} onChange={e => setSmtpFromName(e.target.value)} placeholder="e.g. Acme Billing" className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 outline-none" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Sender Email (From)</label>
                    <input type="email" value={smtpFromEmail} onChange={e => setSmtpFromEmail(e.target.value)} placeholder="billing@company.com" className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 outline-none" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">SMTP Password / App Token</label>
                  <input type="password" value={smtpPassword} onChange={e => setSmtpPassword(e.target.value)} placeholder="••••••••••••" className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-4 py-3 text-white focus:border-purple-500 outline-none" />
                </div>
                <div className="pt-4 border-t border-gray-800 space-y-4">
                  <h4 className="text-sm font-bold text-cyan-300">WhatsApp &amp; SMS Dispatch Webhooks</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-300 mb-1.5">WhatsApp Business Webhook URL</label>
                      <input type="url" value={whatsappWebhookUrl} onChange={e => setWhatsappWebhookUrl(e.target.value)} placeholder="https://hooks.example.com/whatsapp" className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-4 py-2.5 text-xs text-white focus:border-purple-500 outline-none" />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-300 mb-1.5">Twilio / SMS Webhook URL</label>
                      <input type="url" value={smsWebhookUrl} onChange={e => setSmsWebhookUrl(e.target.value)} placeholder="https://hooks.example.com/sms" className="w-full bg-[#1E293B] border border-gray-700 rounded-xl px-4 py-2.5 text-xs text-white focus:border-purple-500 outline-none" />
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={async () => {
                        const em = typeof window !== "undefined" ? (localStorage.getItem("user_email") || smtpUser || "") : "";
                        await fetch("/api/notifications/dispatch", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            action: "save_config",
                            company_id: activeBranch?.id || "default",
                            email: em,
                            whatsappWebhookUrl,
                            smsWebhookUrl,
                            senderName: smtpFromName,
                          }),
                        });
                        const res = await fetch("/api/notifications/dispatch", {
                          method: "POST",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            channel: "email",
                            company_id: activeBranch?.id || "default",
                            email: em,
                            to: em || smtpFromEmail,
                            subject: `BERAXIS Dispatch Test (${activeBranch?.name || "Workspace"})`,
                            text: "Your BERAXIS email & webhook dispatch channel is active.",
                          }),
                        });
                        const d = await res.json().catch(() => ({}));
                        setDispatchTestStatus(d.success ? `Saved & dispatched (${d.dispatch?.status || "queued"}) to ${d.dispatch?.recipient}` : "Failed to test dispatch");
                      }}
                      className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold cursor-pointer"
                    >
                      Save Webhooks &amp; Send Test Email
                    </button>
                    {dispatchTestStatus && <span className="text-xs text-emerald-400 font-semibold">{dispatchTestStatus}</span>}
                  </div>
                </div>
              </div>
            )}

            {/* Users & Teams Tab */}
            {activeTab === "users" && (
              <div className="space-y-6 max-w-3xl">
                <div className="p-5 bg-purple-900/10 border border-purple-500/20 rounded-2xl flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-white mb-1">
                      Entity Structure: {activeBranch?.entityType === "individual" ? "Individual Entity (Single User)" : "Company Organization"}
                    </h3>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      Create custom roles with granular module access and assign custom users to your workspace.
                    </p>
                  </div>
                  <Link
                    href="/team"
                    className="px-3.5 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-cyan-300 shrink-0"
                  >
                    Open Full Team Hub →
                  </Link>
                </div>

                {/* Custom Roles Builder */}
                <div className="p-5 bg-[#1E293B] border border-cyan-500/25 rounded-2xl space-y-4">
                  <div>
                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                      <ShieldCheck size={16} className="text-cyan-400" />
                      Custom Roles &amp; Module Permissions
                    </h4>
                    <p className="text-xs text-gray-400 mt-0.5">
                      Define custom roles (e.g. Warehouse Lead, Regional Director) and choose which modules they can access.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      placeholder="Custom Role Name (e.g. Warehouse Lead)"
                      value={newRoleName}
                      onChange={(e) => setNewRoleName(e.target.value)}
                      className="bg-[#0F172A] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-cyan-500 outline-none"
                    />
                    <input
                      type="text"
                      placeholder="Description (optional)"
                      value={newRoleDesc}
                      onChange={(e) => setNewRoleDesc(e.target.value)}
                      className="bg-[#0F172A] border border-gray-700 rounded-xl px-3.5 py-2.5 text-xs text-white focus:border-cyan-500 outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {ALL_SYSTEM_MODULES.map((mod) => {
                      const active = newRoleModules.includes(mod.key);
                      return (
                        <button
                          key={mod.key}
                          type="button"
                          onClick={() =>
                            setNewRoleModules((prev) =>
                              prev.includes(mod.key)
                                ? prev.filter((k) => k !== mod.key)
                                : [...prev, mod.key]
                            )
                          }
                          className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                            active
                              ? "bg-cyan-500/20 border-cyan-400/50 text-cyan-200"
                              : "bg-[#0F172A] border-gray-700 text-gray-400 hover:text-white"
                          }`}
                        >
                          {active ? "✓ " : "+ "}
                          {mod.name}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = newRoleName.trim();
                      if (!trimmed) return;
                      if (customRoles.some((r) => r.name.toLowerCase() === trimmed.toLowerCase())) {
                        setSaveSuccessMsg(`Role "${trimmed}" already exists.`);
                        setTimeout(() => setSaveSuccessMsg(null), 2500);
                        return;
                      }
                      const created: CustomRoleDefinition = {
                        id: `role-${Date.now()}`,
                        name: trimmed,
                        description: newRoleDesc.trim() || "Custom workspace role",
                        color: "cyan",
                        allowedModules: newRoleModules.length > 0 ? newRoleModules : ["pos"],
                        isSystem: false,
                      };
                      const nextRoles = [...customRoles, created];
                      setCustomRoles(nextRoles);
                      try {
                        localStorage.setItem(`${getEntityStorageKey("settings")}_custom_roles`, JSON.stringify(nextRoles));
                        localStorage.setItem("beraxis_custom_roles", JSON.stringify(nextRoles));
                      } catch {}
                      setInviteRole(created.name);
                      setNewRoleName("");
                      setNewRoleDesc("");
                      setSaveSuccessMsg(`Created custom role "${created.name}"!`);
                      setTimeout(() => setSaveSuccessMsg(null), 3000);
                    }}
                    className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <Plus size={14} /> Add Custom Role
                  </button>

                  {/* Existing Roles Pills */}
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-800">
                    {customRoles.map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0F172A] border border-gray-700 text-xs"
                      >
                        <span className="font-bold text-white">{r.name}</span>
                        <span className="text-[10px] text-gray-400">
                          {r.allowedModules.includes("*") ? "All Apps" : `${r.allowedModules.length} apps`}
                        </span>
                        {!r.isSystem && (
                          <button
                            type="button"
                            onClick={() => {
                              const nextRoles = customRoles.filter((x) => x.id !== r.id);
                              setCustomRoles(nextRoles);
                              try {
                                localStorage.setItem(`${getEntityStorageKey("settings")}_custom_roles`, JSON.stringify(nextRoles));
                                localStorage.setItem("beraxis_custom_roles", JSON.stringify(nextRoles));
                              } catch {}
                            }}
                            className="text-gray-500 hover:text-red-400 cursor-pointer"
                            title="Delete custom role"
                          >
                            <X size={12} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Invite / Assign Custom User */}
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!inviteEmail.trim()) return;
                    setInviting(true);
                    try {
                      const roleDef = customRoles.find((r) => r.name === inviteRole);
                      const token = typeof window !== "undefined" ? localStorage.getItem("token") : "";
                      const res = await fetch("/api/admin/users", {
                        method: "POST",
                        headers: {
                          "Content-Type": "application/json",
                          ...(token ? { Authorization: `Bearer ${token}` } : {}),
                        },
                        body: JSON.stringify({
                          email: inviteEmail.trim(),
                          name: inviteName.trim() || inviteEmail.split("@")[0],
                          company_name: activeBranch?.name || "Workspace",
                          role: inviteRole,
                          plan: isFreePlan ? "One App Free" : "Standard Plan ($1/mo Early Bird)",
                        }),
                      });
                      const data = await res.json().catch(() => ({}));
                      const newMember = {
                        name: inviteName.trim() || inviteEmail.split("@")[0],
                        email: inviteEmail.trim(),
                        role: inviteRole,
                        allowedModules: roleDef?.allowedModules || ["*"],
                      };
                      const nextMembers = [
                        newMember,
                        ...teamMembers.filter((m) => m.email.toLowerCase() !== newMember.email.toLowerCase()),
                      ];
                      setTeamMembers(nextMembers);
                      try {
                        localStorage.setItem(`${getEntityStorageKey("settings")}_team_members`, JSON.stringify(nextMembers));
                      } catch {}
                      setInviteEmail("");
                      setInviteName("");
                      setSaveSuccessMsg(
                        res.ok
                          ? `Assigned ${newMember.email} with role "${inviteRole}"!`
                          : data.error || `Assigned ${newMember.email} locally as "${inviteRole}".`
                      );
                      setTimeout(() => setSaveSuccessMsg(null), 3500);
                    } finally {
                      setInviting(false);
                    }
                  }}
                  className="p-5 bg-[#1E293B] border border-gray-700 rounded-2xl space-y-4"
                >
                  <h4 className="text-sm font-bold text-white">Add / Assign Custom User</h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Full Name"
                      value={inviteName}
                      onChange={(e) => setInviteName(e.target.value)}
                      className="bg-[#0F172A] border border-gray-700 rounded-xl px-3 py-2.5 text-xs text-white"
                    />
                    <input
                      type="email"
                      required
                      placeholder="user@company.com"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      className="bg-[#0F172A] border border-gray-700 rounded-xl px-3 py-2.5 text-xs text-white"
                    />
                    <select
                      value={inviteRole}
                      onChange={(e) => setInviteRole(e.target.value)}
                      className="bg-[#0F172A] border border-gray-700 rounded-xl px-3 py-2.5 text-xs text-white cursor-pointer"
                    >
                      {customRoles.map((r) => (
                        <option key={r.id} value={r.name}>
                          {r.name} {r.isSystem ? "" : "(Custom)"}
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="submit"
                    disabled={inviting}
                    className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold disabled:opacity-50 cursor-pointer"
                  >
                    {inviting ? "Assigning..." : "+ Assign User & Send Invite"}
                  </button>
                </form>

                {teamMembers.length > 0 && (
                  <div className="bg-[#1E293B] border border-gray-700 rounded-2xl divide-y divide-gray-800">
                    {teamMembers.map((m) => (
                      <div key={m.email} className="px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                        <div>
                          <div className="font-bold text-white">{m.name}</div>
                          <div className="text-gray-400">{m.email}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            value={m.role}
                            onChange={(e) => {
                              const nextRole = e.target.value;
                              const nextMembers = teamMembers.map((x) =>
                                x.email === m.email ? { ...x, role: nextRole } : x
                              );
                              setTeamMembers(nextMembers);
                              try {
                                localStorage.setItem(`${getEntityStorageKey("settings")}_team_members`, JSON.stringify(nextMembers));
                              } catch {}
                              setSaveSuccessMsg(`Updated ${m.name}'s role to ${nextRole}`);
                              setTimeout(() => setSaveSuccessMsg(null), 2500);
                            }}
                            className="bg-[#0F172A] border border-purple-500/30 rounded-lg px-2.5 py-1 text-xs text-purple-200 font-semibold cursor-pointer"
                          >
                            {customRoles.map((r) => (
                              <option key={r.id} value={r.name}>
                                {r.name}
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              const nextMembers = teamMembers.filter((x) => x.email !== m.email);
                              setTeamMembers(nextMembers);
                              try {
                                localStorage.setItem(`${getEntityStorageKey("settings")}_team_members`, JSON.stringify(nextMembers));
                              } catch {}
                            }}
                            className="p-1.5 text-gray-500 hover:text-red-400 cursor-pointer"
                            title="Remove user"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Billing & SaaS Plans Tab (Strictly Plan Purchase & Status — No Payment Gateway Integration) */}
            {activeTab === "billing" && (
              <div className="space-y-6">
                {/* Current Plan Banner */}
                <div className="p-6 rounded-2xl border border-purple-500/30 bg-gradient-to-r from-purple-900/20 via-indigo-900/15 to-transparent flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2.5 mb-2">
                      <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                        <CheckCircle2 size={12} /> {isFreePlan ? "FREE PLAN ACTIVE" : "PAID PLAN APPROVED"}
                      </span>
                      <span className="text-xs text-gray-400 font-mono">
                        Entity: {activeBranch?.name || companyName || "My Entity"}
                      </span>
                    </div>
                    <h3 className="text-xl font-black text-white">
                      {planTier === "free"
                        ? "One App Free Plan ($0.00)"
                        : planTier === "standard"
                        ? "Standard Full-Suite Plan ($1/mo Annual · $5/mo Monthly)"
                        : "Enterprise Multi-Company Plan"}
                    </h3>
                    <p className="text-xs text-gray-300 mt-1">
                      {isFreePlan
                        ? `Active Free App: ${(freePlanModule || activeBranch?.modules?.[0] || "/accounting").replace("/", "").toUpperCase()} + SETTINGS (Leads Pool requires a Paid Plan)`
                        : "All 28 ERP & CRM Apps + Verified Leads Pool Unlocked"}
                    </p>
                  </div>
                  <Link
                    href="/billing"
                    className="px-5 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white text-xs font-black uppercase tracking-wider shadow-lg shadow-purple-600/25 flex items-center gap-2 shrink-0 transition-all"
                  >
                    <Sparkles size={15} /> Buy / Upgrade Plan <ArrowRight size={14} />
                  </Link>
                </div>

                {/* Available Beraxis Plans to Buy */}
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider text-gray-400 mb-3">
                    Available Beraxis Subscription Plans
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Free Plan */}
                    <div className={`p-5 rounded-2xl border ${planTier === "free" ? "border-purple-500 bg-purple-500/10" : "border-gray-800 bg-[#141A28]"} flex flex-col justify-between`}>
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-bold text-white">One App Free</span>
                          {planTier === "free" && <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">Current</span>}
                        </div>
                        <div className="text-2xl font-black text-white mb-1">$0 <span className="text-xs font-normal text-gray-400">/ forever</span></div>
                        <p className="text-xs text-gray-400 mb-4">1 Major App of your choice + Settings. Leads Pool is not included.</p>
                      </div>
                      <Link
                        href="/billing"
                        className="w-full py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-center text-xs font-bold text-gray-300 transition-colors"
                      >
                        {planTier === "free" ? "Active Plan" : "View Plan"}
                      </Link>
                    </div>

                    {/* Standard Plan */}
                    <div className={`p-5 rounded-2xl border ${planTier === "standard" ? "border-emerald-500 bg-emerald-500/10" : "border-purple-500/40 bg-[#141A28]"} flex flex-col justify-between`}>
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-bold text-white">Standard Plan</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-300">96% OFF</span>
                        </div>
                        <div className="text-2xl font-black text-white mb-1">$1.00 <span className="text-xs font-normal text-gray-400">/ mo (Annual) or $5/mo</span></div>
                        <p className="text-xs text-gray-400 mb-4">All 28 ERP/CRM Apps + 1,500 Verified Leads Pool credits/mo.</p>
                      </div>
                      <a
                        href="/checkout?plan=standard&billing=annual"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-center text-xs font-bold text-white transition-colors shadow-md"
                      >
                        {planTier === "standard" ? "Manage / Renew Plan" : "Buy Standard Plan (Creem) →"}
                      </a>
                    </div>

                    {/* Custom Plan */}
                    <div className={`p-5 rounded-2xl border ${planTier === "premium" ? "border-emerald-500 bg-emerald-500/10" : "border-gray-800 bg-[#141A28]"} flex flex-col justify-between`}>
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-bold text-white">Custom Plan</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">Multi-Company</span>
                        </div>
                        <div className="text-2xl font-black text-white mb-1">$37.40 <span className="text-xs font-normal text-gray-400">/ mo (Annual) or $46.80/mo</span></div>
                        <p className="text-xs text-gray-400 mb-4">3 Companies included + 5,000+ Leads Pool credits/mo + Beraxis Studio.</p>
                      </div>
                      <a
                        href="/checkout?plan=custom&billing=annual"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-center text-xs font-bold text-white transition-colors"
                      >
                        {planTier === "premium" ? "Manage Custom Plan" : "Buy Custom Plan (Creem) →"}
                      </a>
                    </div>
                  </div>
                </div>

                {/* Strict Super Admin Gateway & POS Machine Terminal Policy */}
                <div className="p-4 rounded-xl bg-[#0F172A] border border-gray-800 flex items-start gap-3">
                  <ShieldCheck size={18} className="text-purple-400 shrink-0 mt-0.5" />
                  <div className="text-xs text-gray-400 leading-relaxed">
                    <strong className="text-gray-200">Platform Billing & Payment Policy:</strong> All SaaS subscription payments and payment gateways are centrally operated by the <strong className="text-white">Beraxis Super Admin</strong>. Workspace accounts cannot integrate external payment gateways to collect online payments. Within your workspace apps, you can view accounting figures and physical POS terminal machine transaction statuses (<span className="text-emerald-400 font-semibold">Approved</span> / <span className="text-rose-400 font-semibold">Not Approved</span>) only.
                  </div>
                </div>
              </div>
            )}

            {/* Data Backup & Portability Center */}
            {activeTab === "backup" && (
              <DataExportCenter />
            )}

          </div>
        </div>
      </div>
    </div>
  );
}

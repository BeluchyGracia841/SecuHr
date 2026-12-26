"use client";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type React from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Activity,
  Banknote,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  Calendar,
  Check,
  ChevronDown,
  Database,
  FileText,
  Gavel,
  GitBranch,
  Globe,
  Heart,
  HeartHandshake,
  Key,
  ListTodo,
  LogOut,
  MapPin,
  Megaphone,
  Menu,
  MoreHorizontal,
  Package,
  Receipt,
  Settings,
  ShieldCheck,
  User,
  UserCog,
  UserPlus,
  Users,
  X,
  Zap,
} from "lucide-react";
import ProfilePopup from "./profil-popup";
// The square mark, not the landscape lockup: the bar draws its own wordmark.
import logo from "@/assets/SecuHR-logo.png";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "./ui/tooltip";
import { getBranches } from "@/service/branch-service";
import { authService } from "@/service/auth-service";
import { BRANCH_KEY } from "@/api/axiosInstance";
import { cn } from "@/lib/utils";
import {
  canAccessModule,
  isUserRole,
  ROLE_LABELS,
  type ModuleName,
  type UserRole,
} from "@/lib/access-control";

/** Readable name of a role, falling back to the raw value if it is unknown. */
const roleLabel = (role: string | undefined): string =>
  isUserRole(role) ? ROLE_LABELS[role] : (role ?? "");

// --- Types -----------------------------------------------------------------

type IconType = React.ComponentType<{ className?: string }>;

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
  avatar: string;
  notifications: number;
}

interface Branch {
  id: number;
  name: string;
  location: string;
}

type Language = "fr" | "en";

interface SharedHeaderProps {
  title?: string;
  description?: string;
  showBackButton?: boolean;
  children?: React.ReactNode;
  userRole?: UserRole;
  currentUser?: User;
  branches?: Branch[];
  currentBranch?: Branch;
}

/**
 * The menu is one tree, so the top bar and the mobile panel render exactly the
 * same entries and a new screen only has to be declared once. A node is either
 * a link or a branch holding more nodes; nesting is unlimited, in practice the
 * spec never goes past "module > entry > action".
 */
type NavNode =
  | { kind: "link"; label: string; path: string; icon: IconType }
  | { kind: "branch"; label: string; icon: IconType; children: NavNode[] };

interface NavGroup {
  label: string;
  icon: IconType;
  /** The permission that decides whether the group is shown at all. */
  module: ModuleName;
  children: NavNode[];
}

const link = (label: string, path: string, icon: IconType): NavNode => ({
  kind: "link",
  label,
  path,
  icon,
});

/** The "Liste / Nouveau" pair almost every entry of the spec is made of. */
const listAndNew = (
  label: string,
  icon: IconType,
  paths: { list: string; new: string },
): NavNode => ({
  kind: "branch",
  label,
  icon,
  children: [link("Liste", paths.list, ListTodo), link("Nouveau", paths.new, UserPlus)],
});

// --- Menu ------------------------------------------------------------------

const NAV_GROUPS: NavGroup[] = [
  {
    label: "Ressources Humaines",
    icon: Users,
    module: "hr",
    children: [
      listAndNew("Aspirant", FileText, {
        list: "/hr/applicants/list",
        new: "/hr/applicants/new",
      }),
      listAndNew("Employé", User, {
        list: "/hr/employees/list",
        new: "/hr/employees/new",
      }),
      listAndNew("Tierce Référence", Users, {
        list: "/hr/references/list",
        new: "/hr/references/new",
      }),
      listAndNew("Médecins de famille", HeartHandshake, {
        list: "/hr/medecins/list",
        new: "/hr/medecins/new",
      }),
      {
        kind: "branch",
        label: "Présence",
        icon: Calendar,
        children: [
          link("Horaires de la semaine", "/hr/schedules", Calendar),
          link("Temps de travail", "/hr/worktime", Activity),
          link("Congés des employés", "/hr/leaves", ListTodo),
        ],
      },
      {
        kind: "branch",
        label: "Registres",
        icon: BookOpen,
        children: [
          link("Affectations", "/hr/assignments", MapPin),
          link("Salaires", "/hr/salaries", Banknote),
          link("Prêts des employés", "/hr/loans", Banknote),
          link("Bénéfices des employés", "/hr/benefits", Heart),
          link("Déductibles des employés", "/hr/deductibles", Receipt),
          link("Sanctions des employés", "/hr/sanctions", Gavel),
        ],
      },
    ],
  },
  {
    label: "Paie",
    icon: Banknote,
    module: "payroll",
    children: [
      link("Liste", "/hr/payroll/list", ListTodo),
      link("Nouveau", "/hr/payroll/new", UserPlus),
      link("Activation", "/hr/payroll/activation", Zap),
    ],
  },
  {
    label: "Inventaire",
    icon: Package,
    module: "inventory",
    children: [
      listAndNew("Armes à Feu", ShieldCheck, {
        list: "/inventory/weapons/list",
        new: "/inventory/weapons/new",
      }),
      listAndNew("Munitions", Package, {
        list: "/inventory/ammunition/list",
        new: "/inventory/ammunition/new",
      }),
      listAndNew("Équipements", Package, {
        list: "/inventory/equipment/list",
        new: "/inventory/equipment/new",
      }),
      listAndNew("Véhicules", MapPin, {
        list: "/inventory/vehicles/list",
        new: "/inventory/vehicles/new",
      }),
      {
        kind: "branch",
        label: "Mouvements de Stock",
        icon: Activity,
        children: [
          link("Entrées", "/inventory/stock-in/list", ListTodo),
          link("Nouvelle Entrée", "/inventory/stock-in/new", UserPlus),
          link("Assignations", "/inventory/stock-assigned/list", ListTodo),
          link("Nouvelle Assignation", "/inventory/stock-assigned/new", UserPlus),
          link("Sorties", "/inventory/stock-out/list", ListTodo),
          link("Nouvelle Sortie", "/inventory/stock-out/new", UserPlus),
        ],
      },
      {
        kind: "branch",
        label: "Rapports et journaux",
        icon: BarChart3,
        children: [
          link("Rapports", "/inventory/report", BarChart3),
          link("Résumé des statuts", "/inventory/status-sum/list", ListTodo),
          link("Journal des statuts", "/inventory/status-logs", FileText),
          link("Journal des assignations", "/inventory/assignment-logs", FileText),
        ],
      },
    ],
  },
  {
    label: "Paramètres",
    icon: Settings,
    module: "settings",
    children: [
      link("Siège Social", "/siege-social", Building2),
      listAndNew("Utilisateur", UserCog, {
        new: "/settings/users/new",
        list: "/settings/users/list",
      }),
      listAndNew("Département", Users, {
        new: "/settings/departments/new",
        list: "/settings/departments/list",
      }),
      listAndNew("Fonction", Zap, {
        new: "/settings/functions/new",
        list: "/settings/functions/list",
      }),
      listAndNew("Horaire", Calendar, {
        new: "/settings/schedules/new",
        list: "/settings/schedules/list",
      }),
      link("Heures supplémentaires", "/settings/overtimes", Calendar),
      listAndNew("Bénéfices et avantages", Heart, {
        new: "/settings/benefits/new",
        list: "/settings/benefits/list",
      }),
      listAndNew("Prêts et Avances", Banknote, {
        new: "/settings/loans/new",
        list: "/settings/loans/list",
      }),
      listAndNew("Déductions", Receipt, {
        new: "/settings/deductions/new",
        list: "/settings/deductions/list",
      }),
      listAndNew("Sanction", Gavel, {
        new: "/settings/sanctions/new",
        list: "/settings/sanctions/list",
      }),
      listAndNew("Congé", Calendar, {
        new: "/settings/leaves/new",
        list: "/settings/leaves/list",
      }),
      listAndNew("Postes de Travail", MapPin, {
        new: "/settings/workstations/new",
        list: "/settings/workstations/list",
      }),
    ],
  },
  {
    label: "Branches",
    icon: Building2,
    module: "branch",
    children: [
      link("Liste des branches", "/branches", ListTodo),
      link("Nouvelle branche", "/branches/new", Building2),
    ],
  },
  {
    label: "Communication",
    icon: Megaphone,
    module: "communication",
    children: [
      link("Messages", "/communication/messages", BookOpen),
      link("Annonces", "/communication/announcements", Activity),
    ],
  },
  {
    label: "Documentation",
    icon: BookOpen,
    module: "documentation",
    children: [link("Documents", "/documentation", FileText)],
  },
  {
    label: "Administration",
    icon: Database,
    module: "system",
    children: [
      {
        kind: "branch",
        label: "Log",
        icon: ListTodo,
        children: [
          link("Système", "/logs/system", Activity),
          link("Accès", "/logs/access", UserCog),
        ],
      },
      {
        kind: "branch",
        label: "Paramètres Système",
        icon: Settings,
        children: [
          link("Tableau de Bord", "/settings/system-settings/list", Settings),
          link("Configuration", "/settings/system-settings/system-config", Settings),
          link("Clés API", "/settings/system-settings/api-keys", Key),
          link("Sauvegarde", "/settings/system-settings/backup-restore", Database),
          link("Import CSV", "/settings/system-settings/import", FileText),
          link("Audit", "/settings/system-settings/audit-logs", FileText),
          link("Maintenance", "/settings/system-settings/maintenance", Zap),
          link("Santé", "/settings/system-settings/health", BarChart3),
        ],
      },
    ],
  },
];

// --- Active route ----------------------------------------------------------

/**
 * The section a link belongs to: "/hr/employees/list" and "/hr/employees/new"
 * both live under "/hr/employees", so editing "/hr/employees/modify/E001"
 * still lights up the "Employé" entry.
 */
const sectionOf = (path: string): string => path.replace(/\/(list|new)$/, "");

const isUnder = (pathname: string, path: string): boolean =>
  pathname === path || pathname.startsWith(`${path}/`);

const nodeLinks = (node: NavNode): string[] =>
  node.kind === "link" ? [node.path] : node.children.flatMap(nodeLinks);

/** A link only lights up on its own route, a branch on its whole section. */
const isNodeActive = (pathname: string, node: NavNode): boolean =>
  node.kind === "link"
    ? pathname === node.path
    : node.children.some((child) => isNodeActive(pathname, child));

const isSectionActive = (pathname: string, node: NavNode): boolean =>
  nodeLinks(node).some((path) => isUnder(pathname, sectionOf(path)));

// --- Shared styles ---------------------------------------------------------

const navTrigger =
  "group relative inline-flex items-center gap-2 h-10 px-3 rounded-lg text-sm font-medium " +
  "text-white/75 transition-colors hover:bg-white/10 hover:text-white " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6600]/60 " +
  "data-[state=open]:bg-white/10 data-[state=open]:text-white";

const iconButton =
  "relative inline-flex items-center justify-center h-9 w-9 rounded-lg text-white/75 " +
  "transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none " +
  "focus-visible:ring-2 focus-visible:ring-[#ff6600]/60 data-[state=open]:bg-white/10";

// --- Desktop menu ----------------------------------------------------------

const DesktopNode = ({
  node,
  pathname,
  onNavigate,
}: {
  node: NavNode;
  pathname: string;
  onNavigate: (path: string) => void;
}) => {
  const { t } = useTranslation(["sidebar", "common"]);
  const active = isNodeActive(pathname, node);

  if (node.kind === "link") {
    return (
      <DropdownMenuItem
        onClick={() => onNavigate(node.path)}
        className={cn("gap-2", active && "text-[#ff6600] font-medium")}
      >
        <node.icon className="h-4 w-4 shrink-0 opacity-70" />
        <span className="flex-1 truncate">{t(node.label)}</span>
        {active && <Check className="h-3.5 w-3.5 shrink-0" />}
      </DropdownMenuItem>
    );
  }

  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger className={cn("gap-2", active && "text-[#ff6600] font-medium")}>
        <node.icon className="h-4 w-4 shrink-0 opacity-70" />
        <span className="flex-1 truncate">{t(node.label)}</span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent className="w-56">
        {node.children.map((child, index) => (
          <DesktopNode key={index} node={child} pathname={pathname} onNavigate={onNavigate} />
        ))}
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  );
};

/**
 * What a top-level trigger holds. Shared with the hidden measuring row, so the
 * widths used to decide what fits are the real ones.
 */
const NavTriggerInner = ({
  icon: Icon,
  label,
  active,
}: {
  icon: IconType;
  label: string;
  active: boolean;
}) => (
  <>
    <Icon
      className={cn(
        "h-4 w-4 shrink-0 transition-colors",
        active ? "text-[#ff6600]" : "text-white/60 group-hover:text-[#ff6600]",
      )}
    />
    <span className="hidden xl:inline whitespace-nowrap">{label}</span>
    <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-60 transition-transform group-data-[state=open]:rotate-180" />
    {active && (
      <span className="pointer-events-none absolute inset-x-2 -bottom-[7px] h-0.5 rounded-full bg-[#ff6600]" />
    )}
  </>
);

const isGroupActive = (pathname: string, group: NavGroup): boolean =>
  group.children.some((child) => isSectionActive(pathname, child));

const DesktopNavGroup = ({
  group,
  pathname,
  onNavigate,
}: {
  group: NavGroup;
  pathname: string;
  onNavigate: (path: string) => void;
}) => {
  const { t } = useTranslation(["sidebar", "common"]);
  const active = isGroupActive(pathname, group);
  const label = t(group.label);

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger
            className={cn(navTrigger, active && "bg-white/10 text-white")}
            aria-label={label}
          >
            <NavTriggerInner icon={group.icon} label={label} active={active} />
          </DropdownMenuTrigger>
        </TooltipTrigger>
        {/* The label is hidden under xl, where the icon alone has to carry it. */}
        <TooltipContent side="bottom" className="xl:hidden">
          {label}
        </TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="start" sideOffset={10} className="w-60">
        <DropdownMenuLabel className="text-xs uppercase tracking-wide text-muted-foreground">
          {label}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {group.children.map((child, index) => (
          <DesktopNode key={index} node={child} pathname={pathname} onNavigate={onNavigate} />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

/** The groups that did not fit, kept reachable behind one more trigger. */
const OverflowNavMenu = ({
  groups,
  pathname,
  onNavigate,
}: {
  groups: NavGroup[];
  pathname: string;
  onNavigate: (path: string) => void;
}) => {
  const { t } = useTranslation(["sidebar", "common"]);
  const active = groups.some((group) => isGroupActive(pathname, group));

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(navTrigger, "shrink-0", active && "bg-white/10 text-white")}
        aria-label={t("Plus")}
      >
        <MoreHorizontal
          className={cn("h-4 w-4 shrink-0", active ? "text-[#ff6600]" : "text-white/60")}
        />
        <span className="hidden xl:inline whitespace-nowrap">{t("Plus")}</span>
        {active && (
          <span className="pointer-events-none absolute inset-x-2 -bottom-[7px] h-0.5 rounded-full bg-[#ff6600]" />
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={10} className="w-60">
        {groups.map((group) => (
          <DropdownMenuSub key={group.label}>
            <DropdownMenuSubTrigger
              className={cn("gap-2", isGroupActive(pathname, group) && "text-[#ff6600] font-medium")}
            >
              <group.icon className="h-4 w-4 shrink-0 opacity-70" />
              <span className="flex-1 truncate">{t(group.label)}</span>
            </DropdownMenuSubTrigger>
            <DropdownMenuSubContent className="w-56">
              {group.children.map((child, index) => (
                <DesktopNode key={index} node={child} pathname={pathname} onNavigate={onNavigate} />
              ))}
            </DropdownMenuSubContent>
          </DropdownMenuSub>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

/** Width of the gap between two triggers, in pixels (Tailwind gap-0.5). */
const NAV_GAP = 2;

const DesktopNav = ({
  groups,
  pathname,
  onNavigate,
}: {
  groups: NavGroup[];
  pathname: string;
  onNavigate: (path: string) => void;
}) => {
  const { t, i18n } = useTranslation(["sidebar", "common"]);
  const containerRef = useRef<HTMLDivElement>(null);
  const measureRef = useRef<HTMLDivElement>(null);
  const [visibleCount, setVisibleCount] = useState(groups.length);

  // How many triggers fit is a question of pixels, not of breakpoints: a role
  // with seven modules, a long translation or a narrow window would otherwise
  // push entries under the branch and account controls. The hidden row gives
  // the real widths; what does not fit moves into the "Plus" menu.
  useLayoutEffect(() => {
    const container = containerRef.current;
    const measurer = measureRef.current;
    if (!container || !measurer) return;

    const recompute = () => {
      const measured = Array.from(measurer.children).map((child) => (child as HTMLElement).offsetWidth);
      // The last child of the measuring row is the "Plus" trigger, not a group.
      const moreWidth = measured[measured.length - 1] ?? 0;
      const widths = measured.slice(0, -1);
      const available = container.clientWidth;
      if (!available || widths.length === 0) return;

      const widthOf = (count: number) =>
        widths.slice(0, count).reduce((total, width, index) => total + width + (index ? NAV_GAP : 0), 0);

      let count = widths.length;
      while (count > 0 && widthOf(count) > available) count--;

      // Dropping one group costs the room the "Plus" trigger then needs.
      while (count > 0 && count < widths.length && widthOf(count) + NAV_GAP + moreWidth > available) {
        count--;
      }
      setVisibleCount(count);
    };

    recompute();
    const observer = new ResizeObserver(recompute);
    observer.observe(container);
    return () => observer.disconnect();
  }, [groups, i18n.language]);

  const visible = groups.slice(0, visibleCount);
  const overflow = groups.slice(visibleCount);

  return (
    <div ref={containerRef} className="relative hidden lg:flex items-center min-w-0 flex-1 overflow-hidden">
      {/* "invisible" rather than "opacity-0": the row keeps its layout, so the
          widths are real, but it leaves the text of the page and the tab order. */}
      <div
        ref={measureRef}
        aria-hidden
        className="pointer-events-none invisible absolute left-0 top-0 flex items-center gap-0.5"
      >
        {groups.map((group) => (
          <span key={group.label} className={navTrigger}>
            <NavTriggerInner icon={group.icon} label={t(group.label)} active={false} />
          </span>
        ))}
        <span className={navTrigger}>
          <MoreHorizontal className="h-4 w-4 shrink-0" />
          <span className="hidden xl:inline whitespace-nowrap">{t("Plus")}</span>
        </span>
      </div>
      <nav className="flex items-center gap-0.5" aria-label={t("Main navigation")}>
        {visible.map((group) => (
          <DesktopNavGroup
            key={group.label}
            group={group}
            pathname={pathname}
            onNavigate={onNavigate}
          />
        ))}
        {overflow.length > 0 && (
          <OverflowNavMenu groups={overflow} pathname={pathname} onNavigate={onNavigate} />
        )}
      </nav>
    </div>
  );
};

// --- Mobile menu -----------------------------------------------------------

const MobileNode = ({
  node,
  pathname,
  onNavigate,
  depth = 0,
}: {
  node: NavNode;
  pathname: string;
  onNavigate: (path: string) => void;
  depth?: number;
}) => {
  const { t } = useTranslation(["sidebar", "common"]);
  const active = isNodeActive(pathname, node);
  const [open, setOpen] = useState(() => isSectionActive(pathname, node));
  const indent = ["pl-3", "pl-7", "pl-11"][Math.min(depth, 2)];

  if (node.kind === "link") {
    return (
      <button
        type="button"
        onClick={() => onNavigate(node.path)}
        className={cn(
          "w-full flex items-center gap-2.5 h-10 pr-3 rounded-lg text-sm transition-colors",
          indent,
          active
            ? "bg-white/10 text-[#ff6600] font-medium"
            : "text-white/70 hover:bg-white/10 hover:text-white",
        )}
      >
        <node.icon className="h-4 w-4 shrink-0 opacity-70" />
        <span className="truncate">{t(node.label)}</span>
      </button>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className={cn(
          "w-full flex items-center gap-2.5 h-10 pr-3 rounded-lg text-sm transition-colors",
          indent,
          active ? "text-[#ff6600] font-medium" : "text-white/80 hover:bg-white/10 hover:text-white",
        )}
      >
        <node.icon className="h-4 w-4 shrink-0 text-[#ff6600]" />
        <span className="flex-1 text-left truncate">{t(node.label)}</span>
        <ChevronDown
          className={cn("h-4 w-4 shrink-0 opacity-60 transition-transform", open && "rotate-180")}
        />
      </button>
      {open && (
        <div className="mt-0.5 space-y-0.5">
          {node.children.map((child, index) => (
            <MobileNode
              key={index}
              node={child}
              pathname={pathname}
              onNavigate={onNavigate}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
};

// --- Right-hand controls ---------------------------------------------------

const LANGUAGES: { value: Language; label: string; short: string }[] = [
  { value: "fr", label: "Français", short: "FR" },
  { value: "en", label: "English", short: "EN" },
];

const LanguageSelector = ({
  currentLanguage,
  onChange,
}: {
  currentLanguage: Language;
  onChange: (lang: Language) => void;
}) => {
  const { t } = useTranslation("sidebar");
  const current = LANGUAGES.find((lang) => lang.value === currentLanguage) ?? LANGUAGES[0];

  return (
    <DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger
            className={cn(iconButton, "w-auto gap-1.5 px-2")}
            aria-label={t("Langue")}
          >
            <Globe className="h-4 w-4 shrink-0" />
            <span className="text-xs font-semibold tracking-wide">{current.short}</span>
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent side="bottom">{t("Langue")}</TooltipContent>
      </Tooltip>
      <DropdownMenuContent align="end" sideOffset={10} className="w-44">
        <DropdownMenuLabel className="text-xs uppercase tracking-wide text-muted-foreground">
          {t("Langue")}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {LANGUAGES.map((lang) => (
          <DropdownMenuItem
            key={lang.value}
            onClick={() => onChange(lang.value)}
            className={cn("gap-2", currentLanguage === lang.value && "text-[#ff6600] font-medium")}
          >
            <span className="flex-1">{lang.label}</span>
            {currentLanguage === lang.value && <Check className="h-3.5 w-3.5" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const BranchSwitcher = ({
  branches,
  currentBranch,
  canSwitch,
  onSwitch,
}: {
  branches: Branch[];
  currentBranch: Branch;
  canSwitch: boolean;
  onSwitch: (branch: Branch) => void;
}) => {
  const { t } = useTranslation("sidebar");

  // Only a super admin may work on another branch; everyone else just needs to
  // see which one they are looking at, so it stays a label, not a menu that
  // would answer nothing when clicked.
  if (!canSwitch) {
    return (
      <div className="hidden md:flex items-center gap-2 h-9 px-3 rounded-lg bg-white/5 text-sm text-white/70">
        <Building2 className="h-4 w-4 shrink-0 text-[#ff6600]" />
        <span className="max-w-[12rem] truncate">{t(currentBranch.name)}</span>
      </div>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "group relative hidden md:inline-flex items-center gap-2 h-9 px-3 rounded-lg bg-white/5 text-sm",
          "text-white/80 transition-colors hover:bg-white/10 hover:text-white",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6600]/60",
          "data-[state=open]:bg-white/10",
        )}
        aria-label={t("Changer de branche")}
      >
        <GitBranch className="h-4 w-4 shrink-0 text-[#ff6600]" />
        <span className="max-w-[12rem] truncate">{t(currentBranch.name)}</span>
        <ChevronDown className="h-3.5 w-3.5 shrink-0 opacity-60 transition-transform group-data-[state=open]:rotate-180" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={10} className="w-72">
        <DropdownMenuLabel className="text-xs uppercase tracking-wide text-muted-foreground">
          {t("Changer de branche")}
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {branches.map((branch) => (
          <DropdownMenuItem
            key={branch.id}
            onClick={() => onSwitch(branch)}
            className={cn("gap-2", branch.id === currentBranch.id && "text-[#ff6600]")}
          >
            <Building2 className="h-4 w-4 shrink-0 opacity-70" />
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium">{t(branch.name)}</div>
              {branch.location && (
                <div className="truncate text-xs text-muted-foreground">{branch.location}</div>
              )}
            </div>
            {branch.id === currentBranch.id && <Check className="h-3.5 w-3.5 shrink-0" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const NotificationButton = ({ count }: { count: number }) => {
  const { t } = useTranslation("sidebar");
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button type="button" className={iconButton} aria-label={t("Notifications")}>
          <Bell className="h-[18px] w-[18px]" />
          {count > 0 && (
            <Badge
              variant="destructive"
              className="pointer-events-none absolute -top-0.5 -right-0.5 h-[18px] min-w-[18px] px-1 rounded-full flex items-center justify-center text-[10px] font-semibold shadow-md"
            >
              {count > 99 ? "99+" : count}
            </Badge>
          )}
        </button>
      </TooltipTrigger>
      <TooltipContent side="bottom">{t("Notifications")}</TooltipContent>
    </Tooltip>
  );
};

const UserDropdown = ({
  user,
  onProfileClick,
  onLogout,
}: {
  user: User;
  onProfileClick: () => void;
  onLogout: () => void;
}) => {
  const { t } = useTranslation("sidebar");
  const initials = user.name
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .slice(0, 2)
    .join("");

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className={cn(
          "group inline-flex items-center gap-2 h-10 pl-1 pr-2 rounded-lg transition-colors",
          "hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6600]/60",
          "data-[state=open]:bg-white/10",
        )}
      >
        <Avatar className="h-8 w-8 shrink-0">
          <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
          <AvatarFallback className="bg-[#ff6600] text-white font-semibold text-xs">
            {initials}
          </AvatarFallback>
        </Avatar>
        <div className="hidden lg:block min-w-0 text-left">
          <p className="text-sm font-medium text-white truncate max-w-[10rem]">{user.name}</p>
          <p className="text-xs text-white/55 truncate max-w-[10rem]">{roleLabel(user.role)}</p>
        </div>
        <ChevronDown className="hidden lg:block h-3.5 w-3.5 shrink-0 text-white/60 transition-transform group-data-[state=open]:rotate-180" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" sideOffset={10} className="w-60">
        <div className="px-2 py-1.5">
          <p className="font-medium truncate">{user.name}</p>
          <p className="truncate text-sm text-muted-foreground">{user.email}</p>
          <p className="text-xs text-muted-foreground">{roleLabel(user.role)}</p>
        </div>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onProfileClick} className="gap-2">
          <User className="h-4 w-4 text-[#ff6600]" />
          <span>{t("Profil")}</span>
        </DropdownMenuItem>
        <DropdownMenuItem asChild className="gap-2">
          <Link to="/settings">
            <Settings className="h-4 w-4 opacity-70" />
            <span>{t("Paramètres")}</span>
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={onLogout} className="gap-2">
          <LogOut className="h-4 w-4 opacity-70" />
          <span>{t("Se déconnecter")}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

// --- Defaults --------------------------------------------------------------

const DEFAULT_USER: User = {
  id: 1,
  name: "Jean Dupont",
  email: "jean.dupont@securhr.com",
  role: "admin",
  avatar: "/avatars/user-1.jpg",
  notifications: 0,
};

/** What a super admin sees until they choose a branch. */
const ALL_BRANCHES: Branch = { id: 0, name: "Toutes les branches", location: "" };

const DEFAULT_BRANCH: Branch = { id: 1, name: "Siège Social", location: "" };

// --- Main component --------------------------------------------------------

const SharedHeader = ({
  children,
  userRole: userRoleProp = "admin",
  currentUser: userProp,
  branches: branchesProp,
  currentBranch: currentBranchProp,
}: SharedHeaderProps) => {
  const { t, i18n } = useTranslation("sidebar");
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const currentLanguage = (i18n.language?.startsWith("en") ? "en" : "fr") as Language;
  const changeLanguage = useCallback(
    (lang: Language) => {
      i18n.changeLanguage(lang);
    },
    [i18n],
  );

  // Keeps <html lang> in step with the chosen language, for screen readers and
  // for the browser's own spell checking and translation prompts.
  useEffect(() => {
    document.documentElement.lang = currentLanguage;
  }, [currentLanguage]);

  const [userRole, setUserRole] = useState<UserRole>(userRoleProp);
  useEffect(() => {
    setUserRole(userRoleProp);
  }, [userRoleProp]);

  const [showProfile, setShowProfile] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [branches, setBranches] = useState<Branch[]>(branchesProp ?? []);
  const [currentBranch, setCurrentBranch] = useState<Branch>(
    currentBranchProp ?? branchesProp?.[0] ?? DEFAULT_BRANCH,
  );

  const currentUser = userProp ?? DEFAULT_USER;

  // Fetch branches from the API
  useEffect(() => {
    if (branchesProp) return;
    let cancelled = false;
    const fetchBranches = async () => {
      try {
        const apiBranches = await getBranches();
        if (cancelled) return;
        const data: Branch[] = apiBranches.map((b) => ({
          id: b.branchId,
          name: b.branchName,
          location: b.branchAddress,
        }));
        if (currentBranchProp) {
          setBranches(data);
          return;
        }
        const user = authService.getCurrentUser();
        const all = user?.userRole === "super_admin" ? [ALL_BRANCHES, ...data] : data;
        const wanted = user?.userRole === "super_admin"
          ? Number(localStorage.getItem(BRANCH_KEY) ?? 0)
          : user?.branchId;
        setBranches(all);
        const chosen = all.find((b) => b.id === wanted) ?? all[0];
        if (chosen) setCurrentBranch(chosen);
      } catch (err) {
        console.error("Failed to fetch branches:", err);
      }
    };
    fetchBranches();
    return () => {
      cancelled = true;
    };
  }, [branchesProp, currentBranchProp]);

  const canAccessAllBranches = useMemo(() => userRole === "super_admin", [userRole]);

  const switchBranch = useCallback(
    (branch: Branch) => {
      if (!canAccessAllBranches || branch.id === currentBranch.id) return;
      if (branch.id === 0) localStorage.removeItem(BRANCH_KEY);
      else localStorage.setItem(BRANCH_KEY, String(branch.id));
      // Every open list belongs to the branch being left: start afresh.
      window.location.assign("/dashboard");
    },
    [canAccessAllBranches, currentBranch.id],
  );

  const handleLogout = useCallback(async () => {
    await authService.logout();
    navigate("/auth/login");
  }, [navigate]);

  // Each group is shown only to the roles section IX grants it to, so a user is
  // never offered a screen whose calls would come back 403.
  const visibleGroups = useMemo(
    () => NAV_GROUPS.filter((group) => canAccessModule(userRole, group.module)),
    [userRole],
  );

  const goTo = useCallback(
    (path: string) => {
      setMobileOpen(false);
      navigate(path);
    },
    [navigate],
  );

  // A route change closes the mobile panel, including a back/forward move.
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // The panel covers the page: no scrolling behind it.
  useEffect(() => {
    if (!mobileOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [mobileOpen]);

  return (
    <TooltipProvider delayDuration={300}>
      <header className="sticky top-0 z-50 w-full bg-gray-900 border-b border-white/10 shadow-sm">
        <div className="flex items-center gap-2 h-16 px-3 sm:px-4">
          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((value) => !value)}
            className={cn(iconButton, "lg:hidden")}
            aria-label={t(mobileOpen ? "Fermer le menu" : "Ouvrir le menu")}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 shrink-0 rounded-lg px-1 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#ff6600]/60"
          >
            {/* White tile: the mark is navy and would sink into the dark bar. */}
            <img
              src={logo}
              alt="SecuHR"
              className="h-9 w-9 shrink-0 rounded-lg bg-white object-contain p-1"
            />
            <span className="hidden sm:inline text-base font-bold tracking-tight text-white">
              Secu<span className="text-[#ff6600]">HR</span>
            </span>
          </Link>

          <div className="hidden lg:block h-7 w-px bg-white/10 mx-1" />

          {/* Main navigation */}
          <DesktopNav groups={visibleGroups} pathname={pathname} onNavigate={goTo} />

          {/* Right-hand controls */}
          <div className="flex items-center gap-1.5 ml-auto lg:ml-0 shrink-0">
            {children}
            <BranchSwitcher
              branches={branches}
              currentBranch={currentBranch}
              canSwitch={canAccessAllBranches && branches.length > 1}
              onSwitch={switchBranch}
            />
            <LanguageSelector currentLanguage={currentLanguage} onChange={changeLanguage} />
            <NotificationButton count={currentUser.notifications} />
            <div className="h-7 w-px bg-white/10 mx-0.5" />
            <UserDropdown
              user={currentUser}
              onProfileClick={() => setShowProfile(true)}
              onLogout={handleLogout}
            />
          </div>
        </div>

        {/* Mobile panel */}
        {mobileOpen && (
          <div className="lg:hidden fixed inset-x-0 top-16 bottom-0 z-40 overflow-y-auto bg-gray-900 border-t border-white/10 px-2 py-3 space-y-1">
            <div className="md:hidden px-3 pb-2 flex items-center gap-2 text-sm text-white/70">
              <Building2 className="h-4 w-4 shrink-0 text-[#ff6600]" />
              <span className="truncate">{t(currentBranch.name)}</span>
            </div>
            {visibleGroups.map((group) => (
              <MobileNode
                key={group.label}
                node={{ kind: "branch", label: group.label, icon: group.icon, children: group.children }}
                pathname={pathname}
                onNavigate={goTo}
              />
            ))}
            {canAccessAllBranches && branches.length > 1 && (
              <div className="pt-2 mt-2 border-t border-white/10">
                <p className="px-3 pb-1 text-xs uppercase tracking-wide text-white/40">
                  {t("Changer de branche")}
                </p>
                {branches.map((branch) => (
                  <button
                    key={branch.id}
                    type="button"
                    onClick={() => {
                      switchBranch(branch);
                      setMobileOpen(false);
                    }}
                    className={cn(
                      "w-full flex items-center gap-2.5 h-10 pl-3 pr-3 rounded-lg text-sm transition-colors",
                      branch.id === currentBranch.id
                        ? "text-[#ff6600] font-medium"
                        : "text-white/70 hover:bg-white/10 hover:text-white",
                    )}
                  >
                    <Building2 className="h-4 w-4 shrink-0 opacity-70" />
                    <span className="truncate">{t(branch.name)}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </header>

      <ProfilePopup open={showProfile} onClose={() => setShowProfile(false)} user={currentUser} />
    </TooltipProvider>
  );
};

export default SharedHeader;
export { SharedHeader };

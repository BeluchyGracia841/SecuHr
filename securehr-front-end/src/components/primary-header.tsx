"use client";
import { useMemo, useCallback, useEffect, useLayoutEffect, useState, forwardRef } from "react";
import type React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  Gift,
  BookOpen,
  ListTodo,
  Activity,
  Globe,
  Building2,
  UserCog,
  Zap,
  Heart,
  Banknote,
  Gavel,
  Settings,
  GitBranch,
  ChevronDown,
  Calendar,
  User,
  LogOut,
  Users,
  MapPin,
  FileText,
  UserPlus,
  HeartHandshake,
  Bell,
  Package,
  Key,
  Database,
  BarChart3,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import ProfilePopup from "./profil-popup";
import logo from "@/assets/SecurHR-logo_land.png";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Badge } from "./ui/badge";
import { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider } from "./ui/tooltip";
import { getBranches } from "@/service/branch-service";
import { authService } from "@/service/auth-service";
import { cn } from "@/lib/utils";

// Types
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

type UserRole = "super_admin" | "admin" | "user";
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

// Menu Configuration Constants
const SUPER_ADMIN_MENUS: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  items: {
    label: string;
    path: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
}[] = [
  {
    label: "Branches",
    icon: Building2,
    items: [
      { label: "Liste des branches", path: "/branches", icon: ListTodo },
      { label: "Nouvelle branche", path: "/branches/new", icon: Building2 },
    ],
  },
  {
    label: "Communication",
    icon: Gift,
    items: [
      { label: "Messages", path: "/communication/messages", icon: BookOpen },
      {
        label: "Annonces",
        path: "/communication/announcements",
        icon: Activity,
      },
    ],
  },
  {
    label: "Log",
    icon: ListTodo,
    items: [
      { label: "Système", path: "/logs/system", icon: Activity },
      { label: "Accès", path: "/logs/access", icon: UserCog },
    ],
  },
  {
    label: "Paramètres Système",
    icon: Settings,
    items: [
      {
        label: "Tableau de Bord",
        path: "/settings/system-settings/list",
        icon: Settings,
      },
      {
        label: "Configuration",
        path: "/settings/system-settings/system-config",
        icon: Settings,
      },
      {
        label: "Clés API",
        path: "/settings/system-settings/api-keys",
        icon: Key,
      },
      {
        label: "Sauvegarde",
        path: "/settings/system-settings/backup-restore",
        icon: Database,
      },
      {
        label: "Audit",
        path: "/settings/system-settings/audit-logs",
        icon: FileText,
      },
      {
        label: "Maintenance",
        path: "/settings/system-settings/maintenance",
        icon: Zap,
      },
      {
        label: "Santé",
        path: "/settings/system-settings/health",
        icon: BarChart3,
      },
    ],
  },
];

const RH_MENU_ITEMS = [
  {
    label: "Aspirant",
    icon: FileText,
    paths: { list: "/hr/applicants/list", new: "/hr/applicants/new" },
  },
  {
    label: "Employé",
    icon: User,
    paths: { list: "/hr/employees/list", new: "/hr/employees/new" },
  },
  {
    label: "Tierce Référence",
    icon: Users,
    paths: { list: "/hr/references/list", new: "/hr/references/new" },
  },
  {
    label: "Médecins de famille",
    icon: HeartHandshake,
    paths: { list: "/hr/medecins/list", new: "/hr/medecins/new" },
  },
];

const PAYROLL_MENU_ITEMS = [
  { label: "Liste", path: "/hr/payroll/list", icon: ListTodo },
  { label: "Nouveau", path: "/hr/payroll/new", icon: UserPlus },
  { label: "Activation", path: "/hr/payroll/activation", icon: Zap },
];

const INVENTORY_MENU_ITEMS = [
  {
    label: "Armes à Feu",
    icon: FileText,
    paths: { list: "/inventory/weapons/list", new: "/inventory/weapons/new" },
  },
  {
    label: "Munitions",
    icon: Package,
    paths: {
      list: "/inventory/ammunition/list",
      new: "/inventory/ammunition/new",
    },
  },
  {
    label: "Équipements",
    icon: Package,
    paths: {
      list: "/inventory/equipment/list",
      new: "/inventory/equipment/new",
    },
  },
  {
    label: "Véhicules",
    icon: MapPin,
    paths: { list: "/inventory/vehicles/list", new: "/inventory/vehicles/new" },
  },
];

const SETTINGS_MENU_ITEMS = [
  {
    label: "Utilisateur",
    icon: UserCog,
    paths: { new: "/settings/users/new", list: "/settings/users/list" },
  },
  {
    label: "Département",
    icon: Users,
    paths: {
      new: "/settings/departments/new",
      list: "/settings/departments/list",
    },
  },
  {
    label: "Fonction",
    icon: Zap,
    paths: { new: "/settings/functions/new", list: "/settings/functions/list" },
  },
  {
    label: "Horaire",
    icon: Calendar,
    paths: { new: "/settings/schedules/new", list: "/settings/schedules/list" },
  },
  {
    label: "Bénéfices et avantages",
    icon: Heart,
    paths: { new: "/settings/benefits/new", list: "/settings/benefits/list" },
  },
  {
    label: "Prêts et Avances",
    icon: Banknote,
    paths: { new: "/settings/loans/new", list: "/settings/loans/list" },
  },
  {
    label: "Sanction",
    icon: Gavel,
    paths: { new: "/settings/sanctions/new", list: "/settings/sanctions/list" },
  },
  {
    label: "Congé",
    icon: Calendar,
    paths: { new: "/settings/leaves/new", list: "/settings/leaves/list" },
  },
  {
    label: "Postes de Travail",
    icon: MapPin,
    paths: {
      new: "/settings/workstations/new",
      list: "/settings/workstations/list",
    },
  },
];

// Default values
const DEFAULT_USER: User = {
  id: 1,
  name: "Jean Dupont",
  email: "jean.dupont@securhr.com",
  role: "admin",
  avatar: "/avatars/user-1.jpg",
  notifications: 3,
};

const DEFAULT_BRANCHES: Branch[] = [
  { id: 1, name: "Siège Social", location: "" },
  { id: 2, name: "Branche Nord", location: "Quebec" },
  { id: 3, name: "Branche Sud", location: "Sherbrooke" },
  { id: 4, name: "Branche Est", location: "Trois-Rivières" },
];

const DEFAULT_BRANCH: Branch = {
  id: 1,
  name: "Siège Social",
  location: "Montreal",
};

// --- Styles partagés pour une ligne de la sidebar ---
const sidebarRowBase =
  "w-full text-white/90 hover:bg-white/10 hover:text-[#ff6600] data-[state=open]:bg-white/10 data-[state=open]:text-[#ff6600] rounded-lg";

// Bouton de ligne générique (icône + libellé optionnel), utilisé comme trigger.
// Doit forwarder sa ref jusqu'au <button> réel : Radix (DropdownMenuTrigger /
// TooltipTrigger) en a besoin via asChild pour positionner son popper. Sans
// ça, le menu peut "s'ouvrir" mais se positionner n'importe où / hors écran,
// ce qui ressemble à un clic sans effet.
const SidebarRowButton = forwardRef<
  HTMLButtonElement,
  {
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    collapsed: boolean;
    onClick?: () => void;
    showChevron?: boolean;
    open?: boolean;
    className?: string;
    // false quand `label` est une donnée réelle (nom de branche, d'utilisateur...)
    // et non un libellé d'interface - évite de la faire passer par t() où elle
    // pourrait accidentellement matcher une clé de traduction existante.
    translateLabel?: boolean;
  } & React.ButtonHTMLAttributes<HTMLButtonElement>
>(({ icon: Icon, label, collapsed, onClick, showChevron = false, open = false, className, translateLabel = true, ...rest }, ref) => {
  const { t } = useTranslation("sidebar");
  const text = translateLabel ? t(label) : label;
  return (
    <Button
      ref={ref}
      variant="ghost"
      onClick={onClick}
      aria-label={text}
      aria-expanded={showChevron ? open : undefined}
      className={cn(
        sidebarRowBase,
        "justify-start gap-3 h-10 px-3",
        collapsed && "justify-center px-0",
        open && "bg-white/10 text-[#ff6600]",
        className,
      )}
      {...rest}
    >
      <Icon className="w-[18px] h-[18px] text-[#ff6600] shrink-0" />
      {!collapsed && <span className="flex-1 text-left text-sm font-medium truncate">{text}</span>}
      {!collapsed && showChevron && (
        <ChevronDown className={cn("w-4 h-4 shrink-0 opacity-70 transition-transform", open && "rotate-180")} />
      )}
    </Button>
  );
});
SidebarRowButton.displayName = "SidebarRowButton";

// Enveloppe un trigger avec un Tooltip quand la sidebar est repliée (le libellé
// n'est alors visible qu'au survol)
const CollapsibleTooltip = ({
  collapsed,
  label,
  translateLabel = true,
  children,
}: {
  collapsed: boolean;
  label: string;
  translateLabel?: boolean;
  children: React.ReactNode;
}) => {
  const { t } = useTranslation("sidebar");
  if (!collapsed) return <>{children}</>;
  return (
    <Tooltip>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right">{translateLabel ? t(label) : label}</TooltipContent>
    </Tooltip>
  );
};

const BranchSwitcher = ({
  branches,
  currentBranch,
  onSwitch,
  collapsed,
}: {
  branches: Branch[];
  currentBranch: Branch;
  onSwitch: (branch: Branch) => void;
  collapsed: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const { t } = useTranslation("sidebar");

  if (collapsed) {
    return (
      <DropdownMenu>
        <CollapsibleTooltip collapsed label={currentBranch.name} translateLabel={false}>
          <DropdownMenuTrigger asChild>
            <SidebarRowButton icon={GitBranch} label={currentBranch.name} collapsed showChevron translateLabel={false} />
          </DropdownMenuTrigger>
        </CollapsibleTooltip>
        <DropdownMenuContent side="right" align="start" className="w-64 bg-gray-100">
          <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">
            {t("Changer de branche")}
          </div>
          {branches.map((branch) => (
            <DropdownMenuItem
              key={branch.id}
              onClick={() => onSwitch(branch)}
              className={branch.id === currentBranch.id ? "bg-accent" : ""}
            >
              <Building2 className="w-4 h-4 mr-2" />
              <div>
                <div className="font-medium">{branch.name}</div>
                <div className="text-xs text-muted-foreground">{branch.location}</div>
              </div>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <div>
      <SidebarRowButton
        icon={GitBranch}
        label={currentBranch.name}
        collapsed={false}
        showChevron
        open={open}
        onClick={() => setOpen((v) => !v)}
        translateLabel={false}
      />
      {open && (
        <div className="mt-0.5 space-y-0.5">
          {branches.map((branch) => (
            <button
              key={branch.id}
              type="button"
              onClick={() => onSwitch(branch)}
              className={cn(
                "w-full flex items-center gap-2 h-9 pl-4 pr-3 rounded-md text-sm text-white/70 hover:bg-white/10 hover:text-[#ff6600] transition-colors truncate",
                branch.id === currentBranch.id && "text-[#ff6600]",
              )}
            >
              <Building2 className="w-4 h-4 shrink-0" />
              <span className="truncate">{branch.name}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// Sous-ligne d'un menu déroulant en place (indentée sous son parent)
const SidebarSubRow = ({
  icon: Icon,
  label,
  onClick,
  depth = 1,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  onClick: () => void;
  depth?: number;
}) => {
  const { t } = useTranslation(["sidebar", "common"]);
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "w-full flex items-center gap-2 h-9 rounded-md text-sm text-white/70 hover:bg-white/10 hover:text-[#ff6600] transition-colors truncate",
        depth === 1 ? "pl-4 pr-3" : "pl-8 pr-3",
      )}
    >
      <Icon className="w-4 h-4 shrink-0" />
      <span className="truncate">{t(label)}</span>
    </button>
  );
};

// Groupe de menu générique à un niveau (label + liste d'items à plat), rendu
// comme une liste déroulante en place (accordéon) quand la sidebar est
// dépliée ; repasse en popup flottant quand la sidebar est repliée en rail
// d'icônes (pas de place pour déplier en ligne).
const SidebarMenuGroup = ({
  label,
  icon,
  items,
  navigate,
  collapsed,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  items: {
    label: string;
    path: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
  navigate: ReturnType<typeof useNavigate>;
  collapsed: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const { t } = useTranslation("sidebar");

  if (collapsed) {
    return (
      <DropdownMenu>
        <CollapsibleTooltip collapsed label={label}>
          <DropdownMenuTrigger asChild>
            <SidebarRowButton icon={icon} label={label} collapsed showChevron />
          </DropdownMenuTrigger>
        </CollapsibleTooltip>
        <DropdownMenuContent side="right" align="start" className="w-48 bg-gray-100">
          {items.map((item, index) => (
            <DropdownMenuItem key={index} onClick={() => navigate(item.path)}>
              <item.icon className="w-4 h-4 mr-2" />
              {t(item.label)}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <div>
      <SidebarRowButton
        icon={icon}
        label={label}
        collapsed={false}
        showChevron
        open={open}
        onClick={() => setOpen((v) => !v)}
      />
      {open && (
        <div className="mt-0.5 space-y-0.5">
          {items.map((item, index) => (
            <SidebarSubRow
              key={index}
              icon={item.icon}
              label={item.label}
              onClick={() => navigate(item.path)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

type NestedEntry = {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  paths: { list: string; new: string } | { path: string };
};

type ExtraGroup = {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  items: { label: string; path: string; icon: React.ComponentType<{ className?: string }> }[];
};

// Une ligne de second niveau qui se déplie elle-même (ex: "Employé" ->
// Liste/Nouveau, ou "Paie" -> ses sous-items) - un accordéon dans l'accordéon.
const SidebarNestedRow = ({
  entryKey,
  icon: Icon,
  label,
  openKey,
  setOpenKey,
  navigate,
  paths,
  items,
}: {
  entryKey: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  openKey: string | null;
  setOpenKey: (key: string | null) => void;
  navigate: ReturnType<typeof useNavigate>;
} & (
  | { paths: { list: string; new: string } | { path: string }; items?: undefined }
  | { paths?: undefined; items: { label: string; path: string; icon: React.ComponentType<{ className?: string }> }[] }
)) => {
  const { t } = useTranslation("sidebar");
  const isOpen = openKey === entryKey;
  return (
    <div>
      <button
        type="button"
        onClick={() => setOpenKey(isOpen ? null : entryKey)}
        className="w-full flex items-center gap-2 h-9 pl-4 pr-3 rounded-md text-sm text-white/70 hover:bg-white/10 hover:text-[#ff6600] transition-colors"
      >
        <Icon className="w-4 h-4 shrink-0" />
        <span className="flex-1 text-left truncate">{t(label)}</span>
        <ChevronDown className={cn("w-3.5 h-3.5 shrink-0 opacity-70 transition-transform", isOpen && "rotate-180")} />
      </button>
      {isOpen && (
        <div className="mt-0.5 space-y-0.5">
          {paths ? (
            "path" in paths ? (
              <SidebarSubRow icon={ListTodo} label="Ouvrir" onClick={() => navigate(paths.path)} depth={2} />
            ) : (
              <>
                <SidebarSubRow icon={ListTodo} label="Liste" onClick={() => navigate(paths.list)} depth={2} />
                <SidebarSubRow icon={UserPlus} label="Nouveau" onClick={() => navigate(paths.new)} depth={2} />
              </>
            )
          ) : (
            items.map((item, index) => (
              <SidebarSubRow
                key={index}
                icon={item.icon}
                label={item.label}
                onClick={() => navigate(item.path)}
                depth={2}
              />
            ))
          )}
        </div>
      )}
    </div>
  );
};

// Groupe de menu à deux niveaux (ex: RH > Employé > Liste/Nouveau), rendu en
// liste déroulante en place quand la sidebar est dépliée ; popup flottant en
// mode rail d'icônes.
const SidebarNestedMenuGroup = ({
  label,
  icon: Icon,
  entries,
  navigate,
  collapsed,
  extraGroups,
  leading,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  entries: NestedEntry[];
  navigate: ReturnType<typeof useNavigate>;
  collapsed: boolean;
  extraGroups?: ExtraGroup[];
  leading?: { label: string; path: string; icon: React.ComponentType<{ className?: string }> }[];
}) => {
  const [open, setOpen] = useState(false);
  const [openEntryKey, setOpenEntryKey] = useState<string | null>(null);
  const { t } = useTranslation(["sidebar", "common"]);

  if (collapsed) {
    return (
      <DropdownMenu>
        <CollapsibleTooltip collapsed label={label}>
          <DropdownMenuTrigger asChild>
            <SidebarRowButton icon={Icon} label={label} collapsed showChevron />
          </DropdownMenuTrigger>
        </CollapsibleTooltip>
        <DropdownMenuContent side="right" align="start" className="w-64">
          {leading?.map((item, index) => (
            <DropdownMenuItem key={`leading-${index}`} onClick={() => navigate(item.path)}>
              <item.icon className="w-4 h-4 mr-2" />
              {t(item.label)}
            </DropdownMenuItem>
          ))}
          {leading && leading.length > 0 && <DropdownMenuSeparator />}
          {entries.map((entry, index) => {
            const paths = entry.paths;
            return (
              <DropdownMenu key={index}>
                <DropdownMenuTrigger asChild>
                  <DropdownMenuItem className="cursor-pointer">
                    <entry.icon className="w-4 h-4 mr-2" />
                    {t(entry.label)}
                    <ChevronDown className="w-4 h-4 ml-auto -rotate-90" />
                  </DropdownMenuItem>
                </DropdownMenuTrigger>
                <DropdownMenuContent side="right" className="w-48">
                  {"path" in paths ? (
                    <DropdownMenuItem onClick={() => navigate(paths.path)}>
                      <ListTodo className="w-4 h-4 mr-2" />
                      {t("Ouvrir")}
                    </DropdownMenuItem>
                  ) : (
                    <>
                      <DropdownMenuItem onClick={() => navigate(paths.list)}>
                        <ListTodo className="w-4 h-4 mr-2" />
                        {t("Liste")}
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate(paths.new)}>
                        <UserPlus className="w-4 h-4 mr-2" />
                        {t("Nouveau")}
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            );
          })}
          {extraGroups?.map((group, gIndex) => (
            <DropdownMenu key={`extra-${gIndex}`}>
              <DropdownMenuTrigger asChild>
                <DropdownMenuItem className="cursor-pointer">
                  <group.icon className="w-4 h-4 mr-2" />
                  {t(group.label)}
                  <ChevronDown className="w-4 h-4 ml-auto -rotate-90" />
                </DropdownMenuItem>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="right" className="w-48">
                {group.items.map((item, iIndex) => (
                  <DropdownMenuItem key={iIndex} onClick={() => navigate(item.path)}>
                    <item.icon className="w-4 h-4 mr-2" />
                    {t(item.label)}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <div>
      <SidebarRowButton
        icon={Icon}
        label={label}
        collapsed={false}
        showChevron
        open={open}
        onClick={() => {
          setOpen((v) => !v);
          setOpenEntryKey(null);
        }}
      />
      {open && (
        <div className="mt-0.5 space-y-0.5">
          {leading?.map((item, index) => (
            <SidebarSubRow
              key={`leading-${index}`}
              icon={item.icon}
              label={item.label}
              onClick={() => navigate(item.path)}
            />
          ))}
          {entries.map((entry, index) => (
            <SidebarNestedRow
              key={index}
              entryKey={`entry-${index}`}
              icon={entry.icon}
              label={entry.label}
              openKey={openEntryKey}
              setOpenKey={setOpenEntryKey}
              navigate={navigate}
              paths={entry.paths}
            />
          ))}
          {extraGroups?.map((group, gIndex) => (
            <SidebarNestedRow
              key={`extra-${gIndex}`}
              entryKey={`extra-${gIndex}`}
              icon={group.icon}
              label={group.label}
              openKey={openEntryKey}
              setOpenKey={setOpenEntryKey}
              navigate={navigate}
              items={group.items}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const RhSidebarMenu = ({
  navigate,
  collapsed,
}: {
  navigate: ReturnType<typeof useNavigate>;
  collapsed: boolean;
}) => (
  <SidebarNestedMenuGroup
    label="Ressources Humaines"
    icon={Users}
    navigate={navigate}
    collapsed={collapsed}
    entries={RH_MENU_ITEMS}
    extraGroups={[{ label: "Paie", icon: Banknote, items: PAYROLL_MENU_ITEMS }]}
  />
);

const STOCK_MOVEMENT_ITEMS = [
  { label: "Entrées", path: "/inventory/stock-in/list", icon: ListTodo },
  { label: "Nouvelle Entrée", path: "/inventory/stock-in/new", icon: UserPlus },
  { label: "Assignations", path: "/inventory/stock-assigned/list", icon: ListTodo },
  { label: "Nouvelle Assignation", path: "/inventory/stock-assigned/new", icon: UserPlus },
  { label: "Sorties", path: "/inventory/stock-out/list", icon: ListTodo },
  { label: "Nouvelle Sortie", path: "/inventory/stock-out/new", icon: UserPlus },
];

const InventorySidebarMenu = ({
  navigate,
  collapsed,
}: {
  navigate: ReturnType<typeof useNavigate>;
  collapsed: boolean;
}) => (
  <SidebarNestedMenuGroup
    label="Inventaire"
    icon={Package}
    navigate={navigate}
    collapsed={collapsed}
    entries={INVENTORY_MENU_ITEMS}
    extraGroups={[{ label: "Mouvements de Stock", icon: Activity, items: STOCK_MOVEMENT_ITEMS }]}
  />
);

const AdminMenuBranch = ({
  currentBranch,
  collapsed,
}: {
  currentBranch: Branch;
  collapsed: boolean;
}) => {
  const { t } = useTranslation("sidebar");
  return (
    <DropdownMenu>
      <CollapsibleTooltip collapsed={collapsed} label="Menu Branche">
        <DropdownMenuTrigger asChild>
          <SidebarRowButton icon={GitBranch} label="Menu Branche" collapsed={collapsed} showChevron />
        </DropdownMenuTrigger>
      </CollapsibleTooltip>
      <DropdownMenuContent side="right" align="start" className="w-64">
        <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">
          {t("Ma Branche")}
        </div>
        <DropdownMenuItem className="flex items-center">
          <Building2 className="w-4 h-4 mr-2" />
          <div>
            <div className="font-medium">{currentBranch.name}</div>
            <div className="text-xs text-muted-foreground">
              {currentBranch.location}
            </div>
          </div>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to={`/branch/${currentBranch.id}`}>
            <Activity className="w-4 h-4 mr-2" />
            {t("Tableau de Bord Branche")}
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/branches">
            <GitBranch className="w-4 h-4 mr-2" />
            {t("Gérer les branches")}
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const SettingsDropdownMenu = ({
  navigate,
  collapsed,
}: {
  navigate: ReturnType<typeof useNavigate>;
  collapsed: boolean;
}) => (
  <SidebarNestedMenuGroup
    label="Paramètres"
    icon={Settings}
    navigate={navigate}
    collapsed={collapsed}
    leading={[{ label: "Siège Social", path: "/siege-social", icon: Building2 }]}
    entries={SETTINGS_MENU_ITEMS}
  />
);

const UserMenu = ({
  onShowProfile,
  collapsed,
}: {
  onShowProfile: () => void;
  collapsed: boolean;
}) => (
  <>
    <CollapsibleTooltip collapsed={collapsed} label="Profil">
      <SidebarRowButton icon={User} label="Profil" collapsed={collapsed} onClick={onShowProfile} />
    </CollapsibleTooltip>
    <CollapsibleTooltip collapsed={collapsed} label="Paramètres">
      <Link to="/settings">
        <SidebarRowButton icon={Settings} label="Paramètres" collapsed={collapsed} />
      </Link>
    </CollapsibleTooltip>
  </>
);

const LANGUAGES: { value: Language; label: string; flag: string }[] = [
  { value: "fr", label: "Français", flag: "🇫🇷" },
  { value: "en", label: "English", flag: "🇺🇸" },
];

const LanguageSelector = ({
  currentLanguage,
  onChange,
  collapsed,
}: {
  currentLanguage: Language;
  onChange: (lang: Language) => void;
  collapsed: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const currentLabel = currentLanguage === "fr" ? "Français" : "English";

  if (collapsed) {
    return (
      <DropdownMenu>
        <CollapsibleTooltip collapsed label={currentLabel}>
          <DropdownMenuTrigger asChild>
            <SidebarRowButton icon={Globe} label={currentLabel} collapsed />
          </DropdownMenuTrigger>
        </CollapsibleTooltip>
        <DropdownMenuContent side="right" align="start" className="w-32">
          {LANGUAGES.map((lang) => (
            <DropdownMenuItem
              key={lang.value}
              onClick={() => onChange(lang.value)}
              className={currentLanguage === lang.value ? "bg-accent" : ""}
            >
              {lang.flag} {lang.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  return (
    <div>
      <SidebarRowButton
        icon={Globe}
        label={currentLabel}
        collapsed={false}
        showChevron
        open={open}
        onClick={() => setOpen((v) => !v)}
      />
      {open && (
        <div className="mt-0.5 space-y-0.5">
          {LANGUAGES.map((lang) => (
            <button
              key={lang.value}
              type="button"
              onClick={() => onChange(lang.value)}
              className={cn(
                "w-full flex items-center gap-2 h-9 pl-4 pr-3 rounded-md text-sm text-white/70 hover:bg-white/10 hover:text-[#ff6600] transition-colors truncate",
                currentLanguage === lang.value && "text-[#ff6600]",
              )}
            >
              <span>{lang.flag}</span>
              <span className="truncate">{lang.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const NotificationButton = ({ count, collapsed }: { count: number; collapsed: boolean }) => (
  <CollapsibleTooltip collapsed={collapsed} label="Notifications">
    <div className="relative">
      <SidebarRowButton icon={Bell} label="Notifications" collapsed={collapsed} />
      {count > 0 && (
        <Badge
          variant="destructive"
          className={cn(
            "absolute -top-1 min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center text-[10px] font-semibold shadow-md pointer-events-none",
            collapsed ? "right-1" : "right-2",
          )}
        >
          {count > 99 ? "99+" : count}
        </Badge>
      )}
    </div>
  </CollapsibleTooltip>
);

const UserDropdown = ({
  user,
  onProfileClick,
  onLogout,
  collapsed,
}: {
  user: User;
  onProfileClick: () => void;
  onLogout: () => void;
  collapsed: boolean;
}) => {
  const { t } = useTranslation("sidebar");
  return (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button
        variant="ghost"
        className={cn(
          sidebarRowBase,
          "justify-start gap-3 h-11 px-2",
          collapsed && "justify-center px-0",
        )}
      >
        <Avatar className="h-7 w-7 shrink-0">
          <AvatarImage src={user.avatar || "/placeholder.svg"} alt={user.name} />
          <AvatarFallback className="bg-[#ff6600] text-white font-semibold text-xs">
            {user.name
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </AvatarFallback>
        </Avatar>
        {!collapsed && (
          <div className="flex-1 min-w-0 text-left">
            <p className="text-sm font-medium truncate">{user.name}</p>
            <p className="text-xs text-white/60 truncate">{user.role}</p>
          </div>
        )}
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent className="w-56" side="right" align="end" forceMount>
      <div className="flex items-center justify-start gap-2 p-2">
        <div className="flex flex-col space-y-1 leading-none">
          <p className="font-medium">{user.name}</p>
          <p className="w-[200px] truncate text-sm text-muted-foreground">
            {user.email}
          </p>
          <p className="text-xs text-muted-foreground">{user.role}</p>
        </div>
      </div>
      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={onProfileClick}>
        <User className="mr-2 h-4 w-4 text-[#ff6600]" />
        <span className="text-[#111827] font-medium hover:text-[#ff6600]">
          {t("Profil")}
        </span>
      </DropdownMenuItem>
      <DropdownMenuItem asChild>
        <Link to="/settings">
          <Settings className="mr-2 h-4 w-4" />
          <span>{t("Paramètres")}</span>
        </Link>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={onLogout}>
        <LogOut className="mr-2 h-4 w-4" />
        <span>{t("Se déconnecter")}</span>
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
  );
};

// Main Component
const SharedHeader = ({
  children,
  userRole: userRoleProp = "admin",
  currentUser: userProp,
  branches: branchesProp,
  currentBranch: currentBranchProp,
}: SharedHeaderProps) => {
  const { t, i18n } = useTranslation("sidebar");
  const currentLanguage = (i18n.language?.startsWith("en") ? "en" : "fr") as Language;
  const changeLanguage = useCallback((lang: Language) => {
    i18n.changeLanguage(lang);
  }, [i18n]);
  const [userRole, setUserRole] = useState<UserRole>(userRoleProp);
  const [userBranchId] = useState(1);
  const [showProfile, setShowProfile] = useState(false);
  const [collapsed, setCollapsed] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.localStorage.getItem("sidebarCollapsed") === "1";
  });
  const [isHovering, setIsHovering] = useState(false);
  // Quand la sidebar est repliée par l'utilisateur, un survol la déplie
  // temporairement en overlay (sans décaler le contenu de la page).
  const expandedNow = !collapsed || isHovering;
  const [branches, setBranches] = useState<Branch[]>(
    branchesProp ?? DEFAULT_BRANCHES,
  );
  const [currentBranch, setCurrentBranchState] = useState<Branch>(
    currentBranchProp ?? DEFAULT_BRANCH,
  );

  const navigate = useNavigate();

  // Use props or defaults
  const currentUser = userProp ?? DEFAULT_USER;

  // Fetch branches from API
  useEffect(() => {
    if (!branchesProp) {
      const fetchBranches = async () => {
        try {
          const apiBranches = await getBranches();
          const data: Branch[] = apiBranches.map((b) => ({
            id: b.branchId,
            name: b.branchName,
            location: b.branchAddress,
          }));
          setBranches(data);
          if (data.length > 0 && !currentBranchProp) {
            setCurrentBranchState(data[0]);
          }
        } catch (err) {
          console.error("Failed to fetch branches:", err);
        }
      };
      fetchBranches();
    }
  }, [branchesProp, currentBranchProp]);

  // Memoized values
  const canAccessAllBranches = useMemo(
    () => userRole === "super_admin",
    [userRole],
  );

  const switchBranch = useCallback(
    (branch: Branch) => {
      if (canAccessAllBranches || branch.id === userBranchId) {
        setCurrentBranchState(branch);
      }
    },
    [canAccessAllBranches, userBranchId],
  );

  const handleLogout = useCallback(async () => {
    await authService.logout();
    navigate(`/auth/login`);
  }, [navigate]);

  useEffect(() => {
    setUserRole(userRoleProp);
  }, [userRoleProp]);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem("sidebarCollapsed", next ? "1" : "0");
      return next;
    });
  }, []);

  // La sidebar est en position fixed (pour un vrai flottement au survol,
  // indépendant du défilement de page) : elle est donc hors du flux. On
  // communique sa largeur "épinglée" (pas celle du survol temporaire) au
  // reste de la page via une variable CSS, pour que <main> se décale d'autant.
  useLayoutEffect(() => {
    document.documentElement.style.setProperty(
      "--sidebar-width",
      collapsed ? "4rem" : "16rem",
    );
  }, [collapsed]);

  // Render super admin menus
  const renderSuperAdminMenus = () => (
    <>
      <BranchSwitcher
        branches={branches}
        currentBranch={currentBranch}
        onSwitch={switchBranch}
        collapsed={!expandedNow}
      />
      {SUPER_ADMIN_MENUS.map((menu, index) => (
        <SidebarMenuGroup
          key={index}
          label={menu.label}
          icon={menu.icon}
          items={menu.items}
          navigate={navigate}
          collapsed={!expandedNow}
        />
      ))}
    </>
  );

  // Render admin-only menus
  const renderAdminMenus = () => (
    <>
      <AdminMenuBranch currentBranch={currentBranch} collapsed={!expandedNow} />
      <SettingsDropdownMenu navigate={navigate} collapsed={!expandedNow} />
    </>
  );

  return (
    <TooltipProvider delayDuration={200}>
      <aside
        onMouseEnter={() => collapsed && setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        className={cn(
          "fixed left-0 top-0 h-screen z-40 flex flex-col bg-gray-900 shrink-0 transition-[width] duration-200 ease-in-out",
          !expandedNow ? "w-16" : "w-64",
          collapsed && isHovering && "shadow-2xl",
        )}
      >
        {/* Logo + toggle */}
        <div className="flex items-center justify-between gap-2 px-3 h-16 border-b border-white/10 shrink-0">
          <Link to="/" className="flex items-center gap-2 overflow-hidden min-w-0">
            <img
              src={logo}
              alt="SecuHR"
              className="w-8 h-8 object-contain shrink-0 rounded bg-white/5 p-0.5"
            />
            {expandedNow && (
              <span className="font-bold text-base text-white truncate">SecuHR</span>
            )}
          </Link>
          <Tooltip>
            <TooltipTrigger asChild>
              <button
                onClick={toggleCollapsed}
                aria-label={t(collapsed ? "Épingler le menu ouvert" : "Replier le menu")}
                className="text-white/60 hover:text-[#ff6600] transition-colors shrink-0 p-1 rounded"
              >
                {collapsed ? (
                  <PanelLeftOpen className="w-5 h-5" />
                ) : (
                  <PanelLeftClose className="w-5 h-5" />
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">
              {t(collapsed ? "Épingler le menu ouvert" : "Replier le menu")}
            </TooltipContent>
          </Tooltip>
        </div>

        {/* Navigation */}
        <nav
          className="flex-1 overflow-y-auto overflow-x-hidden py-3 px-2 space-y-1"
          aria-label={t("Main navigation")}
        >
          {userRole === "super_admin" && renderSuperAdminMenus()}

          {(userRole === "admin" || userRole === "super_admin") && (
            <>
              <RhSidebarMenu navigate={navigate} collapsed={!expandedNow} />
              <InventorySidebarMenu navigate={navigate} collapsed={!expandedNow} />
            </>
          )}

          {userRole === "admin" && renderAdminMenus()}

          {userRole === "user" && (
            <UserMenu onShowProfile={() => setShowProfile(true)} collapsed={!expandedNow} />
          )}
        </nav>

        {/* Bottom actions */}
        <div className="border-t border-white/10 p-2 space-y-1 shrink-0">
          {children}
          <LanguageSelector
            currentLanguage={currentLanguage}
            onChange={changeLanguage}
            collapsed={!expandedNow}
          />
          <NotificationButton count={currentUser.notifications} collapsed={!expandedNow} />
          <UserDropdown
            user={currentUser}
            onProfileClick={() => setShowProfile(true)}
            onLogout={handleLogout}
            collapsed={!expandedNow}
          />
        </div>
      </aside>

      <ProfilePopup
        open={showProfile}
        onClose={() => setShowProfile(false)}
        user={currentUser}
      />
    </TooltipProvider>
  );
};

export default SharedHeader;
export { SharedHeader };

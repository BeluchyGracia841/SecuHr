"use client";
import { useMemo, useCallback, useEffect, useState } from "react";
import type React from "react";
import { Link, useNavigate } from "react-router-dom";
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
import { getBranches } from "@/service/branch-service";
import { authService } from "@/service/auth-service";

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

// Sub-components for better organization
const BranchSwitcher = ({
  branches,
  currentBranch,
  onSwitch,
}: {
  branches: Branch[];
  currentBranch: Branch;
  onSwitch: (branch: Branch) => void;
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button
        variant="outline"
        size="sm"
        aria-label="Changer de branche"
        className="text-[#001f3f] font-semibold bg-transparent"
      >
        <GitBranch className="w-4 h-4 mr-2 text-[#ff6600]" />
        {currentBranch.name}
        <ChevronDown className="w-4 h-4 ml-2 text-[#ff6600]" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-64 bg-gray-100">
      <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">
        Changer de branche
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
            <div className="text-xs text-muted-foreground">
              {branch.location}
            </div>
          </div>
        </DropdownMenuItem>
      ))}
    </DropdownMenuContent>
  </DropdownMenu>
);

const SimpleDropdownMenu = ({
  label,
  icon: Icon,
  items,
  navigate,
}: {
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  items: {
    label: string;
    path: string;
    icon: React.ComponentType<{ className?: string }>;
  }[];
  navigate: ReturnType<typeof useNavigate>;
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button
        variant="outline"
        size="sm"
        aria-label={label}
        className="text-[#001f3f] font-semibold bg-transparent"
      >
        <Icon className="w-4 h-4 mr-2 text-[#ff6600]" />
        {label}
        <ChevronDown className="w-4 h-4 ml-2 text-[#ff6600]" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-48 bg-gray-100">
      {items.map((item, index) => (
        <DropdownMenuItem key={index} onClick={() => navigate(item.path)}>
          <item.icon className="w-4 h-4 mr-2" />
          {item.label}
        </DropdownMenuItem>
      ))}
    </DropdownMenuContent>
  </DropdownMenu>
);

const RhDropdownMenu = ({
  navigate,
}: {
  navigate: ReturnType<typeof useNavigate>;
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button
        variant="outline"
        size="sm"
        aria-label="Ressources Humaines"
        className="text-[#001f3f] font-semibold bg-transparent"
      >
        <Users className="w-4 h-4 mr-2 text-[#ff6600]" />
        RH
        <ChevronDown className="w-4 h-4 ml-2 text-[#ff6600]" />
      </Button>
    </DropdownMenuTrigger>

    <DropdownMenuContent align="end" className="w-64">
      {/* RH MENUS */}
      {RH_MENU_ITEMS.map((item, index) => (
        <DropdownMenu key={index}>
          <DropdownMenuTrigger asChild>
            <DropdownMenuItem className="cursor-pointer">
              <item.icon className="w-4 h-4 mr-2" />
              {item.label}
              <ChevronDown className="w-4 h-4 ml-auto" />
            </DropdownMenuItem>
          </DropdownMenuTrigger>

          <DropdownMenuContent side="right" className="w-48">
            <DropdownMenuItem onClick={() => navigate(item.paths.list)}>
              <ListTodo className="w-4 h-4 mr-2" />
              Liste
            </DropdownMenuItem>

            <DropdownMenuItem onClick={() => navigate(item.paths.new)}>
              <UserPlus className="w-4 h-4 mr-2" />
              Nouveau
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ))}

      {/* Separator */}
      <DropdownMenuSeparator />

      {/* PAYROLL / PAIE */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <DropdownMenuItem className="cursor-pointer">
            <Banknote className="w-4 h-4 mr-2" />
            Paie
            <ChevronDown className="w-4 h-4 ml-auto" />
          </DropdownMenuItem>
        </DropdownMenuTrigger>

        <DropdownMenuContent side="right" className="w-48">
          {PAYROLL_MENU_ITEMS.map((item, index) => (
            <DropdownMenuItem key={index} onClick={() => navigate(item.path)}>
              <item.icon className="w-4 h-4 mr-2" />
              {item.label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </DropdownMenuContent>
  </DropdownMenu>
);

const InventoryDropdownMenu = ({
  navigate,
}: {
  navigate: ReturnType<typeof useNavigate>;
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button
        variant="outline"
        size="sm"
        aria-label="Inventory"
        className="text-[#001f3f] font-semibold bg-transparent"
      >
        <Package className="w-4 h-4 mr-2 text-[#ff6600]" />
        Inventaire
        <ChevronDown className="w-4 h-4 ml-2 text-[#ff6600]" />
      </Button>
    </DropdownMenuTrigger>

    <DropdownMenuContent align="end" className="w-64">
      {/* INVENTORY MENUS */}
      {INVENTORY_MENU_ITEMS.map((item, index) => (
        <DropdownMenu key={index}>
          <DropdownMenuTrigger asChild>
            <DropdownMenuItem className="cursor-pointer">
              <item.icon className="w-4 h-4 mr-2" />
              {item.label}
              <ChevronDown className="w-4 h-4 ml-auto" />
            </DropdownMenuItem>
          </DropdownMenuTrigger>

          <DropdownMenuContent side="right" className="w-48">
            <DropdownMenuItem onClick={() => navigate(item.paths.list)}>
              <ListTodo className="w-4 h-4 mr-2" />
              Liste
            </DropdownMenuItem>

            <DropdownMenuItem onClick={() => navigate(item.paths.new)}>
              <UserPlus className="w-4 h-4 mr-2" />
              Nouveau
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ))}

      {/* Separator */}
      <DropdownMenuSeparator />

      {/* Stock Management */}
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <DropdownMenuItem className="cursor-pointer">
            <Activity className="w-4 h-4 mr-2" />
            Mouvements de Stock
            <ChevronDown className="w-4 h-4 ml-auto" />
          </DropdownMenuItem>
        </DropdownMenuTrigger>

        <DropdownMenuContent side="right" className="w-48">
          <DropdownMenuItem
            onClick={() => navigate("/inventory/stock-in/list")}
          >
            <ListTodo className="w-4 h-4 mr-2" />
            Entrées
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => navigate("/inventory/stock-in/new")}>
            <UserPlus className="w-4 h-4 mr-2" />
            Nouvelle Entrée
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => navigate("/inventory/stock-assigned/list")}
          >
            <ListTodo className="w-4 h-4 mr-2" />
            Assignations
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => navigate("/inventory/stock-assigned/new")}
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Nouvelle Assignation
          </DropdownMenuItem>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={() => navigate("/inventory/stock-out/list")}
          >
            <ListTodo className="w-4 h-4 mr-2" />
            Sorties
          </DropdownMenuItem>
          <DropdownMenuItem
            onClick={() => navigate("/inventory/stock-out/new")}
          >
            <UserPlus className="w-4 h-4 mr-2" />
            Nouvelle Sortie
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </DropdownMenuContent>
  </DropdownMenu>
);

const AdminMenuBranch = ({ currentBranch }: { currentBranch: Branch }) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button
        variant="outline"
        size="sm"
        aria-label="Menu Branche"
        className="text-[#001f3f] font-semibold bg-transparent"
      >
        <GitBranch className="w-4 h-4 mr-2 text-[#ff6600]" />
        Menu Branche
        <ChevronDown className="w-4 h-4 ml-2 text-[#ff6600]" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-64">
      <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">
        Ma Branche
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
          Tableau de Bord Branche
        </Link>
      </DropdownMenuItem>
      <DropdownMenuItem asChild>
        <Link to="/branches">
          <GitBranch className="w-4 h-4 mr-2" />
          Gérer les branches
        </Link>
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

const SettingsDropdownMenu = ({
  navigate,
}: {
  navigate: ReturnType<typeof useNavigate>;
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button
        variant="outline"
        size="sm"
        aria-label="Paramètres"
        className="text-[#001f3f] font-semibold bg-transparent"
      >
        <Settings className="w-4 h-4 mr-2 text-[#ff6600]" />
        Paramètres
        <ChevronDown className="w-4 h-4 ml-2 text-[#ff6600]" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-64">
      <DropdownMenuItem onClick={() => navigate("/siege-social")}>
        <Building2 className="w-4 h-4 mr-2" />
        Siège Social
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      {SETTINGS_MENU_ITEMS.map((item, index) => (
        <DropdownMenu key={index}>
          <DropdownMenuTrigger asChild>
            <DropdownMenuItem className="cursor-pointer">
              <item.icon className="w-4 h-4 mr-2" />
              {item.label}
              <ChevronDown className="w-4 h-4 ml-auto" />
            </DropdownMenuItem>
          </DropdownMenuTrigger>
          <DropdownMenuContent side="right" className="w-48">
            <DropdownMenuItem onClick={() => navigate(item.paths.new)}>
              <item.icon className="w-4 h-4 mr-2" />
              Nouveau
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => navigate(item.paths.list)}>
              <ListTodo className="w-4 h-4 mr-2" />
              Liste
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ))}
      <DropdownMenuSeparator />
    </DropdownMenuContent>
  </DropdownMenu>
);

const UserMenu = ({ onShowProfile }: { onShowProfile: () => void }) => (
  <div className="flex items-center space-x-4">
    <Button
      variant="outline"
      size="sm"
      className="text-[#001f3f] font-semibold bg-transparent hover:bg-gray-100 hover:text-[#ff6600] transition"
      onClick={onShowProfile}
    >
      <User className="w-4 h-4 mr-2 text-[#ff6600]" />
      Profil
    </Button>
    <Link to="/settings">
      <Button
        variant="outline"
        size="sm"
        className="text-[#001f3f] font-semibold bg-transparent"
      >
        <Settings className="w-4 h-4 mr-2 text-[#ff6600]" />
        Paramètres
      </Button>
    </Link>
  </div>
);

const LanguageSelector = ({
  currentLanguage,
  onChange,
}: {
  currentLanguage: Language;
  onChange: (lang: Language) => void;
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button
        variant="outline"
        size="sm"
        aria-label="Language selector"
        className="text-[#001f3f] font-semibold bg-transparent"
      >
        <Globe className="w-4 h-4 mr-2 text-[#ff6600]" />
        {currentLanguage === "fr" ? "FR" : "EN"}
        <ChevronDown className="w-4 h-4 ml-2 text-[#ff6600]" />
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="end" className="w-32">
      <DropdownMenuItem
        onClick={() => onChange("fr")}
        className={currentLanguage === "fr" ? "bg-accent" : ""}
      >
        🇫🇷 Français
      </DropdownMenuItem>
      <DropdownMenuItem
        onClick={() => onChange("en")}
        className={currentLanguage === "en" ? "bg-accent" : ""}
      >
        🇺🇸 English
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

const NotificationButton = ({ count }: { count: number }) => (
  <Button
    variant="outline"
    size="sm"
    aria-label="Notifications"
    className="relative border-[#ff6600]/30 text-[#000] hover:bg-[#ff6600] hover:text-white hover:border-[#ff6600] transition-all duration-200 shadow-sm rounded-xl"
  >
    <Bell className="w-4 h-4" />

    {count > 0 && (
      <Badge
        variant="destructive"
        className="absolute -top-2 -right-2 min-w-[20px] h-5 px-1 rounded-full flex items-center justify-center text-[10px] font-semibold shadow-md"
      >
        {count > 99 ? "99+" : count}
      </Badge>
    )}
  </Button>
);

const UserDropdown = ({
  user,
  onProfileClick,
  onLogout,
}: {
  user: User;
  onProfileClick: () => void;
  onLogout: () => void;
}) => (
  <DropdownMenu>
    <DropdownMenuTrigger asChild>
      <Button variant="ghost" className="relative h-8 w-8 rounded-full">
        <Avatar className="h-8 w-8">
          <AvatarImage
            src={user.avatar || "/placeholder.svg"}
            alt={user.name}
          />
          <AvatarFallback className="relative bg-[#ff6600] text-white font-semibold">
            {user.name
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </AvatarFallback>
        </Avatar>
      </Button>
    </DropdownMenuTrigger>
    <DropdownMenuContent className="w-56" align="end" forceMount>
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
        <span className="text-[#001f3f] font-medium hover:text-[#ff6600]">
          Profil
        </span>
      </DropdownMenuItem>
      <DropdownMenuItem asChild>
        <Link to="/settings">
          <Settings className="mr-2 h-4 w-4" />
          <span>Paramètres</span>
        </Link>
      </DropdownMenuItem>
      <DropdownMenuSeparator />
      <DropdownMenuItem onClick={onLogout}>
        <LogOut className="mr-2 h-4 w-4" />
        <span>Se déconnecter</span>
      </DropdownMenuItem>
    </DropdownMenuContent>
  </DropdownMenu>
);

// Main Component
const SharedHeader = ({
  children,
  userRole: userRoleProp = "admin",
  currentUser: userProp,
  branches: branchesProp,
  currentBranch: currentBranchProp,
}: SharedHeaderProps) => {
  const [currentLanguage, setCurrentLanguage] = useState<Language>("fr");
  const [userRole, setUserRole] = useState<UserRole>(userRoleProp);
  const [userBranchId] = useState(1);
  const [showProfile, setShowProfile] = useState(false);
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

  // Render super admin menus
  const renderSuperAdminMenus = () => (
    <>
      <BranchSwitcher
        branches={branches}
        currentBranch={currentBranch}
        onSwitch={switchBranch}
      />
      {SUPER_ADMIN_MENUS.map((menu, index) => (
        <SimpleDropdownMenu
          key={index}
          label={menu.label}
          icon={menu.icon}
          items={menu.items}
          navigate={navigate}
        />
      ))}
    </>
  );

  // Render admin-only menus
  const renderAdminMenus = () => (
    <>
      <AdminMenuBranch currentBranch={currentBranch} />
      <SettingsDropdownMenu navigate={navigate} />
    </>
  );

  return (
    <header className="border-b bg-white">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between w-full">
          {/* LEFT: Logo */}
          <div className="flex-shrink-0">
            <Link to="/">
              <img
                src={logo}
                alt="SecuHR Logo"
                className="w-40 h-20 object-contain bg-transparent"
              />
            </Link>
          </div>

          {/* CENTER: Navigation */}
          <nav
            className="flex items-center space-x-3 flex-1 justify-center"
            aria-label="Main navigation"
          >
            {userRole === "super_admin" && renderSuperAdminMenus()}

            {(userRole === "admin" || userRole === "super_admin") && (
              <>
                <RhDropdownMenu navigate={navigate} />
                <InventoryDropdownMenu navigate={navigate} />
              </>
            )}

            {userRole === "admin" && renderAdminMenus()}

            {userRole === "user" && (
              <UserMenu onShowProfile={() => setShowProfile(true)} />
            )}
          </nav>

          {/* RIGHT: Actions */}
          <div className="flex items-center space-x-4">
            {children}

            <LanguageSelector
              currentLanguage={currentLanguage}
              onChange={setCurrentLanguage}
            />

            <NotificationButton count={currentUser.notifications} />

            <UserDropdown
              user={currentUser}
              onProfileClick={() => setShowProfile(true)}
              onLogout={handleLogout}
            />
          </div>
        </div>
      </div>

      <ProfilePopup
        open={showProfile}
        onClose={() => setShowProfile(false)}
        user={currentUser}
      />
    </header>
  );
};

export default SharedHeader;
export { SharedHeader };

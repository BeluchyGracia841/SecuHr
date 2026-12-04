// src/service/inventory-service.ts
// Connecté au vrai backend .NET (InventoryController.cs). Les types FE (snake_case,
// src/types/inventory.ts) sont conservés tels quels pour ne rien casser dans les pages
// existantes ; ce fichier fait le pont avec les vrais DTOs backend (camelCase).
import axiosInstance from "../api/axiosInstance";
import type {
  Weapon,
  Ammunition,
  Equipment,
  Vehicle,
  Material,
  StockIn,
  StockAssigned,
  StockOut,
  StatusSummary,
} from "@/types/inventory";

const API_BASE = "/Inventory";

interface ApiResponse<T> {
  success: boolean;
  message: string | null;
  data: T;
}

interface PagedResult<T> {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  items: T[];
}

const listQuery = { page: 1, pageSize: 200, search: "", filter: "" };

const NOT_SUPPORTED = (action: string) =>
  new Error(
    `${action} n'est pas encore disponible côté backend pour ce type d'article.`,
  );

// ============================================
// WEAPONS
// ============================================
interface WeaponDto {
  wpSerie: string;
  wpMark: string;
  wpModel: string;
  wpCaliber: string;
  wpType: string;
  wpCondition: string;
  wpStatus: string;
  createdAt?: string;
  updatedAt?: string;
}

function mapWeapon(dto: WeaponDto): Weapon {
  return {
    wp_serie: dto.wpSerie,
    wp_mark: dto.wpMark,
    wp_model: dto.wpModel,
    wp_caliber: dto.wpCaliber,
    wp_type: dto.wpType as Weapon["wp_type"],
    wp_condition: dto.wpCondition as Weapon["wp_condition"],
    wp_status: dto.wpStatus as Weapon["wp_status"],
    created_at: dto.createdAt,
    updated_at: dto.updatedAt,
  };
}

function unmapWeapon(w: Partial<Weapon>) {
  return {
    wpSerie: w.wp_serie,
    wpMark: w.wp_mark,
    wpModel: w.wp_model,
    wpCaliber: w.wp_caliber,
    wpType: w.wp_type,
    wpCondition: w.wp_condition,
    wpStatus: w.wp_status,
  };
}

export const weaponService = {
  listWeapons: async (): Promise<Weapon[]> => {
    const { data } = await axiosInstance.get<
      ApiResponse<PagedResult<WeaponDto>>
    >(`${API_BASE}/weapons`, { params: listQuery });
    return data.data.items.map(mapWeapon);
  },

  getWeapon: async (wpSerie: string): Promise<Weapon> => {
    const { data } = await axiosInstance.get<ApiResponse<WeaponDto>>(
      `${API_BASE}/weapons/${wpSerie}`,
    );
    return mapWeapon(data.data);
  },

  createWeapon: async (
    weapon: Omit<Weapon, "created_at" | "updated_at">,
  ): Promise<Weapon> => {
    const { data } = await axiosInstance.post<ApiResponse<WeaponDto>>(
      `${API_BASE}/weapons`,
      unmapWeapon(weapon),
    );
    return mapWeapon(data.data);
  },

  updateWeapon: async (
    wpSerie: string,
    weapon: Partial<Weapon>,
  ): Promise<Weapon> => {
    const { data } = await axiosInstance.put<ApiResponse<WeaponDto>>(
      `${API_BASE}/weapons/${wpSerie}`,
      unmapWeapon(weapon),
    );
    return mapWeapon(data.data);
  },

  deleteWeapon: async (wpSerie: string): Promise<void> => {
    await axiosInstance.delete(`${API_BASE}/weapons/${wpSerie}`);
  },

  assignWeapon: async (wpSerie: string, empCode: string): Promise<void> => {
    await axiosInstance.post(
      `${API_BASE}/weapons/${wpSerie}/assign/${empCode}`,
    );
  },

  returnWeapon: async (wpSerie: string): Promise<void> => {
    await axiosInstance.post(`${API_BASE}/weapons/${wpSerie}/return`);
  },
};

// ============================================
// AMMUNITION (munitions)
// ============================================
interface MunitionDto {
  mntCode: number;
  mntCaliber: string;
  mntPackage: string;
  mntCondition: string;
  mntStatus: string;
  createdAt?: string;
  updatedAt?: string;
}

function mapAmmunition(dto: MunitionDto): Ammunition {
  return {
    mnt_code: dto.mntCode,
    mnt_caliber: dto.mntCaliber,
    mnt_package: dto.mntPackage,
    mnt_condition: dto.mntCondition,
    mnt_status: dto.mntStatus,
    created_at: dto.createdAt,
    updated_at: dto.updatedAt,
  };
}

export const ammunitionService = {
  listAmmunition: async (): Promise<Ammunition[]> => {
    const { data } = await axiosInstance.get<
      ApiResponse<PagedResult<MunitionDto>>
    >(`${API_BASE}/munitions`, { params: listQuery });
    return data.data.items.map(mapAmmunition);
  },

  getAmmunition: async (mntCode: number): Promise<Ammunition> => {
    // Le backend n'a pas de GET /munitions/{id} dédié listé : on filtre depuis la liste.
    const all = await ammunitionService.listAmmunition();
    const found = all.find((a) => a.mnt_code === mntCode);
    if (!found) throw new Error("Munition introuvable");
    return found;
  },

  createAmmunition: async (
    ammunition: Omit<Ammunition, "mnt_code" | "created_at" | "updated_at">,
  ): Promise<Ammunition> => {
    const { data } = await axiosInstance.post<ApiResponse<MunitionDto>>(
      `${API_BASE}/munitions`,
      {
        mntCaliber: ammunition.mnt_caliber,
        mntPackage: ammunition.mnt_package,
        mntCondition: ammunition.mnt_condition,
        mntStatus: ammunition.mnt_status,
      },
    );
    return mapAmmunition(data.data);
  },

  updateAmmunition: async (
    mntCode: number,
    ammunition: Partial<Ammunition>,
  ): Promise<Ammunition> => {
    const { data } = await axiosInstance.put<ApiResponse<MunitionDto>>(
      `${API_BASE}/munitions/${mntCode}`,
      {
        mntCode,
        mntCaliber: ammunition.mnt_caliber,
        mntPackage: ammunition.mnt_package,
        mntCondition: ammunition.mnt_condition,
        mntStatus: ammunition.mnt_status,
      },
    );
    return mapAmmunition(data.data);
  },

  deleteAmmunition: async (_mntCode: number): Promise<void> => {
    void _mntCode;
    throw NOT_SUPPORTED("La suppression de munitions");
  },

  addStock: async (mntCode: number, quantity: number): Promise<void> => {
    await axiosInstance.post(`${API_BASE}/munitions/${mntCode}/add-stock`, {
      quantity,
    });
  },

  consume: async (mntCode: number, quantity: number): Promise<void> => {
    await axiosInstance.post(`${API_BASE}/munitions/${mntCode}/consume`, {
      quantity,
    });
  },
};

// ============================================
// EQUIPMENT
// ============================================
interface EquipmentDto {
  eqSerie: string;
  eqMark: string;
  eqModel: string;
  eqType: string;
  eqRef?: string;
  eqCondition: string;
  eqStatus: string;
  createdAt?: string;
  updatedAt?: string;
}

function mapEquipment(dto: EquipmentDto): Equipment {
  return {
    eq_série: dto.eqSerie,
    eq_mark: dto.eqMark,
    eq_model: dto.eqModel,
    eq_type: dto.eqType as Equipment["eq_type"],
    eq_ref: dto.eqRef,
    ep_condition: dto.eqCondition as Equipment["ep_condition"],
    eq_status: dto.eqStatus as Equipment["eq_status"],
    created_at: dto.createdAt,
    updated_at: dto.updatedAt,
  };
}

function unmapEquipment(eq: Partial<Equipment>) {
  return {
    eqSerie: eq.eq_série,
    eqMark: eq.eq_mark,
    eqModel: eq.eq_model,
    eqType: eq.eq_type,
    eqRef: eq.eq_ref,
    eqCondition: eq.ep_condition,
    eqStatus: eq.eq_status,
  };
}

export const equipmentService = {
  listEquipment: async (): Promise<Equipment[]> => {
    const { data } = await axiosInstance.get<
      ApiResponse<PagedResult<EquipmentDto>>
    >(`${API_BASE}/equipments`, { params: listQuery });
    return data.data.items.map(mapEquipment);
  },

  getEquipment: async (eqSerie: string): Promise<Equipment> => {
    const { data } = await axiosInstance.get<ApiResponse<EquipmentDto>>(
      `${API_BASE}/equipments/${eqSerie}`,
    );
    return mapEquipment(data.data);
  },

  createEquipment: async (
    equipment: Omit<Equipment, "created_at" | "updated_at">,
  ): Promise<Equipment> => {
    const { data } = await axiosInstance.post<ApiResponse<EquipmentDto>>(
      `${API_BASE}/equipments`,
      unmapEquipment(equipment),
    );
    return mapEquipment(data.data);
  },

  // NOTE: le backend n'expose pas encore de PUT /equipments/{serie}.
  updateEquipment: async (
    _eqSerie: string,
    _equipment: Partial<Equipment>,
  ): Promise<Equipment> => {
    void _eqSerie;
    void _equipment;
    throw NOT_SUPPORTED("La modification d'un équipement");
  },

  deleteEquipment: async (_eqSerie: string): Promise<void> => {
    void _eqSerie;
    throw NOT_SUPPORTED("La suppression d'un équipement");
  },

  assignEquipment: async (eqSerie: string, empCode: string): Promise<void> => {
    await axiosInstance.post(
      `${API_BASE}/equipments/${eqSerie}/assign/${empCode}`,
    );
  },

  returnEquipment: async (eqSerie: string): Promise<void> => {
    await axiosInstance.post(`${API_BASE}/equipments/${eqSerie}/return`);
  },
};

// ============================================
// VEHICLES
// ============================================
interface VehicleDto {
  vhVin: string;
  vhEngineserie: string;
  vhMark: string;
  vhModel: string;
  vhYear: number;
  vhPower: string;
  vhType: string;
  vhColor: string;
  vhCondition: string;
  vhStatus: string;
  createdAt?: string;
  updatedAt?: string;
}

function mapVehicle(dto: VehicleDto): Vehicle {
  return {
    vh_vin: dto.vhVin,
    vh_engineserie: dto.vhEngineserie,
    vh_mark: dto.vhMark,
    vh_model: dto.vhModel,
    vh_year: dto.vhYear,
    vh_power: dto.vhPower,
    vh_type: dto.vhType as Vehicle["vh_type"],
    vh_color: dto.vhColor,
    vh_condition: dto.vhCondition as Vehicle["vh_condition"],
    vh_status: dto.vhStatus as Vehicle["vh_status"],
    created_at: dto.createdAt,
    updated_at: dto.updatedAt,
  };
}

function unmapVehicle(v: Partial<Vehicle>) {
  return {
    vhVin: v.vh_vin,
    vhEngineserie: v.vh_engineserie,
    vhMark: v.vh_mark,
    vhModel: v.vh_model,
    vhYear: v.vh_year,
    vhPower: v.vh_power,
    vhType: v.vh_type,
    vhColor: v.vh_color,
    vhCondition: v.vh_condition,
    vhStatus: v.vh_status,
  };
}

export const vehicleService = {
  listVehicles: async (): Promise<Vehicle[]> => {
    const { data } = await axiosInstance.get<
      ApiResponse<PagedResult<VehicleDto>>
    >(`${API_BASE}/vehicles`, { params: listQuery });
    return data.data.items.map(mapVehicle);
  },

  getVehicle: async (vhVin: string): Promise<Vehicle> => {
    const { data } = await axiosInstance.get<ApiResponse<VehicleDto>>(
      `${API_BASE}/vehicles/${vhVin}`,
    );
    return mapVehicle(data.data);
  },

  createVehicle: async (
    vehicle: Omit<Vehicle, "created_at" | "updated_at">,
  ): Promise<Vehicle> => {
    const { data } = await axiosInstance.post<ApiResponse<VehicleDto>>(
      `${API_BASE}/vehicles`,
      unmapVehicle(vehicle),
    );
    return mapVehicle(data.data);
  },

  // NOTE: le backend n'expose pas encore de PUT /vehicles/{vin}.
  updateVehicle: async (
    _vhVin: string,
    _vehicle: Partial<Vehicle>,
  ): Promise<Vehicle> => {
    void _vhVin;
    void _vehicle;
    throw NOT_SUPPORTED("La modification d'un véhicule");
  },

  deleteVehicle: async (_vhVin: string): Promise<void> => {
    void _vhVin;
    throw NOT_SUPPORTED("La suppression d'un véhicule");
  },

  assignVehicle: async (vhVin: string, stationCode: string): Promise<void> => {
    await axiosInstance.post(
      `${API_BASE}/vehicles/${vhVin}/assign/${stationCode}`,
    );
  },

  returnVehicle: async (vhVin: string): Promise<void> => {
    await axiosInstance.post(`${API_BASE}/vehicles/${vhVin}/return`);
  },
};

// ============================================
// MATERIALS
// ============================================
interface MaterialDto {
  matCode: number;
  matType: string;
  matPackage: string;
  matCondition: string;
  matStatus: string;
  createdAt?: string;
  updatedAt?: string;
}

function mapMaterial(dto: MaterialDto): Material {
  return {
    mat_code: dto.matCode,
    mat_type: dto.matType,
    created_at: dto.createdAt,
    updated_at: dto.updatedAt,
  };
}

export const materialService = {
  listMaterials: async (): Promise<Material[]> => {
    const { data } = await axiosInstance.get<
      ApiResponse<PagedResult<MaterialDto>>
    >(`${API_BASE}/materials`, { params: listQuery });
    return data.data.items.map(mapMaterial);
  },

  getMaterial: async (matCode: number): Promise<Material> => {
    const all = await materialService.listMaterials();
    const found = all.find((m) => m.mat_code === matCode);
    if (!found) throw new Error("Matériel introuvable");
    return found;
  },

  createMaterial: async (
    material: Omit<Material, "mat_code" | "created_at" | "updated_at">,
  ): Promise<Material> => {
    const { data } = await axiosInstance.post<ApiResponse<MaterialDto>>(
      `${API_BASE}/materials`,
      {
        matType: material.mat_type,
        matPackage: "Unité",
        matCondition: "Excellent",
        matStatus: "En stock",
      },
    );
    return mapMaterial(data.data);
  },

  updateMaterial: async (
    matCode: number,
    material: Partial<Material>,
  ): Promise<Material> => {
    const { data } = await axiosInstance.put<ApiResponse<MaterialDto>>(
      `${API_BASE}/materials/${matCode}`,
      { matCode, matType: material.mat_type },
    );
    return mapMaterial(data.data);
  },

  deleteMaterial: async (_matCode: number): Promise<void> => {
    void _matCode;
    throw NOT_SUPPORTED("La suppression de matériel");
  },

  addStock: async (matCode: number, quantity: number): Promise<void> => {
    await axiosInstance.post(`${API_BASE}/materials/${matCode}/add-stock`, {
      quantity,
    });
  },

  consume: async (matCode: number, quantity: number): Promise<void> => {
    await axiosInstance.post(`${API_BASE}/materials/${matCode}/consume`, {
      quantity,
    });
  },
};

// ============================================
// STOCK-IN (entrées de stock) -> POST /stock-entries/receive
// ============================================
interface StockEntryDto {
  steCode: number;
  steDate: string;
  steCategory: string;
  steName: string;
  steSerie?: string;
  steCondition: string;
  steQty: number;
  steStatus: string;
  createdAt?: string;
  updatedAt?: string;
}

function mapStockIn(dto: StockEntryDto): StockIn {
  return {
    sti_code: dto.steCode,
    sti_date: dto.steDate,
    sti_category: dto.steCategory as StockIn["sti_category"],
    sti_qty: dto.steQty,
    created_at: dto.createdAt,
    updated_at: dto.updatedAt,
  };
}

function itemRefFrom(entry: Partial<StockIn & StockOut>) {
  return (
    entry.wp_serie ||
    entry.eq_serie ||
    entry.vh_vin ||
    (entry.mat_code
      ? `MAT-${entry.mat_code}`
      : entry.mn_code
        ? `MN-${entry.mn_code}`
        : "Article")
  );
}

export const stockInService = {
  listStockIn: async (): Promise<StockIn[]> => {
    const { data } = await axiosInstance.get<
      ApiResponse<PagedResult<StockEntryDto>>
    >(`${API_BASE}/stock-entries`, { params: listQuery });
    return data.data.items.map(mapStockIn);
  },

  getStockIn: async (stiCode: number): Promise<StockIn> => {
    const all = await stockInService.listStockIn();
    const found = all.find((s) => s.sti_code === stiCode);
    if (!found) throw new Error("Entrée de stock introuvable");
    return found;
  },

  // NOTE: le formulaire ne collecte pas de "nom" ni de "condition" pour l'entrée de
  // stock alors que le backend les exige. Valeurs par défaut en attendant que le
  // formulaire soit complété avec ces champs.
  createStockIn: async (
    entry: Omit<StockIn, "sti_code" | "created_at" | "updated_at">,
  ): Promise<StockIn> => {
    const { data } = await axiosInstance.post<ApiResponse<StockEntryDto>>(
      `${API_BASE}/stock-entries/receive`,
      {
        steDate: entry.sti_date,
        steCategory: entry.sti_category,
        steName: `Entrée ${itemRefFrom(entry)}`,
        wpSerie: entry.wp_serie,
        eqSerie: entry.eq_serie,
        vhVin: entry.vh_vin,
        mntCode: entry.mn_code,
        matCode: entry.mat_code,
        steQty: entry.sti_qty,
        steCondition: "Excellent",
      },
    );
    return mapStockIn(data.data);
  },

  updateStockIn: async (
    _stiCode: number,
    _entry: Partial<StockIn>,
  ): Promise<StockIn> => {
    void _stiCode;
    void _entry;
    throw NOT_SUPPORTED("La modification d'une entrée de stock");
  },

  deleteStockIn: async (_stiCode: number): Promise<void> => {
    void _stiCode;
    throw NOT_SUPPORTED("La suppression d'une entrée de stock");
  },
};

// ============================================
// STOCK-OUT & STOCK-ASSIGNED
// Le backend gère les deux via le même endpoint POST /stock-outs/issue, en distinguant
// via "StoReason": "Assignation" | "Remise" | "Mise au rancart".
// ============================================
interface StockOutDto {
  stoCode: number;
  stoDate: string;
  stoCategory: string;
  stoDescription: string;
  stoReason: string;
  stoSerie?: string;
  stoQty: number;
  stoCondition: string;
  stoStatus: string;
  consType?: string;
  consName?: string;
  stoComment?: string;
  createdAt?: string;
  updatedAt?: string;
}

function mapStockOut(dto: StockOutDto): StockOut {
  return {
    sto_code: dto.stoCode,
    sto_date: dto.stoDate,
    sto_category: dto.stoCategory as StockOut["sto_category"],
    sto_serie: dto.stoSerie,
    sto_description: dto.stoDescription,
    sto_condition: dto.stoCondition as StockOut["sto_condition"],
    sto_reason: dto.stoReason,
    cons_type: dto.consType,
    cons_name: dto.consName,
    sto_qty: dto.stoQty,
    sto_quantity: dto.stoQty,
    created_at: dto.createdAt,
    updated_at: dto.updatedAt,
  };
}

export const stockOutService = {
  listStockOut: async (): Promise<StockOut[]> => {
    const { data } = await axiosInstance.get<
      ApiResponse<PagedResult<StockOutDto>>
    >(`${API_BASE}/stock-outs`, { params: listQuery });
    return data.data.items.map(mapStockOut);
  },

  getStockOut: async (stoCode: number): Promise<StockOut> => {
    const all = await stockOutService.listStockOut();
    const found = all.find((s) => s.sto_code === stoCode);
    if (!found) throw new Error("Sortie de stock introuvable");
    return found;
  },

  createStockOut: async (
    entry: Omit<StockOut, "sto_code" | "created_at" | "updated_at">,
  ): Promise<StockOut> => {
    const { data } = await axiosInstance.post<ApiResponse<StockOutDto>>(
      `${API_BASE}/stock-outs/issue`,
      {
        stoDate: entry.sto_date,
        stoCategory: entry.sto_category,
        stoDescription: entry.sto_description || `Sortie ${itemRefFrom(entry)}`,
        stoReason: entry.sto_reason || "Remise",
        wpSerie: entry.wp_serie,
        eqSerie: entry.eq_serie,
        vhVin: entry.vh_vin,
        mntCode: entry.mn_code,
        matCode: entry.mat_code,
        stoQty: entry.sto_qty,
        consType: entry.cons_type,
        consName: entry.cons_name,
        stoCondition: entry.sto_condition || "Excellent",
        stoStatus: "Sorti",
      },
    );
    return mapStockOut(data.data);
  },

  updateStockOut: async (
    _stoCode: number,
    _entry: Partial<StockOut>,
  ): Promise<StockOut> => {
    void _stoCode;
    void _entry;
    throw NOT_SUPPORTED("La modification d'une sortie de stock");
  },

  deleteStockOut: async (_stoCode: number): Promise<void> => {
    void _stoCode;
    throw NOT_SUPPORTED("La suppression d'une sortie de stock");
  },

  returnStockItem: async (stoCode: number): Promise<void> => {
    await axiosInstance.post(`${API_BASE}/stock-outs/${stoCode}/return`);
  },
};

export const stockAssignedService = {
  listStockAssigned: async (): Promise<StockAssigned[]> => {
    const outs = await stockOutService.listStockOut();
    return outs
      .filter((o) => o.sto_reason === "Assignation")
      .map((o) => ({
        sta_code: o.sto_code,
        sta_date: o.sto_date,
        sta_category: o.sto_category,
        con_code: 0,
        sta_qty: o.sto_qty,
        sta_comment: o.cons_name,
        created_at: o.created_at,
        updated_at: o.updated_at,
      }));
  },

  getStockAssigned: async (staCode: number): Promise<StockAssigned> => {
    const all = await stockAssignedService.listStockAssigned();
    const found = all.find((s) => s.sta_code === staCode);
    if (!found) throw new Error("Assignation introuvable");
    return found;
  },

  createStockAssigned: async (
    entry: Omit<StockAssigned, "sta_code" | "created_at" | "updated_at"> & {
      wp_serie?: string;
      eq_serie?: string;
      vh_vin?: string;
      mn_code?: number;
      mat_code?: number;
    },
  ): Promise<StockAssigned> => {
    const { data } = await axiosInstance.post<ApiResponse<StockOutDto>>(
      `${API_BASE}/stock-outs/issue`,
      {
        stoDate: entry.sta_date,
        stoCategory: entry.sta_category,
        stoDescription: `Assignation ${itemRefFrom(entry)}`,
        stoReason: "Assignation",
        wpSerie: entry.wp_serie,
        eqSerie: entry.eq_serie,
        vhVin: entry.vh_vin,
        mntCode: entry.mn_code,
        matCode: entry.mat_code,
        stoQty: entry.sta_qty,
        stoCondition: "Excellent",
        // "Assignation" is the status the backend expects: returning or
        // reassigning an item checks StoStatus against it, and sets "Remise"
        // once the item comes back. WeaponService, EquipmentService and
        // VehicleService all write the same value.
        stoStatus: "Assignation",
        stoComment: entry.sta_comment,
      },
    );
    return {
      sta_code: data.data.stoCode,
      sta_date: data.data.stoDate,
      sta_category: data.data.stoCategory as StockAssigned["sta_category"],
      con_code: 0,
      sta_qty: data.data.stoQty,
      sta_comment: data.data.stoComment,
      created_at: data.data.createdAt,
      updated_at: data.data.updatedAt,
    };
  },

  updateStockAssigned: async (
    _staCode: number,
    _entry: Partial<StockAssigned>,
  ): Promise<StockAssigned> => {
    void _staCode;
    void _entry;
    throw NOT_SUPPORTED("La modification d'une assignation");
  },

  deleteStockAssigned: async (_staCode: number): Promise<void> => {
    void _staCode;
    throw NOT_SUPPORTED("La suppression d'une assignation");
  },
};

// ============================================
// STATUS SUMMARY / RAPPORTS
// ============================================
export const statusSummaryService = {
  listStatusSummaries: async (): Promise<StatusSummary[]> => {
    const { data } = await axiosInstance.get(
      `${API_BASE}/reports/status-summary`,
    );
    // Le backend renvoie un objet de synthèse (pas une liste paginée classique).
    // On l'adapte en tableau si nécessaire pour rester compatible avec la page liste.
    const payload = data.data;
    return Array.isArray(payload) ? payload : (payload?.items ?? []);
  },

  getStatusSummary: async (ssCode: number): Promise<StatusSummary> => {
    const all = await statusSummaryService.listStatusSummaries();
    const found = all.find((s) => s.ss_code === ssCode);
    if (!found) throw new Error("Résumé introuvable");
    return found;
  },
};

export const getBalanceReport = async (asOfDate?: string) => {
  const { data } = await axiosInstance.get(`${API_BASE}/reports/balance`, {
    params: { asOfDate },
  });
  return data.data;
};

export const getMovementReport = async (startDate: string, endDate: string) => {
  const { data } = await axiosInstance.get(`${API_BASE}/reports/movement`, {
    params: { startDate, endDate },
  });
  return data.data;
};

export const getValueReport = async (asOfDate?: string) => {
  const { data } = await axiosInstance.get(`${API_BASE}/reports/value`, {
    params: { asOfDate },
  });
  return data.data;
};

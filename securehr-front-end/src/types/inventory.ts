// Weapon Type
export interface Weapon {
  wp_serie: string; // Primary key - serial number (alphanumérique 20)
  wp_mark: string; // Brand
  wp_model: string; // Model
  wp_caliber: string; // Caliber: 9mm, 12ga, 38mm, 357 magnum, 380 ACP, 40 S&W
  wp_type:
    | "Pistolet"
    | "Revolver"
    | "Fusil de chasse"
    | "Fusil d'assaut"
    | "Fusil de précision";
  wp_condition: "Acceptable" | "Bon" | "Excellent" | "Endommagé"; // Default: Excellent
  wp_status: "En stock" | "Assigné" | "Détruit" | "Rebut"; // Default: En stock
  created_at?: string;
  updated_at?: string;
}

// Ammunition Type
export interface Ammunition {
  mnt_code: number;
  mnt_caliber: string;
  mnt_package: string;
  mnt_condition: string;
  mnt_status: string;
  created_at?: string;
  updated_at?: string;
}

// Equipment Type
export interface Equipment {
  eq_série: string; // Primary key - IMEI or identifier (alphanumérique 22)
  eq_mark: string; // Brand
  eq_model: string; // Model
  eq_type:
    | "Téléphone"
    | "Radio"
    | "Ordinateur de bureau"
    | "Laptop"
    | "Imprimante"
    | "Routeur"
    | "Antenne";
  eq_ref?: string; // Optional reference code
  ep_condition: "Acceptable" | "Bon" | "Excellent" | "Endommagé"; // Default: Excellent
  eq_status: "En stock" | "Assigné" | "Détruit" | "Rebut"; // Default: En stock
  created_at?: string;
  updated_at?: string;
}

// Vehicle Type
export interface Vehicle {
  vh_vin: string; // Primary key - VIN (17 characters)
  vh_engineserie: string; // Engine serial number
  vh_mark: string; // Brand
  vh_model: string; // Model
  vh_year: number; // Year
  vh_power: string; // Power
  vh_type:
    | "Motocyclette"
    | "Voiture"
    | "SUV AWD"
    | "SUV 4WV"
    | "Pickup"
    | "Poids Lourd";
  vh_color: string; // Color
  vh_condition: "Acceptable" | "Bon" | "Excellent" | "Endommagé"; // Default: Excellent
  vh_status: "En stock" | "Assigné" | "Détruit" | "Rebut"; // Default: En stock
  created_at?: string;
  updated_at?: string;
}

// Materials Type
export interface Material {
  mat_code: number; // Primary key - auto-incremented
  mat_type: string; // Type: Casquette, Chemise, Pantalon, Botte, Ceinture, Cartouchière, Porte-gaz, Menotte, Gaz poivré
  created_at?: string;
  updated_at?: string;
}

// Stock-In Type (Entry/Receipt)
export interface StockIn {
  sti_code: number; // Primary key - auto-incremented
  sti_date: string; // Date of stock entry
  sti_category:
    | "Arme à feu"
    | "Munition"
    | "Équipement"
    | "Véhicule"
    | "Autres matériels";
  wp_serie?: string; // Weapon reference (FK)
  eq_serie?: string; // Equipment reference (FK)
  vh_vin?: string; // Vehicle reference (FK)
  mn_code?: number; // Ammunition reference (FK)
  mat_code?: number; // Material reference (FK)
  sti_qty: number; // Quantity (default: 1 for weapon/equipment/vehicle, 0 for others)
  created_at?: string;
  updated_at?: string;
}

// Stock-Assigned Type
export interface StockAssigned {
  sta_code: number; // Primary key - auto-incremented
  sta_date: string; // Date of assignment
  sta_category:
    | "Arme à feu"
    | "Munition"
    | "Équipement"
    | "Véhicule"
    | "Autres matériels";
  wp_serie?: string; // Weapon reference (FK)
  eq_serie?: string; // Equipment reference (FK)
  vh_vin?: string; // Vehicle reference (FK)
  mn_code?: number; // Ammunition reference (FK)
  mat_code?: number; // Material reference (FK)
  con_code: number; // Consignee reference (FK)
  sta_qty: number; // Quantity assigned (default: 1 for weapon/equipment/vehicle, 0 for others)
  sta_comment?: string; // Optional comment
  created_at?: string;
  updated_at?: string;
}

// Consignee Type
export interface Consignee {
  cons_code: number; // Primary key - auto-incremented
  cons_type: "Employé" | "Poste d'affectation"; // Type
  emp_code?: string; // Employee reference (FK)
  scode?: string; // Station/Post reference (FK)
  cons_name: string; // Name (employee name or station name)
  cons_id?: string; // ID (employee ID if applicable)
  created_at?: string;
  updated_at?: string;
}

// Stock-Out Type (Disbursement/Removal)
export interface StockOut {
  sto_code: number; // Primary key - auto-incremented
  sto_date: string; // Date of stock removal
  sto_category:
    | "Arme à feu"
    | "Munition"
    | "Équipement"
    | "Véhicule"
    | "Autres matériels";
  wp_serie?: string; // Weapon reference (FK)
  eq_serie?: string; // Equipment reference (FK)
  vh_vin?: string; // Vehicle reference (FK)
  mn_code?: number; // Ammunition reference (FK)
  mat_code?: number; // Material reference (FK)
  sto_serie?: string; // Item serial number or unique reference
  sto_description?: string; // Description of the removed item
  sto_condition?: "Acceptable" | "Bon" | "Excellent" | "Endommagé";
  sto_reason?: string; // Reason for removal
  sto_quantity?: number; // Quantity removed
  cons_type?: string; // Beneficiary type
  cons_name?: string; // Beneficiary name
  sto_qty: number; // Quantity removed (default: 1 for weapon/equipment/vehicle, 0 for others)
  created_at?: string;
  updated_at?: string;
}

export interface StatusSummary {
  ss_code: number; // Primary key - auto-incremented
  ss_date: string; // Date of status update
  ss_category:
    | "Arme à feu"
    | "Munition"
    | "Équipement"
    | "Véhicule"
    | "Autres matériels";
  ss_description: string; // Description of the status record
  ss_current_state:
    | "Acceptable"
    | "Bon"
    | "Excellent"
    | "Endommagé"
    | "En stock"
    | "Assigné"
    | "Détruit"
    | "Rebut";
  ss_qty: number; // Quantity under the current state
  sm_category?:
    | "Arme à feu"
    | "Munition"
    | "Équipement"
    | "Véhicule"
    | "Autres matériels";
  sm_date?: string;
  sm_description?: string;
  sm_condition?:
    | "Acceptable"
    | "Bon"
    | "Excellent"
    | "Endommagé"
    | "En stock"
    | "Assigné"
    | "Détruit"
    | "Rebut";
  sm_balance?: number;
  created_at?: string;
  updated_at?: string;
}

// Stock Condition Type
export interface StockCondition {
  sc_code?: number;
  sc_date?: string;
  item_type:
    | "Arme à feu"
    | "Munition"
    | "Équipement"
    | "Véhicule"
    | "Autres matériels";
  item_reference: string; // FK to relevant table
  condition_before: "Acceptable" | "Bon" | "Excellent" | "Endommagé";
  condition_after: "Acceptable" | "Bon" | "Excellent" | "Endommagé";
  note?: string;
  created_at?: string;
  updated_at?: string;
}

// Filter types for searches
export interface InventoryFilter {
  field: string;
  operator:
    | "égal à"
    | "contient"
    | "plus grand que"
    | "plus petit que"
    | "entre";
  value1: string | number;
  value2?: string | number;
}

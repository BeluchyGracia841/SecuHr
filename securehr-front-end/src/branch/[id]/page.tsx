"use client";

import { useState } from "react";
import { useParams } from "next/navigation";

import {
  Users,
  MapPin,
  UserCheck,
  DollarSign,
  Calendar,
  Building2,
  Phone,
  Mail,
} from "lucide-react";
import SharedHeader from "../../components/primary-header";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../components/ui/card";

interface BranchDetails {
  id: number;
  name: string;
  location: string;
  address: string;
  phone: string;
  email: string;
  manager: string;
  activePosts: number;
  totalEmployees: number;
  employeesOnLeave: number;
  loansAmount: number;
  advancesAmount: number;
  presentToday: number;
  activeSanctions: number;
  leaveRequests: number;
  status: "active" | "inactive";
}

export default function BranchDashboard() {
  const params = useParams();
  const branchId = params.id as string;

  const [branchData] = useState<BranchDetails>({
    id: Number.parseInt(branchId),
    name: "Branche Nord",
    location: "Quebec",
    address: "456 Avenue Nord, Quebec, QC G1A 1A1",
    phone: "+1 (418) 234-5678",
    email: "quebec@securhr.com",
    manager: "Marie Tremblay",
    activePosts: 8,
    totalEmployees: 28,
    employeesOnLeave: 2,
    loansAmount: 8500,
    advancesAmount: 1200,
    presentToday: 26,
    activeSanctions: 1,
    leaveRequests: 2,
    status: "active",
  });

  return (
    <div className="min-h-screen bg-background">
      <SharedHeader
        title={branchData.name}
        description={`Tableau de bord - ${branchData.location}`}
        showBackButton={true}
      />

      <main className="container mx-auto px-6 py-8">
        {/* Branch Info */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Building2 className="w-5 h-5 mr-2" />
              Informations de la branche
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <p className="text-sm font-medium">Adresse</p>
                <p className="text-sm text-muted-foreground">
                  {branchData.address}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Téléphone</p>
                <p className="text-sm text-muted-foreground flex items-center">
                  <Phone className="w-4 h-4 mr-1" />
                  {branchData.phone}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Email</p>
                <p className="text-sm text-muted-foreground flex items-center">
                  <Mail className="w-4 h-4 mr-1" />
                  {branchData.email}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Gestionnaire</p>
                <p className="text-sm text-muted-foreground">
                  {branchData.manager}
                </p>
              </div>
              <div className="space-y-2">
                <p className="text-sm font-medium">Statut</p>
                <Badge
                  variant={
                    branchData.status === "active" ? "default" : "destructive"
                  }
                >
                  {branchData.status === "active" ? "Actif" : "Inactif"}
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Branch Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Postes actifs
              </CardTitle>
              <MapPin className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{branchData.activePosts}</div>
              <p className="text-xs text-muted-foreground">
                Postes de sécurité
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Employés</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {branchData.totalEmployees}
              </div>
              <p className="text-xs text-muted-foreground">
                {branchData.employeesOnLeave} en congé
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Présences aujourd'hui
              </CardTitle>
              <UserCheck className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {branchData.presentToday}
              </div>
              <p className="text-xs text-muted-foreground">Agents présents</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Prêts et avances
              </CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                $
                {(
                  branchData.loansAmount + branchData.advancesAmount
                ).toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                Montants mobilisés
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Branch-specific content would go here */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Activité de la branche</CardTitle>
              <CardDescription>
                Actions récentes dans cette branche
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center space-x-4 p-3 rounded-lg bg-muted/50">
                  <div className="w-2 h-2 bg-accent rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">
                      Agent Martin a pointé à 07:45
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Poste : Centre Commercial
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-4 p-3 rounded-lg bg-muted/50">
                  <div className="w-2 h-2 bg-secondary rounded-full"></div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">Nouveau contrat signé</p>
                    <p className="text-xs text-muted-foreground">
                      Banque TD • 6 mois
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Actions rapides</CardTitle>
              <CardDescription>
                Gestion spécifique à cette branche
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                className="w-full justify-start bg-transparent text-[#001f3f] font-semibold hover:text-[#ff6600]"
                variant="outline"
              >
                <Users className="w-4 h-4 mr-2 text-[#ff6600]" />
                Employés de la branche
              </Button>
              <Button
                className="w-full justify-start bg-transparent text-[#001f3f] font-semibold hover:text-[#ff6600]"
                variant="outline"
              >
                <MapPin className="w-4 h-4 mr-2 text-[#ff6600]" />
                Postes assignés
              </Button>
              <Button
                className="w-full justify-start bg-transparent text-[#001f3f] font-semibold hover:text-[#ff6600]"
                variant="outline"
              >
                <Calendar className="w-4 h-4 mr-2 text-[#ff6600]" />
                Horaires locaux
              </Button>
              <Button
                className="w-full justify-start bg-transparent text-[#001f3f] font-semibold hover:text-[#ff6600]"
                variant="outline"
              >
                <DollarSign className="w-4 h-4 mr-2 text-[#ff6600]" />
                Paie de la branche
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}

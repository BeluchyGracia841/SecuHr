"use client";
import { useState, useEffect, useCallback } from "react";
import { Building2, Plus, X, MoreVertical, Edit, Network } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link } from "react-router-dom";
import { getBranches, type Branch } from "@/service/branch-service";

export default function BranchesPage() {
  const navigate = useNavigate();
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const data = await getBranches();
        setBranches(data);
      } catch (err) {
        setError("Erreur lors du chargement des branches");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchBranches();
  }, []);

  const handleConnectToBranch = useCallback(
    (branchId: number) => {
      navigate(`/branch/${branchId}`);
    },
    [navigate],
  );

  const handleEditBranch = useCallback(
    (branchId: number) => {
      navigate(`/branches/edit/${branchId}`);
    },
    [navigate],
  );

  return (
    <div className="min-h-screen bg-background">
      <main className="container mx-auto px-6 py-8">
        <div className="flex flex-wrap gap-3 items-center justify-between mb-6">
          <div className="flex items-center gap-2"></div>
          <div className="flex items-center space-x-2">
            <Button asChild className="bg-amber-600 hover:bg-amber-700">
              <Link to="/branches/new">
                <Plus className="w-4 h-4 mr-2" />
                Nouveau
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link to="/">
                <X className="w-4 h-4 mr-2" />
                Sortie
              </Link>
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Building2 className="w-5 h-5 mr-2" />
              Branches et Siège Social
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">Chargement...</div>
            ) : error ? (
              <div className="text-center py-8 text-red-500">{error}</div>
            ) : branches.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                Aucune branche trouvée
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Nom</TableHead>
                    <TableHead>Adresse</TableHead>
                    <TableHead>Téléphone</TableHead>
                    <TableHead>Gestionnaire</TableHead>
                    <TableHead>Statut</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {branches.map((branch) => (
                    <TableRow key={branch.branchId}>
                      <TableCell>
                        <Badge
                          variant={
                            branch.branchType === "Siège Social"
                              ? "default"
                              : "secondary"
                          }
                        >
                          {branch.branchType}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-medium">
                        {branch.branchName}
                      </TableCell>
                      <TableCell className="max-w-xs truncate">
                        {branch.branchAddress}
                      </TableCell>
                      <TableCell>{branch.branchPhone1}</TableCell>
                      <TableCell>{branch.branchManager}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            branch.branchStatus === "Actif"
                              ? "default"
                              : "destructive"
                          }
                        >
                          {branch.branchStatus}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button variant="ghost" size="sm">
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onClick={() => handleEditBranch(branch.branchId)}
                            >
                              <Edit className="w-4 h-4 mr-2" />
                              Modifie
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onClick={() =>
                                handleConnectToBranch(branch.branchId)
                              }
                            >
                              <Network className="w-4 h-4 mr-2" />
                              Connecte
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}

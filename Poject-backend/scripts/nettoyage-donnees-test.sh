#!/usr/bin/env bash
#
# Supprime les donnees de test creees pendant la verification du flow applicatif.
# Les enregistrements de test portent un suffixe de deux lettres : ZZ, LF, FG,
# EC, JU... (codes E__001, A__, ST__, S__, L__, W__001, Q__001, VIN__0001).
#
#   ./nettoyage-donnees-test.sh              -> montre ce qui serait supprime
#   ./nettoyage-donnees-test.sh --supprimer  -> supprime pour de vrai
#   ./nettoyage-donnees-test.sh --supprimer --comptes
#                                            -> supprime aussi les 11 comptes de test
#
set -euo pipefail

CONTENEUR=${SECUHR_SQL_CONTAINER:-securhr_sql}
BASE=${SECUHR_DB:-SecuHR}
# Mot de passe hors du script : export SECUHR_SA_PASSWORD=... avant de lancer.
MDP=${SECUHR_SA_PASSWORD:-}

if [ -z "$MDP" ]; then
  echo "Definis d'abord le mot de passe sa :" >&2
  echo "  export SECUHR_SA_PASSWORD='...'" >&2
  exit 1
fi

MODE_SUPPRESSION=0
AVEC_COMPTES=0
for arg in "$@"; do
  case "$arg" in
    --supprimer) MODE_SUPPRESSION=1 ;;
    --comptes)   AVEC_COMPTES=1 ;;
    *) echo "Option inconnue : $arg" >&2; exit 1 ;;
  esac
done

sq() {
  docker exec -i "$CONTENEUR" /opt/mssql-tools18/bin/sqlcmd \
    -S localhost -U sa -P "$MDP" -C -d "$BASE" -h -1 -W -s"|" -Q "$1"
}

# table | condition
CIBLES=(
  "employee_payroll|PyCode IN ('2026.09.30','2026.10.31','2026.11.01','2026.08.15','2026.07.31')"
  "payroll|PyrCode IN ('2026.09.30','2026.10.31','2026.11.01','2026.08.15','2026.07.31')"
  "formula|DeductCode IN (SELECT DeductCode FROM deductible WHERE DeductName LIKE 'ONA %')"
  "deductible|DeductName LIKE 'ONA %'"
  "status_sum|1=1"
  "status_log|1=1"
  "stock_out|1=1"
  "stock_entry|1=1"
  "stock_log|1=1"
  "weapon|WpSerie LIKE 'W__001'"
  "equipment|EqSerie LIKE 'Q__001'"
  "vehicle|VhVin LIKE 'VIN__0001'"
  "munition|MntPackage = 'Boite de 50'"
  "materials|MatType LIKE 'Uniforme %' OR MatType LIKE 'Gilet %'"
  "employee_leave|(EmpCode LIKE 'E[A-Z][A-Z]001' OR EmpCode LIKE 'EMP[0-9][0-9][0-9][0-9]') AND EmpCode <> 'EMP001'"
  "employee_leave_bal|(EmpCode LIKE 'E[A-Z][A-Z]001' OR EmpCode LIKE 'EMP[0-9][0-9][0-9][0-9]') AND EmpCode <> 'EMP001'"
  "employee_loan|(EmpCode LIKE 'E[A-Z][A-Z]001' OR EmpCode LIKE 'EMP[0-9][0-9][0-9][0-9]') AND EmpCode <> 'EMP001'"
  "employee_sanction|(EmpCode LIKE 'E[A-Z][A-Z]001' OR EmpCode LIKE 'EMP[0-9][0-9][0-9][0-9]') AND EmpCode <> 'EMP001'"
  "employee_schedule|(EmpCode LIKE 'E[A-Z][A-Z]001' OR EmpCode LIKE 'EMP[0-9][0-9][0-9][0-9]') AND EmpCode <> 'EMP001'"
  "employee_assignment|(EmpCode LIKE 'E[A-Z][A-Z]001' OR EmpCode LIKE 'EMP[0-9][0-9][0-9][0-9]') AND EmpCode <> 'EMP001'"
  "employee_contact_urgence|(EmpCode LIKE 'E[A-Z][A-Z]001' OR EmpCode LIKE 'EMP[0-9][0-9][0-9][0-9]') AND EmpCode <> 'EMP001'"
  "employee_salary|(EmpCode LIKE 'E[A-Z][A-Z]001' OR EmpCode LIKE 'EMP[0-9][0-9][0-9][0-9]') AND EmpCode <> 'EMP001'"
  "employee_pi|(EmpCode LIKE 'E[A-Z][A-Z]001' OR EmpCode LIKE 'EMP[0-9][0-9][0-9][0-9]') AND EmpCode <> 'EMP001'"
  "applicant|ApCode LIKE 'A__'"
  "address|Street1 LIKE 'Rue Test %' OR Street1 LIKE 'Rue [A-Z][A-Z]' OR Street1 = 'Rue Demo UI'"
  "station|Scode LIKE 'ST__'"
  "schedule|SchedName LIKE 'Jour __'"
  "sanction|SancCode LIKE 'S__'"
  "leaves|LvCode LIKE 'L__'"
  "department|DeptName LIKE 'Operations __'"
  "branch|BranchName LIKE 'Branche __%'"
  "message|Subject LIKE 'Test __'"
  "announcement|Title LIKE 'Annonce __%'"
)

if [ "$AVEC_COMPTES" = "1" ]; then
  CIBLES+=(
    "user_db|Username IN ('t_admin','t_hradm','t_hrclk','t_opsadm','t_opsclk','t_dpadm','t_dpclk','t_lgadm','t_lgclk','t_lect')"
    "user_invitation|Email LIKE '%@test.ht'"
  )
fi

if [ "$MODE_SUPPRESSION" = "0" ]; then
  echo "=== Apercu (rien n'est supprime) ==="
  for cible in "${CIBLES[@]}"; do
    table=${cible%%|*}; cond=${cible#*|}
    n=$(sq "SELECT COUNT(*) FROM [$table] WHERE $cond" 2>/dev/null | head -1 | tr -d '[:space:]')
    [ "${n:-0}" != "0" ] && printf "  %-28s %s ligne(s)\n" "$table" "$n"
  done
  echo
  echo "Relance avec --supprimer pour appliquer."
  exit 0
fi

echo "=== Suppression ==="
# Ordre inverse : les tables filles d'abord, pour ne pas heurter les cles etrangeres.
for (( i=${#CIBLES[@]}-1 ; i>=0 ; i-- )); do
  cible=${CIBLES[$i]}
  table=${cible%%|*}; cond=${cible#*|}
  printf "  %-28s " "$table"
  sq "DELETE FROM [$table] WHERE $cond" >/dev/null 2>&1 && echo "ok" || echo "ignore (dependances)"
done
echo "Nettoyage termine."

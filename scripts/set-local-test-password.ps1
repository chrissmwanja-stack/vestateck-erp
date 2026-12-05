# Set a throwaway login password on every seeded @test.local account of the
# LOCAL Supabase stack (supabase start). supabase/seed.sql seeds random,
# unusable passwords on purpose, so nothing usable is ever committed.
#
# Usage (PowerShell, Docker Desktop running, local stack started):
#   .\scripts\set-local-test-password.ps1            # prompts for the password
#   $env:E2E_DEFAULT_PASSWORD = '<same value>'       # then export it for Playwright
#
# Talks only to the local DB container (docker exec), never to a remote project.
param(
  [string]$ContainerName
)

$ErrorActionPreference = 'Stop'

if (-not $ContainerName) {
  $cfg = Get-Content (Join-Path $PSScriptRoot '..\supabase\config.toml') -Raw
  if ($cfg -notmatch 'project_id\s*=\s*"([^"]+)"') { throw 'project_id not found in supabase/config.toml' }
  $ContainerName = "supabase_db_$($Matches[1])"
}

$secure = Read-Host -AsSecureString 'Throwaway password for all @test.local accounts'
$pw = [System.Net.NetworkCredential]::new('', $secure).Password
if ([string]::IsNullOrWhiteSpace($pw)) { throw 'Password must not be empty.' }
if ($pw.Contains("'")) { throw "Password must not contain a single quote." }

$sql = @"
update auth.users
   set encrypted_password = extensions.crypt('$pw', extensions.gen_salt('bf')),
       updated_at = now()
 where email like '%@test.local';
select count(*) as accounts_updated from auth.users where email like '%@test.local';
"@

$sql | docker exec -i $ContainerName psql -U postgres -d postgres -v ON_ERROR_STOP=1
if ($LASTEXITCODE -ne 0) { throw "psql failed (container '$ContainerName'). Is the local stack running?" }
Write-Host 'Done. Export the same value as E2E_DEFAULT_PASSWORD before running Playwright.'

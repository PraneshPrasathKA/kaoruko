"use client";

import React from "react";
import CredentialsVault from "../vault/CredentialsVault";
import { VaultSecret } from "../types";

interface VaultPageProps {
  vaultSecrets: VaultSecret[];
  secretSearch: string;
  setSecretSearch: (value: string) => void;
  revealedSecrets: Record<string, boolean>;
  copiedSecretId: string | null;
  showNewSecretForm: boolean;
  newSecret: { name: string; type: string; value: string; username: string; url: string };
  setNewSecret: (value: any) => void;
  setShowNewSecretForm: (value: boolean) => void;
  onToggleReveal: (id: string) => void;
  onCopySecret: (id: string, value: string) => void;
  onDeleteSecret: (id: string) => void;
  onCreateSecret: (e: React.FormEvent) => void;
}

export default function VaultPage(props: VaultPageProps) {
  return <CredentialsVault {...props} />;
}

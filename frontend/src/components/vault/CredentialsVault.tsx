"use client";

import React from "react";
import { Key, Search, Eye, EyeOff, Copy, Check, Trash } from "lucide-react";
import { VaultSecret } from "../types";

interface CredentialsVaultProps {
  vaultSecrets: VaultSecret[];
  secretSearch: string;
  setSecretSearch: (v: string) => void;
  revealedSecrets: Record<string, boolean>;
  copiedSecretId: string | null;
  showNewSecretForm: boolean;
  newSecret: { name: string; type: string; value: string; username: string; url: string };
  setNewSecret: (v: any) => void;
  setShowNewSecretForm: (v: boolean) => void;
  onToggleReveal: (id: string) => void;
  onCopySecret: (id: string, value: string) => void;
  onDeleteSecret: (id: string) => void;
  onCreateSecret: (e: React.FormEvent) => void;
}

export default function CredentialsVault({
  vaultSecrets,
  secretSearch,
  setSecretSearch,
  revealedSecrets,
  copiedSecretId,
  showNewSecretForm,
  newSecret,
  setNewSecret,
  setShowNewSecretForm,
  onToggleReveal,
  onCopySecret,
  onDeleteSecret,
  onCreateSecret,
}: CredentialsVaultProps) {
  return (
    <div className="obsidian-card p-6">
      <div className="obsidian-card-accent" />
      <div className="flex items-center justify-between border-b border-[#1f1f23] pb-4 mb-4">
        <div className="flex items-center gap-2">
          <Key className="h-5 w-5 text-violet-400 animate-pulse" />
          <h3 className="font-title text-base font-bold text-white uppercase tracking-wider">Secure Vault Secrets</h3>
        </div>
        <button
          onClick={() => setShowNewSecretForm(!showNewSecretForm)}
          className="px-3 py-1.5 text-xs font-semibold btn-modern cursor-pointer"
        >
          + New Secret
        </button>
      </div>

      {/* Add form */}
      {showNewSecretForm && (
        <form
          onSubmit={onCreateSecret}
          className="bg-[#08080a] p-4 rounded-lg border border-[#1f1f23] mb-4 flex flex-col gap-3 animate-slide-down"
        >
          <h4 className="text-xs font-semibold uppercase text-neutral-300">Add Vault Secret</h4>
          <div className="flex flex-col gap-1">
            <label className="text-[9px] text-neutral-400 uppercase font-mono">Label Name</label>
            <input
              type="text"
              required
              value={newSecret.name}
              onChange={(e) => setNewSecret((prev: any) => ({ ...prev, name: e.target.value }))}
              placeholder="GitHub Personal token"
              className="bg-[#0c0c0e] border border-[#1f1f23] rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#2e2e35]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[9px] text-neutral-400 uppercase font-mono">Value (AES Encrypted)</label>
            <input
              type="password"
              required
              value={newSecret.value}
              onChange={(e) => setNewSecret((prev: any) => ({ ...prev, value: e.target.value }))}
              placeholder="••••••••••••••••"
              className="bg-[#0c0c0e] border border-[#1f1f23] rounded px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#2e2e35]"
            />
          </div>
          <div className="flex items-center gap-2 justify-end mt-2">
            <button
              type="button"
              onClick={() => setShowNewSecretForm(false)}
              className="px-3 py-1.5 rounded text-xs btn-modern cursor-pointer"
            >
              Cancel
            </button>
            <button type="submit" className="px-3 py-1.5 rounded text-xs btn-modern-active cursor-pointer">
              Encrypt &amp; Save
            </button>
          </div>
        </form>
      )}

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-neutral-600" />
        <input
          type="text"
          value={secretSearch}
          onChange={(e) => setSecretSearch(e.target.value)}
          placeholder="Search secure credentials..."
          className="w-full bg-[#08080a] border border-[#1f1f23] rounded-lg pl-9 pr-4 py-2 text-xs text-white focus:outline-none focus:border-[#2e2e35]"
        />
      </div>

      {/* Secrets list */}
      <div className="flex flex-col gap-2 max-h-[220px] overflow-y-auto pr-1">
        {vaultSecrets
          .filter((s) => s.name.toLowerCase().includes(secretSearch.toLowerCase()))
          .map((secret) => (
            <div
              key={secret.id}
              className="p-3 bg-[#08080a] border border-[#1f1f23] rounded-lg flex items-center justify-between gap-3 group transition-all"
            >
              <div className="flex items-start gap-3 min-w-0">
                <div className="h-8 w-8 rounded bg-neutral-900 border border-neutral-800 flex items-center justify-center flex-shrink-0 text-[#c0bcf0]">
                  <Key className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <span className="font-semibold text-xs text-white truncate block">{secret.name}</span>
                  <span className="font-mono text-[10px] text-mute select-all bg-black/40 px-2 py-0.5 rounded border border-[#1f1f23] mt-1 block truncate">
                    {revealedSecrets[secret.id] ? secret.encrypted_value : "••••••••••••••••••••"}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-1 flex-shrink-0">
                <button onClick={() => onToggleReveal(secret.id)} className="p-2 btn-modern text-xs hover:text-white">
                  {revealedSecrets[secret.id] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
                <button onClick={() => onCopySecret(secret.id, secret.encrypted_value)} className="p-2 btn-modern text-xs hover:text-white relative">
                  {copiedSecretId === secret.id ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
                <button onClick={() => onDeleteSecret(secret.id)} className="p-2 btn-modern text-xs hover:text-rose-400">
                  <Trash className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

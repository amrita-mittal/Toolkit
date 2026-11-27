import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileCode2,
  History,
  KeyRound,
  Lock,
  Plus,
  Search,
  Shield,
  ShieldAlert,
  Sliders,
  Unlock,
  UserPlus,
} from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';

type ToolkitTab = 'password' | 'vault' | 'builder' | 'activity';

interface VaultAccount {
  id: string;
  label: string;
  username: string;
  saltHex: string;
  scrambledHex: string;
  rounds: number;
  failedAttempts: number;
  lockedUntil: number | null;
  createdAt: string;
  lastVerifiedAt: string | null;
}

interface ActivityEntry {
  id: string;
  timestamp: string;
  action: string;
  target: string;
  outcome: 'success' | 'blocked' | 'info';
  detail: string;
}

const VAULT_STORAGE_KEY = 'secureauth_daily_vault_v1';
const LOG_STORAGE_KEY = 'secureauth_daily_logs_v1';

function toHex(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function makeRandomSalt(): string {
  const salt = new Uint8Array(16);
  crypto.getRandomValues(salt);
  return toHex(salt);
}

async function scramblePassword(
  password: string,
  saltHex: string,
  rounds: number
): Promise<string> {
  const encoder = new TextEncoder();
  const saltBytes = new Uint8Array(
    saltHex.match(/.{1,2}/g)?.map((byte) => parseInt(byte, 16)) ?? []
  );

  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits']
  );

  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: saltBytes,
      iterations: rounds,
      hash: 'SHA-256',
    },
    keyMaterial,
    256
  );

  return toHex(derivedBits);
}

function safeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function downloadTextFile(filename: string, content: string, mime = 'text/plain') {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function DailyToolkit() {
  const [activeTab, setActiveTab] = useState<ToolkitTab>('password');

  // User Login State
  const [loginUsername, setLoginUsername] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);
  const [loginResult, setLoginResult] = useState<{
    status: 'authenticated' | 'error';
    title: string;
    detail: string;
  } | null>(null);

  // Vault State (persisted in localStorage)
  const [accounts, setAccounts] = useState<VaultAccount[]>(() => {
    try {
      const saved = localStorage.getItem(VAULT_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as VaultAccount[]) : [];
    } catch {
      return [];
    }
  });

  const [logs, setLogs] = useState<ActivityEntry[]>(() => {
    try {
      const saved = localStorage.getItem(LOG_STORAGE_KEY);
      return saved ? (JSON.parse(saved) as ActivityEntry[]) : [];
    } catch {
      return [];
    }
  });

  const [vaultUser, setVaultUser] = useState('');
  const [vaultPass, setVaultPass] = useState('');
  const [showRegisterPw, setShowRegisterPw] = useState(false);
  const [registerFeedback, setRegisterFeedback] = useState<{
    kind: 'error' | 'success';
    title: string;
    detail: string;
    failedRules?: string[];
  } | null>(null);
  const [selectedAccountId, setSelectedAccountId] = useState<string>('');
  const [verifyPass, setVerifyPass] = useState('');
  const [vaultStatus, setVaultStatus] = useState<{
    kind: 'info' | 'success' | 'error' | 'locked';
    title: string;
    detail: string;
  } | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());

  // C++ Builder State
  const [cppMaxTries, setCppMaxTries] = useState(3);
  const [cppLockSeconds, setCppLockSeconds] = useState(30);
  const [cppMinLength, setCppMinLength] = useState(10);
  const [cppRounds, setCppRounds] = useState(100000);
  const [copiedCpp, setCopiedCpp] = useState(false);

  // Activity Log Filter
  const [logSearch, setLogSearch] = useState('');
  const [logFilter, setLogFilter] = useState<'all' | 'success' | 'blocked'>('all');

  // Seed one helpful starter account on very first visit if vault is completely empty
  useEffect(() => {
    if (accounts.length > 0) return;
    let cancelled = false;
    async function seedStarter() {
      const saltHex = makeRandomSalt();
      const scrambledHex = await scramblePassword('BlueSky#2026', saltHex, 100000);
      if (cancelled) return;
      const starter: VaultAccount = {
        id: crypto.randomUUID(),
        label: 'Personal Workstation',
        username: 'alex',
        saltHex,
        scrambledHex,
        rounds: 100000,
        failedAttempts: 0,
        lockedUntil: null,
        createdAt: new Date().toISOString(),
        lastVerifiedAt: null,
      };
      setAccounts([starter]);
      setSelectedAccountId(starter.id);
      setLogs([
        {
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
          action: 'Vault Ready',
          target: 'alex (Personal Workstation)',
          outcome: 'info',
          detail: 'Starter account created locally in your browser storage.',
        },
      ]);
    }
    seedStarter();
    return () => {
      cancelled = true;
    };
  }, [accounts.length]);

  useEffect(() => {
    try {
      localStorage.setItem(VAULT_STORAGE_KEY, JSON.stringify(accounts));
    } catch {
      // Ignore storage quota errors
    }
  }, [accounts]);

  useEffect(() => {
    try {
      localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(logs));
    } catch {
      // Ignore storage quota errors
    }
  }, [logs]);

  useEffect(() => {
    if (!selectedAccountId && accounts.length > 0) {
      setSelectedAccountId(accounts[0].id);
    }
  }, [accounts, selectedAccountId]);

  useEffect(() => {
    const timer = setInterval(() => setNowMs(Date.now()), 500);
    return () => clearInterval(timer);
  }, []);

  const addLog = (
    action: string,
    target: string,
    outcome: ActivityEntry['outcome'],
    detail: string
  ) => {
    setLogs((prev) => [
      {
        id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        action,
        target,
        outcome,
        detail,
      },
      ...prev.slice(0, 99),
    ]);
  };

  const handleUserLogin = async (e: FormEvent) => {
    e.preventDefault();
    const userInput = loginUsername.trim().toLowerCase();
    if (!userInput || !loginPassword) {
      setLoginResult({
        status: 'error',
        title: 'Wrong Username or Password',
        detail: 'Please enter both your username and password to authenticate.',
      });
      return;
    }

    setIsBusy(true);
    try {
      const target = accounts.find((a) => a.username.trim().toLowerCase() === userInput);
      if (!target) {
        addLog(
          'Authentication Failed',
          userInput,
          'blocked',
          'Wrong username or password.'
        );
        setLoginResult({
          status: 'error',
          title: 'Wrong Username or Password',
          detail: 'No matching account found or password is incorrect.',
        });
        return;
      }

      const now = Date.now();
      if (target.lockedUntil && target.lockedUntil > now) {
        const secs = Math.ceil((target.lockedUntil - now) / 1000);
        setLoginResult({
          status: 'error',
          title: 'Account Locked — Wrong Attempts Exceeded',
          detail: `Too many wrong tries. Wait ${secs}s before trying again.`,
        });
        return;
      }

      const candidateHex = await scramblePassword(loginPassword, target.saltHex, target.rounds);
      const ok = safeCompare(candidateHex, target.scrambledHex);

      if (ok) {
        const verifiedTime = new Date().toISOString();
        setAccounts((prev) =>
          prev.map((a) =>
            a.id === target.id
              ? { ...a, failedAttempts: 0, lockedUntil: null, lastVerifiedAt: verifiedTime }
              : a
          )
        );
        setSelectedAccountId(target.id);
        addLog(
          'Authenticated',
          target.username,
          'success',
          'User login authenticated cleanly.'
        );
        setLoginResult({
          status: 'authenticated',
          title: 'Authenticated',
          detail: `Welcome back, ${target.username}. Credentials verified safely.`,
        });
      } else {
        const nextAttempts =
          target.lockedUntil && target.lockedUntil <= now ? 1 : target.failedAttempts + 1;
        const lockedNow = nextAttempts >= cppMaxTries;
        setAccounts((prev) =>
          prev.map((a) =>
            a.id === target.id
              ? {
                  ...a,
                  failedAttempts: nextAttempts,
                  lockedUntil: lockedNow ? now + cppLockSeconds * 1000 : null,
                }
              : a
          )
        );
        addLog(
          lockedNow ? 'Account Locked' : 'Authentication Failed',
          target.username,
          'blocked',
          lockedNow
            ? `Locked for ${cppLockSeconds}s after ${cppMaxTries} wrong tries.`
            : `Wrong password (${nextAttempts}/${cppMaxTries} attempts).`
        );
        setLoginResult({
          status: 'error',
          title: 'Wrong Username or Password',
          detail: lockedNow
            ? `Too many wrong attempts. Account locked for ${cppLockSeconds} seconds.`
            : `Invalid password (${nextAttempts} of ${cppMaxTries} attempts used).`,
        });
      }
    } finally {
      setIsBusy(false);
    }
  };

  const registerPasswordChecks = useMemo(
    () => [
      {
        id: 'length',
        label: `At least ${cppMinLength} characters (from C++ Config)`,
        passed: vaultPass.length >= cppMinLength,
      },
      {
        id: 'uppercase',
        label: 'At least 1 uppercase letter (A–Z)',
        passed: /[A-Z]/.test(vaultPass),
      },
      {
        id: 'lowercase',
        label: 'At least 1 lowercase letter (a–z)',
        passed: /[a-z]/.test(vaultPass),
      },
      {
        id: 'number',
        label: 'At least 1 number (0–9)',
        passed: /[0-9]/.test(vaultPass),
      },
      {
        id: 'special',
        label: 'At least 1 special character (!@#$%^&*...)',
        passed: /[^A-Za-z0-9]/.test(vaultPass),
      },
    ],
    [vaultPass, cppMinLength]
  );

  const handleAddAccount = async (e: FormEvent) => {
    e.preventDefault();
    const user = vaultUser.trim();
    const failedRules = registerPasswordChecks
      .filter((rule) => !rule.passed)
      .map((rule) => rule.label);

    if (!user || failedRules.length > 0) {
      const missingUser = !user;
      const errorTitle = missingUser && failedRules.length === 0
        ? 'Username Required'
        : 'Password Does Not Meet Security Requirements';
      const errorDetail = missingUser
        ? 'Please enter a username and satisfy all required password rules below.'
        : `Account creation blocked. Fix ${failedRules.length} rule${failedRules.length === 1 ? '' : 's'} below before saving.`;

      addLog(
        'Registration Blocked',
        user || '(empty username)',
        'blocked',
        missingUser
          ? 'Missing username or password failed policy check.'
          : `Password rejected (${failedRules.length} rule${failedRules.length === 1 ? '' : 's'} unmet).`
      );
      setRegisterFeedback({
        kind: 'error',
        title: errorTitle,
        detail: errorDetail,
        failedRules: missingUser ? ['Enter a non-empty username', ...failedRules] : failedRules,
      });
      return;
    }

    setIsBusy(true);
    try {
      const saltHex = makeRandomSalt();
      const scrambledHex = await scramblePassword(vaultPass, saltHex, cppRounds);
      const created: VaultAccount = {
        id: crypto.randomUUID(),
        label: user,
        username: user,
        saltHex,
        scrambledHex,
        rounds: cppRounds,
        failedAttempts: 0,
        lockedUntil: null,
        createdAt: new Date().toISOString(),
        lastVerifiedAt: null,
      };
      setAccounts((prev) => [created, ...prev]);
      setSelectedAccountId(created.id);
      setVaultUser('');
      setVaultPass('');
      addLog(
        'User Registered',
        user,
        'success',
        `Saved with 16-byte random salt and ${cppRounds.toLocaleString()} PBKDF2 rounds.`
      );
      setRegisterFeedback({
        kind: 'success',
        title: 'User Registered & Saved',
        detail: `"${user}" passed all security checks and is saved locally with a unique salt.`,
      });
      setVaultStatus({
        kind: 'success',
        title: 'User Registered & Saved',
        detail: `"${user}" is now saved locally with a unique salt and scrambled password.`,
      });
    } finally {
      setIsBusy(false);
    }
  };

  const handleVerifyAccount = async (e: FormEvent) => {
    e.preventDefault();
    const target = accounts.find((a) => a.id === selectedAccountId);
    if (!target) return;

    const now = Date.now();
    if (target.lockedUntil && target.lockedUntil > now) {
      const secs = Math.ceil((target.lockedUntil - now) / 1000);
      setVaultStatus({
        kind: 'locked',
        title: 'Account Temporarily Locked',
        detail: `Wait ${secs}s or click Unlock Account below before trying again.`,
      });
      return;
    }

    setIsBusy(true);
    try {
      const candidateHex = await scramblePassword(verifyPass, target.saltHex, target.rounds);
      const ok = safeCompare(candidateHex, target.scrambledHex);

      if (ok) {
        const verifiedTime = new Date().toISOString();
        setAccounts((prev) =>
          prev.map((a) =>
            a.id === target.id
              ? { ...a, failedAttempts: 0, lockedUntil: null, lastVerifiedAt: verifiedTime }
              : a
          )
        );
        setVerifyPass('');
        addLog(
          'Password Verified',
          `${target.username} (${target.label})`,
          'success',
          'Password matched in fixed time; failure count reset to 0.'
        );
        setVaultStatus({
          kind: 'success',
          title: 'Password Confirmed',
          detail: `Verified "${target.label}" (${target.username}) cleanly. No plain password was kept in memory.`,
        });
      } else {
        const nextAttempts =
          target.lockedUntil && target.lockedUntil <= now ? 1 : target.failedAttempts + 1;
        const lockedNow = nextAttempts >= cppMaxTries;
        setAccounts((prev) =>
          prev.map((a) =>
            a.id === target.id
              ? {
                  ...a,
                  failedAttempts: nextAttempts,
                  lockedUntil: lockedNow ? now + cppLockSeconds * 1000 : null,
                }
              : a
          )
        );
        addLog(
          lockedNow ? 'Account Locked' : 'Wrong Password',
          `${target.username} (${target.label})`,
          'blocked',
          lockedNow
            ? `Locked for ${cppLockSeconds}s after ${cppMaxTries} failed tries.`
            : `Failed attempt ${nextAttempts} of ${cppMaxTries}.`
        );
        setVaultStatus({
          kind: lockedNow ? 'locked' : 'error',
          title: lockedNow ? 'Lockout Shield Triggered' : 'Password Did Not Match',
          detail: lockedNow
            ? `${cppMaxTries} wrong tries detected. Locked for ${cppLockSeconds} seconds.`
            : `Strike ${nextAttempts} of ${cppMaxTries}. ${cppMaxTries - nextAttempts} tries left before lockout.`,
        });
      }
    } finally {
      setIsBusy(false);
    }
  };

  const handleUnlockAccount = (id: string) => {
    const target = accounts.find((a) => a.id === id);
    if (!target) return;
    setAccounts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, failedAttempts: 0, lockedUntil: null } : a))
    );
    addLog(
      'Manual Unlock',
      `${target.username} (${target.label})`,
      'info',
      'Lockout cleared and failed attempts reset.'
    );
    setVaultStatus({
      kind: 'info',
      title: 'Account Unlocked',
      detail: `Cleared failed-attempt counter for "${target.label}".`,
    });
  };

  const selectedAccount = accounts.find((a) => a.id === selectedAccountId) ?? accounts[0] ?? null;
  const selectedLockLeft =
    selectedAccount?.lockedUntil && selectedAccount.lockedUntil > nowMs
      ? Math.ceil((selectedAccount.lockedUntil - nowMs) / 1000)
      : 0;

  const generatedCppHeader = useMemo(() => {
    return `#pragma once
#include <chrono>
#include <cstdint>

// Generated by SecureAuth++ Daily Toolkit
namespace secauth::config {

inline constexpr uint32_t kMaxFailedAttempts   = ${cppMaxTries};
inline constexpr auto     kLockoutDuration     = std::chrono::seconds(${cppLockSeconds});
inline constexpr std::size_t kMinPasswordLength = ${cppMinLength};
inline constexpr uint32_t kPbkdf2Iterations    = ${cppRounds};
inline constexpr std::size_t kSaltBytes        = 16; // 128-bit random salt

} // namespace secauth::config
`;
  }, [cppMaxTries, cppLockSeconds, cppMinLength, cppRounds]);

  const handleCopyCpp = async () => {
    try {
      await navigator.clipboard.writeText(generatedCppHeader);
      setCopiedCpp(true);
      setTimeout(() => setCopiedCpp(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleExportLogsCsv = () => {
    const header = 'Timestamp,Action,Account,Outcome,Detail\n';
    const rows = logs
      .map(
        (l) =>
          `"${l.timestamp}","${l.action}","${l.target.replace(/"/g, '""')}","${l.outcome}","${l.detail.replace(/"/g, '""')}"`
      )
      .join('\n');
    downloadTextFile(
      `secureauth-activity-${new Date().toISOString().slice(0, 10)}.csv`,
      header + rows,
      'text/csv'
    );
  };

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return logs.filter((entry) => {
      if (logFilter !== 'all' && entry.outcome !== logFilter) return false;
      if (!q) return true;
      return (
        entry.action.toLowerCase().includes(q) ||
        entry.target.toLowerCase().includes(q) ||
        entry.detail.toLowerCase().includes(q)
      );
    });
  }, [logs, logSearch, logFilter]);

  return (
    <section id="toolkit" className="border-t border-white/[0.08] py-20 lg:py-24">
      <div className="mx-auto max-w-[1200px] px-6">
        <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-amber-400">
              01. Everyday Security Workspace
            </p>
            <h2 className="mt-2 font-display text-3xl font-semibold tracking-tight text-[#F4F5F7] sm:text-4xl [text-wrap:balance]">
              Practical Tools You Can Use Every Day
            </h2>
            <p className="mt-3 text-base leading-relaxed text-neutral-400">
              Create uncrackable passwords, store and verify logins locally in your browser, export
              custom C++ config headers, and track every login event.
            </p>
          </div>
          <div className="text-xs text-neutral-400 tabular-nums">
            {accounts.length} saved account{accounts.length === 1 ? '' : 's'} · {logs.length} log
            entr{logs.length === 1 ? 'y' : 'ies'}
          </div>
        </div>

        {/* Interactive Toolkit Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Daily security tools"
          className="mb-8 flex flex-wrap gap-2 border-b border-white/[0.08] pb-4"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'password'}
            onClick={() => setActiveTab('password')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'password'
                ? 'bg-amber-500 text-neutral-950'
                : 'border border-white/10 bg-[#0B0D12] text-neutral-300 hover:border-white/25 hover:text-white'
            }`}
          >
            <KeyRound className="h-4 w-4" />
            User Login
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'vault'}
            onClick={() => setActiveTab('vault')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'vault'
                ? 'bg-amber-500 text-neutral-950'
                : 'border border-white/10 bg-[#0B0D12] text-neutral-300 hover:border-white/25 hover:text-white'
            }`}
          >
            <UserPlus className="h-4 w-4" />
            Register
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'builder'}
            onClick={() => setActiveTab('builder')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'builder'
                ? 'bg-amber-500 text-neutral-950'
                : 'border border-white/10 bg-[#0B0D12] text-neutral-300 hover:border-white/25 hover:text-white'
            }`}
          >
            <Sliders className="h-4 w-4" />
            C++ Config Builder
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'activity'}
            onClick={() => setActiveTab('activity')}
            className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'activity'
                ? 'bg-amber-500 text-neutral-950'
                : 'border border-white/10 bg-[#0B0D12] text-neutral-300 hover:border-white/25 hover:text-white'
            }`}
          >
            <History className="h-4 w-4" />
            Activity Log
          </button>
        </div>

        {/* TAB 1: User Login */}
        {activeTab === 'password' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B0D12] p-6 sm:p-8 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="font-display text-xl font-semibold text-[#F4F5F7]">
                    User Login
                  </h3>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginUsername('alex');
                      setLoginPassword('BlueSky#2026');
                      setLoginResult(null);
                    }}
                    className="text-xs font-medium text-amber-400 hover:text-amber-300"
                  >
                    Fill demo account
                  </button>
                </div>

                <form onSubmit={handleUserLogin} className="mt-6 space-y-4">
                  <div>
                    <label
                      htmlFor="user-login-username"
                      className="mb-1.5 block text-xs font-medium text-neutral-300"
                    >
                      Username
                    </label>
                    <input
                      id="user-login-username"
                      type="text"
                      value={loginUsername}
                      onChange={(e) => setLoginUsername(e.target.value)}
                      placeholder="Enter username"
                      className="w-full rounded-xl border border-white/15 bg-[#060709] px-4 py-3 text-sm text-white placeholder:text-neutral-600 focus:border-amber-500 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="user-login-password"
                      className="mb-1.5 block text-xs font-medium text-neutral-300"
                    >
                      Password
                    </label>
                    <div className="relative">
                      <input
                        id="user-login-password"
                        type={showLoginPw ? 'text' : 'password'}
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        placeholder="Enter password"
                        className="w-full rounded-xl border border-white/15 bg-[#060709] px-4 py-3 pr-11 text-sm text-white placeholder:text-neutral-600 focus:border-amber-500 focus:outline-none"
                      />
                      <button
                        type="button"
                        aria-label={showLoginPw ? 'Hide password' : 'Show password'}
                        onClick={() => setShowLoginPw((p) => !p)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-white/5 hover:text-white"
                      >
                        {showLoginPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isBusy}
                    className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-5 py-3 text-sm font-semibold text-neutral-950 transition-colors hover:bg-amber-400 disabled:opacity-60"
                  >
                    <KeyRound className="h-4 w-4" />
                    {isBusy ? 'Authenticating...' : 'Authenticate'}
                  </button>
                </form>

                {loginResult && (
                  <div
                    role="status"
                    className={`mt-6 rounded-xl border p-4 ${
                      loginResult.status === 'authenticated'
                        ? 'border-emerald-500/50 bg-emerald-500/15'
                        : 'border-rose-500/50 bg-rose-500/15'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {loginResult.status === 'authenticated' ? (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                      ) : (
                        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                      )}
                      <div>
                        <p
                          className={`text-sm font-semibold ${
                            loginResult.status === 'authenticated'
                              ? 'text-emerald-300'
                              : 'text-rose-300'
                          }`}
                        >
                          {loginResult.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-neutral-200">
                          {loginResult.detail}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <p className="mt-6 border-t border-white/[0.08] pt-4 text-xs text-neutral-500">
                Sample login: <code className="text-neutral-300">alex</code> /{' '}
                <code className="text-neutral-300">BlueSky#2026</code> — or register a new user in
                the Register tab.
              </p>
            </div>

            {/* Right: Live Authentication Status Panel */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B0D12] p-6 sm:p-8 lg:col-span-5">
              <div>
                <p className="text-xs font-medium text-amber-400">Authentication Status</p>
                <div
                  className={`mt-4 rounded-xl border p-5 ${
                    loginResult?.status === 'authenticated'
                      ? 'border-emerald-500/50 bg-emerald-500/15'
                      : loginResult?.status === 'error'
                        ? 'border-rose-500/50 bg-rose-500/15'
                        : 'border-white/[0.08] bg-[#060709]'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    {loginResult?.status === 'authenticated' ? (
                      <CheckCircle2 className="h-6 w-6 text-emerald-400" />
                    ) : loginResult?.status === 'error' ? (
                      <ShieldAlert className="h-6 w-6 text-rose-400" />
                    ) : (
                      <Lock className="h-6 w-6 text-neutral-400" />
                    )}
                    <span
                      className={`font-display text-xl font-semibold ${
                        loginResult?.status === 'authenticated'
                          ? 'text-emerald-300'
                          : loginResult?.status === 'error'
                            ? 'text-rose-300'
                            : 'text-neutral-300'
                      }`}
                    >
                      {loginResult?.status === 'authenticated'
                        ? 'Authenticated'
                        : loginResult?.status === 'error'
                          ? 'Wrong Username or Password'
                          : 'Waiting for Login'}
                    </span>
                  </div>
                </div>

                <div className="mt-6 space-y-3 text-sm text-neutral-300">
                  <p className="text-xs font-medium text-neutral-400">Registered Usernames</p>
                  <div className="flex flex-wrap gap-2">
                    {accounts.map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => {
                          setLoginUsername(acc.username);
                          setLoginResult(null);
                        }}
                        className="rounded-lg border border-white/10 bg-[#060709] px-3 py-1.5 font-mono text-xs text-neutral-200 transition-colors hover:border-amber-500/40 hover:text-white"
                      >
                        {acc.username}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <p className="mt-6 border-t border-white/[0.08] pt-4 text-xs text-neutral-500">
                Every login checks the salted hash at fixed speed and blocks repeated wrong guesses
                automatically.
              </p>
            </div>
          </div>
        )}

        {/* TAB 2: Persistent Local Account Vault & Login Tester */}
        {activeTab === 'vault' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            {/* Left: Register New User Form */}
            <div className="space-y-6 lg:col-span-6">
              {/* Register New User Form */}
              <form
                onSubmit={handleAddAccount}
                className="rounded-2xl border border-white/[0.08] bg-[#0B0D12] p-6 space-y-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <UserPlus className="h-5 w-5 text-amber-400" />
                    <h3 className="font-display text-lg font-semibold text-[#F4F5F7]">
                      Register
                    </h3>
                  </div>
                  <span className="font-mono text-xs text-neutral-400 tabular-nums">
                    Min {cppMinLength} chars
                  </span>
                </div>
                <div>
                  <label htmlFor="add-user" className="mb-1.5 block text-xs font-medium text-neutral-300">
                    New Username
                  </label>
                  <input
                    id="add-user"
                    type="text"
                    value={vaultUser}
                    onChange={(e) => {
                      setVaultUser(e.target.value);
                      if (registerFeedback) setRegisterFeedback(null);
                    }}
                    placeholder="Enter new username"
                    className="w-full rounded-lg border border-white/10 bg-[#060709] px-3.5 py-2.5 text-sm text-white placeholder:text-neutral-600 focus:border-amber-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="add-pass" className="mb-1.5 block text-xs font-medium text-neutral-300">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      id="add-pass"
                      type={showRegisterPw ? 'text' : 'password'}
                      value={vaultPass}
                      onChange={(e) => {
                        setVaultPass(e.target.value);
                        if (registerFeedback) setRegisterFeedback(null);
                      }}
                      placeholder={`Min ${cppMinLength} chars, A-Z, a-z, 0-9, symbol`}
                      className="w-full rounded-lg border border-white/10 bg-[#060709] px-3.5 py-2.5 pr-11 text-sm text-white placeholder:text-neutral-600 focus:border-amber-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      aria-label={showRegisterPw ? 'Hide password' : 'Show password'}
                      onClick={() => setShowRegisterPw((p) => !p)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-neutral-400 transition-colors hover:bg-white/5 hover:text-white"
                    >
                      {showRegisterPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>

                  {/* Live Password Policy Requirements */}
                  <ul className="mt-3 space-y-1.5 text-xs">
                    {registerPasswordChecks.map((rule) => {
                      const showErrorTint =
                        !rule.passed && registerFeedback?.kind === 'error';
                      return (
                        <li
                          key={rule.id}
                          className={`flex items-center gap-2 ${
                            rule.passed
                              ? 'text-emerald-400'
                              : showErrorTint
                                ? 'text-rose-400'
                                : 'text-neutral-400'
                          }`}
                        >
                          {rule.passed ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          ) : (
                            <ShieldAlert
                              className={`h-3.5 w-3.5 shrink-0 ${
                                showErrorTint ? 'text-rose-400' : 'text-neutral-500'
                              }`}
                            />
                          )}
                          <span>{rule.label}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {registerFeedback && (
                  <div
                    role="alert"
                    className={`rounded-xl border p-4 ${
                      registerFeedback.kind === 'error'
                        ? 'border-rose-500/60 bg-rose-500/15'
                        : 'border-emerald-500/50 bg-emerald-500/15'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {registerFeedback.kind === 'error' ? (
                        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                      ) : (
                        <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                      )}
                      <div>
                        <p
                          className={`text-sm font-semibold ${
                            registerFeedback.kind === 'error'
                              ? 'text-rose-300'
                              : 'text-emerald-300'
                          }`}
                        >
                          {registerFeedback.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-neutral-200">
                          {registerFeedback.detail}
                        </p>
                        {registerFeedback.failedRules && registerFeedback.failedRules.length > 0 && (
                          <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-rose-200">
                            {registerFeedback.failedRules.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isBusy}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-amber-400 disabled:opacity-60"
                >
                  <Plus className="h-4 w-4" />
                  {isBusy ? 'Saving...' : 'Save'}
                </button>
              </form>
            </div>

            {/* Right: Verify Selected Account & Lockout Shield */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D12] p-6 sm:p-8 lg:col-span-6">
              {selectedAccount ? (
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
                    <div>
                      <p className="text-xs font-medium text-amber-400">Selected Vault Entry</p>
                      <h3 className="mt-1 font-display text-2xl font-semibold text-white">
                        {selectedAccount.label}
                      </h3>
                      <p className="mt-0.5 font-mono text-xs text-neutral-400">
                        Username: {selectedAccount.username}
                      </p>
                    </div>

                    {selectedLockLeft > 0 && (
                      <button
                        type="button"
                        onClick={() => handleUnlockAccount(selectedAccount.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-1.5 text-xs font-medium text-amber-300 hover:bg-amber-500/20"
                      >
                        <Unlock className="h-3.5 w-3.5" />
                        Unlock Now ({selectedLockLeft}s)
                      </button>
                    )}
                  </div>

                  {/* Attempt Shield */}
                  <div className="mt-5 rounded-xl border border-white/[0.08] bg-[#060709] p-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-neutral-300">Brute-Force Attempt Shield</span>
                      <span className="font-mono tabular-nums text-amber-400">
                        {selectedLockLeft > 0
                          ? `Locked (${selectedLockLeft}s)`
                          : `${selectedAccount.failedAttempts} / ${cppMaxTries} strikes`}
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-2">
                      {[1, 2, 3].map((slot) => {
                        const hit = selectedAccount.failedAttempts >= slot;
                        return (
                          <div
                            key={slot}
                            className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-medium ${
                              hit
                                ? 'border-rose-500/40 bg-rose-500/10 text-rose-300'
                                : 'border-white/[0.06] bg-[#11141C] text-neutral-500'
                            }`}
                          >
                            <Shield className="h-3.5 w-3.5" />
                            Try #{slot}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Verify Password Form */}
                  <form onSubmit={handleVerifyAccount} className="mt-5 space-y-4">
                    <div>
                      <label
                        htmlFor="verify-pass-input"
                        className="mb-1.5 block text-sm font-medium text-neutral-300"
                      >
                        Test or Verify Password
                      </label>
                      <input
                        id="verify-pass-input"
                        type="password"
                        value={verifyPass}
                        onChange={(e) => setVerifyPass(e.target.value)}
                        placeholder="Type password to verify against saved hash"
                        className="w-full rounded-lg border border-white/12 bg-[#060709] px-4 py-2.5 text-sm text-white placeholder:text-neutral-600 focus:border-amber-500 focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isBusy}
                      className="inline-flex w-full items-center justify-center rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-amber-400 disabled:opacity-60"
                    >
                      {isBusy ? 'Checking...' : 'Verify Login Password'}
                    </button>
                  </form>

                  {vaultStatus && (
                    <div
                      className={`mt-5 rounded-xl border p-4 ${
                        vaultStatus.kind === 'success'
                          ? 'border-emerald-500/30 bg-emerald-500/[0.08]'
                          : vaultStatus.kind === 'locked'
                            ? 'border-amber-500/40 bg-amber-500/[0.08]'
                            : vaultStatus.kind === 'error'
                              ? 'border-rose-500/35 bg-rose-500/[0.08]'
                              : 'border-white/[0.08] bg-[#11141C]'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        {vaultStatus.kind === 'success' ? (
                          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
                        ) : vaultStatus.kind === 'locked' ? (
                          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
                        ) : vaultStatus.kind === 'error' ? (
                          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-rose-400" />
                        ) : (
                          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-neutral-300" />
                        )}
                        <div>
                          <p
                            className={`text-sm font-semibold ${
                              vaultStatus.kind === 'error'
                                ? 'text-rose-300'
                                : vaultStatus.kind === 'success'
                                  ? 'text-emerald-300'
                                  : 'text-white'
                            }`}
                          >
                            {vaultStatus.title}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-neutral-300">
                            {vaultStatus.detail}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Stored Cryptographic Metadata */}
                  <div className="mt-6 space-y-2.5 rounded-xl border border-white/[0.06] bg-[#060709] p-4 font-mono text-xs">
                    <div>
                      <span className="text-neutral-500">Salt: </span>
                      <span className="break-all text-amber-300">{selectedAccount.saltHex}</span>
                    </div>
                    <div>
                      <span className="text-neutral-500">Scrambled Digest: </span>
                      <span className="break-all text-neutral-300">
                        {selectedAccount.scrambledHex}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-neutral-400">
                  Add or select an account on the left to verify its password.
                </p>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: Ready-to-Compile C++ Config Builder */}
        {activeTab === 'builder' && (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-stretch">
            <div className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#0B0D12] p-6 sm:p-8 lg:col-span-5">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#F4F5F7]">
                  Customize Your C++ Module Rules
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-neutral-400">
                  Adjust security thresholds for your own C++ project and download the generated{' '}
                  <code className="text-neutral-200">AuthConfig.hpp</code> header file directly.
                </p>

                <div className="mt-6 space-y-5">
                  <div>
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="text-neutral-300">Max Failed Login Attempts</span>
                      <span className="font-mono font-semibold tabular-nums text-amber-400">
                        {cppMaxTries} tries
                      </span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={10}
                      value={cppMaxTries}
                      onChange={(e) => setCppMaxTries(Number(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                  </div>

                  <div>
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="text-neutral-300">Lockout Cooldown Timer</span>
                      <span className="font-mono font-semibold tabular-nums text-amber-400">
                        {cppLockSeconds} sec
                      </span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={300}
                      step={10}
                      value={cppLockSeconds}
                      onChange={(e) => setCppLockSeconds(Number(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                  </div>

                  <div>
                    <div className="mb-1.5 flex justify-between text-sm">
                      <span className="text-neutral-300">Minimum Password Length</span>
                      <span className="font-mono font-semibold tabular-nums text-amber-400">
                        {cppMinLength} chars
                      </span>
                    </div>
                    <input
                      type="range"
                      min={6}
                      max={20}
                      value={cppMinLength}
                      onChange={(e) => setCppMinLength(Number(e.target.value))}
                      className="w-full accent-amber-500"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="cpp-rounds-select"
                      className="mb-1.5 block text-sm text-neutral-300"
                    >
                      Password Scrambling Rounds
                    </label>
                    <select
                      id="cpp-rounds-select"
                      value={cppRounds}
                      onChange={(e) => setCppRounds(Number(e.target.value))}
                      className="w-full rounded-lg border border-white/12 bg-[#060709] px-3.5 py-2.5 font-mono text-sm text-white focus:border-amber-500 focus:outline-none"
                    >
                      <option value={50000}>50,000 rounds (Fast CLI)</option>
                      <option value={100000}>100,000 rounds (Balanced Standard)</option>
                      <option value={210000}>210,000 rounds (High Security)</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex flex-wrap gap-3 border-t border-white/[0.08] pt-5">
                <button
                  type="button"
                  onClick={() => downloadTextFile('AuthConfig.hpp', generatedCppHeader)}
                  className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-5 py-2.5 text-sm font-semibold text-neutral-950 transition-colors hover:bg-amber-400"
                >
                  <Download className="h-4 w-4" />
                  Download AuthConfig.hpp
                </button>
                <button
                  type="button"
                  onClick={handleCopyCpp}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-[#11141C] px-4 py-2.5 text-sm font-medium text-neutral-200 hover:border-white/25 hover:text-white"
                >
                  {copiedCpp ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                  {copiedCpp ? 'Copied' : 'Copy Header'}
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border border-white/[0.08] bg-[#0B0D12] lg:col-span-7">
              <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#11141C] px-5 py-3">
                <span className="inline-flex items-center gap-2 font-mono text-xs font-medium text-[#F4F5F7]">
                  <FileCode2 className="h-4 w-4 text-amber-400" />
                  include/AuthConfig.hpp
                </span>
                <span className="font-mono text-xs text-neutral-400">C++17 Ready</span>
              </div>
              <div className="overflow-x-auto p-6">
                <pre className="font-mono text-xs leading-6 text-neutral-200 sm:text-[13px]">
                  <code>{generatedCppHeader}</code>
                </pre>
              </div>
              <div className="border-t border-white/[0.08] bg-[#060709] px-6 py-4">
                <p className="text-xs text-neutral-400">Compile command with OpenSSL:</p>
                <code className="mt-1 block font-mono text-xs text-amber-300">
                  g++ -std=c++17 -O2 main.cpp CryptoEngine.cpp RateLimiter.cpp -lcrypto -o secure_auth
                </code>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Persistent Activity Log */}
        {activeTab === 'activity' && (
          <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D12] p-6 sm:p-8">
            <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-5 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#F4F5F7]">
                  Security Activity Log
                </h3>
                <p className="mt-1 text-sm text-neutral-400">
                  Every login attempt, new account, and lockout event saved locally.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-500" />
                  <input
                    type="text"
                    value={logSearch}
                    onChange={(e) => setLogSearch(e.target.value)}
                    placeholder="Search events..."
                    className="rounded-lg border border-white/10 bg-[#060709] py-2 pl-9 pr-3 text-xs text-white placeholder:text-neutral-600 focus:border-amber-500 focus:outline-none"
                  />
                </div>

                <div className="flex rounded-lg border border-white/10 bg-[#060709] p-1 text-xs">
                  {(['all', 'success', 'blocked'] as const).map((filterKey) => (
                    <button
                      key={filterKey}
                      type="button"
                      onClick={() => setLogFilter(filterKey)}
                      className={`rounded-md px-3 py-1 font-medium capitalize transition-colors ${
                        logFilter === filterKey
                          ? 'bg-[#171B26] text-white'
                          : 'text-neutral-400 hover:text-white'
                      }`}
                    >
                      {filterKey}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={handleExportLogsCsv}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-[#11141C] px-3 py-2 text-xs font-medium text-neutral-200 hover:border-white/25 hover:text-white"
                >
                  <Download className="h-3.5 w-3.5 text-amber-400" />
                  Download CSV
                </button>
              </div>
            </div>

            {filteredLogs.length === 0 ? (
              <div className="py-12 text-center text-sm text-neutral-500">
                No matching security events found yet. Try verifying a password in the Local Account
                Vault tab.
              </div>
            ) : (
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.08] text-xs text-neutral-400">
                      <th className="py-3 pr-4">Time</th>
                      <th className="py-3 pr-4">Event</th>
                      <th className="py-3 pr-4">Account</th>
                      <th className="py-3">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06]">
                    {filteredLogs.map((entry) => (
                      <tr key={entry.id} className="hover:bg-white/[0.02]">
                        <td className="py-3 pr-4 font-mono text-xs tabular-nums text-neutral-400 whitespace-nowrap">
                          {new Date(entry.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                            second: '2-digit',
                          })}
                        </td>
                        <td className="py-3 pr-4 font-medium whitespace-nowrap">
                          <span
                            className={
                              entry.outcome === 'success'
                                ? 'text-emerald-400'
                                : entry.outcome === 'blocked'
                                  ? 'text-rose-400'
                                  : 'text-amber-400'
                            }
                          >
                            {entry.action}
                          </span>
                        </td>
                        <td className="py-3 pr-4 font-mono text-xs text-neutral-200">
                          {entry.target}
                        </td>
                        <td className="py-3 text-xs text-neutral-400">{entry.detail}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

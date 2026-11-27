import heroTerminalImg from '../assets/images/hero_cpp_auth_terminal_1795669595677.jpg';
import loginKeypadImg from '../assets/images/login_gate_keypad_1795669596171.jpg';
import saltVaultImg from '../assets/images/password_salt_vault_1795669595818.jpg';
import lockoutConsoleImg from '../assets/images/lockout_shield_console_1795669597713.jpg';

export interface CppSourceFile {
  id: string;
  filename: string;
  role: string;
  plainSummary: string;
  keyPoints: string[];
  code: string;
}

export interface FlowStage {
  id: string;
  stepNumber: string;
  title: string;
  shortLabel: string;
  plainExplanation: string;
  analogy: string;
  sampleInput: string;
  sampleOutput: string;
}

export interface ComparisonRow {
  topic: string;
  basicLogin: string;
  ourModule: string;
  benefit: string;
}

export interface VisualShowcaseItem {
  id: string;
  title: string;
  caption: string;
  metadata: string;
  imageSrc: string;
  alt: string;
  aspectClass: string;
}

export const HERO_IMAGE_PATH = heroTerminalImg;

export const FLOW_STAGES: FlowStage[] = [
  {
    id: 'input',
    stepNumber: '01',
    title: 'Checks Your Input Safely',
    shortLabel: 'Safe Input',
    plainExplanation:
      'When you type a username and password, the C++ module cleans extra spaces, checks password length, and holds it in a temporary locked container—never storing plain text on disk.',
    analogy: 'Like writing a secret on dissolving paper that disappears right after it is verified.',
    sampleInput: 'User: "alex" · Pass: "BlueSky#42"',
    sampleOutput: 'Input accepted · Temporary memory locked',
  },
  {
    id: 'salt',
    stepNumber: '02',
    title: 'Adds a Unique Secret Salt & Scrambles It',
    shortLabel: 'Salt & Scramble',
    plainExplanation:
      'Before saving, the module mixes a random 16-byte code ("salt") with your password and scrambles it 100,000 times. Even if two users pick the exact same password, their stored codes look completely different.',
    analogy: 'Like adding a unique custom lock pattern to every single house key before engraving it.',
    sampleInput: 'Salt: 9f4c...a1b8 + "BlueSky#42"',
    sampleOutput: 'Scrambled Code: 7d21e8...04bc (100,000 rounds)',
  },
  {
    id: 'compare',
    stepNumber: '03',
    title: 'Verifies at Fixed Speed',
    shortLabel: 'Timing Shield',
    plainExplanation:
      'Normal programs stop checking as soon as the first letter is wrong, which clever attackers can time. Our C++ check inspects every single character in fixed time so hackers learn nothing from speed.',
    analogy: 'Like checking every digit of a vault combination before opening—never stopping early.',
    sampleInput: 'Stored Hash vs. Login Attempt',
    sampleOutput: 'All 32 bytes checked equally · Match verified',
  },
  {
    id: 'lockout',
    stepNumber: '04',
    title: 'Blocks Brute-Force Guessers',
    shortLabel: 'Auto Lockout',
    plainExplanation:
      'If someone enters the wrong password 3 times in a row, the module automatically pauses logins for that account and records the event, stopping automated password-guessing bots cold.',
    analogy: 'Like an ATM holding your card after 3 wrong PIN attempts to protect your account.',
    sampleInput: '3 failed login attempts detected',
    sampleOutput: 'Account Shield Active · Cooldown timer started',
  },
];

export const VISUAL_SHOWCASE_ITEMS: VisualShowcaseItem[] = [
  {
    id: 'cpp-auth-core',
    title: 'C++ Authentication Engine',
    caption:
      'Clean C++ login verification functions check credentials safely before granting access.',
    metadata: 'Layer 01 · C++ Login Logic',
    imageSrc: heroTerminalImg,
    alt: 'Developer workstation monitor showing C++ authentication code and an amber security padlock shield',
    aspectClass: 'lg:col-span-2 lg:row-span-2',
  },
  {
    id: 'access-gate',
    title: 'Equal-Time Access Gate',
    caption:
      'Every login check runs at fixed speed so attackers cannot guess passwords from response timing.',
    metadata: 'Layer 02 · Login Verification',
    imageSrc: loginKeypadImg,
    alt: 'Matte-black security access terminal with glowing warm amber verification ring and steel keypad',
    aspectClass: 'lg:col-span-1',
  },
  {
    id: 'salt-vault',
    title: 'Salted Password Vault',
    caption:
      'Every password is mixed with a unique random salt and scrambled 100,000 times before storage.',
    metadata: 'Layer 03 · Password Protection',
    imageSrc: saltVaultImg,
    alt: 'Brushed gold digital security key locking into a dark gunmetal vault mechanism',
    aspectClass: 'lg:col-span-1',
  },
  {
    id: 'lockout-shield',
    title: 'Brute-Force Shield & Audit Log',
    caption:
      'Locks repeated wrong attempts automatically and records every sign-in event locally.',
    metadata: 'Layer 04 · Attack Prevention',
    imageSrc: lockoutConsoleImg,
    alt: 'Dark aluminum laptop with a metallic USB security key inserted and glowing amber shield on screen',
    aspectClass: 'lg:col-span-2',
  },
];

export const COMPARISON_ROWS: ComparisonRow[] = [
  {
    topic: 'How Passwords Are Saved',
    basicLogin: 'Saved as plain text or a simple fast hash that can be cracked in seconds.',
    ourModule: 'Mixed with a unique random salt and scrambled 100,000 times.',
    benefit: 'Even if the database is leaked, real passwords stay hidden.',
  },
  {
    topic: 'After Login Finishes',
    basicLogin: 'Passwords stay sitting in computer memory until overwritten later.',
    ourModule: 'C++ automatically erases the password from memory the instant the check ends.',
    benefit: 'Stops memory-reading tools from finding leftover secrets.',
  },
  {
    topic: 'Wrong Password Guesses',
    basicLogin: 'Allows unlimited login tries per second from automated bots.',
    ourModule: 'Locks the account temporarily after 3 failed attempts.',
    benefit: 'Blocks brute-force and password-guessing scripts.',
  },
  {
    topic: 'Checking If Passwords Match',
    basicLogin: 'Stops at the first wrong character, giving away timing clues.',
    ourModule: 'Always checks the entire code at the exact same speed.',
    benefit: 'Prevents timing-based guessing attacks.',
  },
];

export const CPP_SOURCE_FILES: CppSourceFile[] = [
  {
    id: 'auth_manager',
    filename: 'AuthManager.hpp',
    role: 'Main Login & Registration Controller',
    plainSummary:
      'This is the front door of the module. Your C++ app calls registerUser() to sign someone up and authenticate() to log them in. It connects password checking, scrambling, and lockout rules together.',
    keyPoints: [
      'Simple public functions: registerUser() and authenticate()',
      'Returns clear status results (Success, Invalid, Locked)',
      'Rejects weak passwords before they ever get saved',
    ],
    code: `#pragma once
#include "CryptoEngine.hpp"
#include "RateLimiter.hpp"
#include "SecureBuffer.hpp"
#include <string>
#include <unordered_map>

namespace secauth {

enum class AuthStatus {
    Success,
    InvalidCredentials,
    AccountLocked,
    WeakPassword,
    UserAlreadyExists
};

struct UserRecord {
    std::string username;
    std::vector<uint8_t> salt;
    std::vector<uint8_t> derivedKey;
};

class AuthManager {
public:
    AuthManager(int maxTries = 3, int lockSeconds = 25);

    // Create a new user with a unique random salt
    AuthStatus registerUser(const std::string& username, SecureBuffer& password);

    // Verify login safely with lockout protection
    AuthStatus authenticate(const std::string& username, SecureBuffer& password);

private:
    std::unordered_map<std::string, UserRecord> users_;
    RateLimiter limiter_;
};

} // namespace secauth`,
  },
  {
    id: 'crypto_engine',
    filename: 'CryptoEngine.cpp',
    role: 'Password Scrambler & Constant-Time Matcher',
    plainSummary:
      'Handles the heavy security math using OpenSSL. It generates a unique random salt for every user, scrambles their password 100,000 times, and checks matches without leaking timing clues.',
    keyPoints: [
      'Creates a fresh 16-byte random salt for every new account',
      'Scrambles passwords 100,000 times using PBKDF2-SHA256',
      'Compares every byte equally so attackers cannot time-guess',
    ],
    code: `#include "CryptoEngine.hpp"
#include <openssl/evp.h>
#include <openssl/rand.h>

namespace secauth {

// 1. Generate random salt so identical passwords never match
std::vector<uint8_t> CryptoEngine::generateSalt(std::size_t bytes) {
    std::vector<uint8_t> salt(bytes);
    RAND_bytes(salt.data(), static_cast<int>(bytes));
    return salt;
}

// 2. Scramble password 100,000 times (slow for attackers, fast for users)
std::vector<uint8_t> CryptoEngine::scramblePassword(
    const SecureBuffer& password,
    const std::vector<uint8_t>& salt
) {
    std::vector<uint8_t> hash(32);
    PKCS5_PBKDF2_HMAC(
        reinterpret_cast<const char*>(password.data()),
        static_cast<int>(password.size()),
        salt.data(), static_cast<int>(salt.size()),
        100000, EVP_sha256(), 32, hash.data()
    );
    return hash;
}

// 3. Always inspect every byte (no early exit)
bool CryptoEngine::safeCompare(const std::vector<uint8_t>& a,
                               const std::vector<uint8_t>& b) {
    if (a.size() != b.size()) return false;
    volatile uint8_t diff = 0;
    for (std::size_t i = 0; i < a.size(); ++i) {
        diff |= (a[i] ^ b[i]);
    }
    return diff == 0;
}

} // namespace secauth`,
  },
  {
    id: 'secure_buffer',
    filename: 'SecureBuffer.hpp',
    role: 'Auto-Erasing Password Holder',
    plainSummary:
      'Normal std::string variables can leave passwords sitting in RAM after a function finishes. SecureBuffer automatically overwrites every letter with zeros the moment it goes out of scope.',
    keyPoints: [
      'Blocks copying so passwords do not multiply across memory',
      'Automatically zeroes out memory when the function finishes',
      'Uses C++ RAII design—impossible to forget to clean up',
    ],
    code: `#pragma once
#include <cstdint>
#include <string_view>
#include <vector>

namespace secauth {

class SecureBuffer {
public:
    explicit SecureBuffer(std::string_view text)
        : data_(text.begin(), text.end()) {}

    // Prevent accidental password copies in memory
    SecureBuffer(const SecureBuffer&) = delete;
    SecureBuffer& operator=(const SecureBuffer&) = delete;

    // Automatically wipe secret bytes when destroyed
    ~SecureBuffer() noexcept {
        wipe();
    }

    void wipe() noexcept {
        volatile uint8_t* ptr = data_.data();
        for (std::size_t i = 0; i < data_.size(); ++i) {
            ptr[i] = 0;
        }
        data_.clear();
    }

    const uint8_t* data() const noexcept { return data_.data(); }
    std::size_t size() const noexcept { return data_.size(); }

private:
    std::vector<uint8_t> data_;
};

} // namespace secauth`,
  },
  {
    id: 'rate_limiter',
    filename: 'RateLimiter.cpp',
    role: 'Wrong-Attempt Counter & Lockout Timer',
    plainSummary:
      'Keeps track of failed logins per username. After 3 wrong tries, it starts a steady countdown timer and rejects further attempts until the cooldown expires.',
    keyPoints: [
      'Counts failed tries separately for each username',
      'Resets strikes to 0 immediately on a successful login',
      'Uses a monotonic clock so changing system time cannot bypass it',
    ],
    code: `#include "RateLimiter.hpp"

namespace secauth {

bool RateLimiter::isLocked(const std::string& user) const {
    auto it = attempts_.find(user);
    if (it == attempts_.end()) return false;
    return it->second.lockedUntil > std::chrono::steady_clock::now();
}

void RateLimiter::recordFailure(const std::string& user) {
    auto& entry = attempts_[user];
    auto now = std::chrono::steady_clock::now();

    if (entry.lockedUntil <= now && entry.count >= maxTries_) {
        entry.count = 0;
    }

    if (++entry.count >= maxTries_) {
        entry.lockedUntil = now + lockDuration_;
    }
}

void RateLimiter::reset(const std::string& user) {
    attempts_.erase(user);
}

} // namespace secauth`,
  },
];

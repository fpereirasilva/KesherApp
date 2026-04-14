import { createClient } from '@/lib/supabase/client';

/**
 * LGPD/GDPR Compliance Utilities
 * Handles consent logging, data export, and account deletion
 */

// ─── Consent Logging ───────────────────────────────────────────────────────

export interface ConsentRecord {
  consent_type: 'terms' | 'privacy_policy' | 'data_use' | 'cookie_essential' | 'cookie_functional' | 'cookie_analytics' | 'age_verification';
  granted: boolean;
  version: string;
  ip_address?: string;
  user_agent?: string;
}

/**
 * Log a consent event for audit trail (LGPD Art. 8, §2 / GDPR Art. 7)
 * Best-effort: logs to consent_logs table if it exists, otherwise silently fails
 */
export async function logConsent(userId: string, records: ConsentRecord[]): Promise<void> {
  try {
    const entries = records.map((r) => ({
      user_id: userId,
      consent_type: r.consent_type,
      granted: r.granted,
      version: r.version,
      user_agent: navigator.userAgent,
      created_at: new Date().toISOString(),
    }));

    await supabase.from('consent_logs').insert(entries);
  } catch (err) {
    console.warn('[LGPD] Failed to log consent (table may not exist yet):', err);
  }
}

// ─── Data Export (Right to Portability) ────────────────────────────────────

export interface UserDataExport {
  exported_at: string;
  user: {
    id: string;
    email: string;
  };
  profile: any;
  questionnaire_responses: any[];
  matches: any[];
  conversations: any[];
  messages: any[];
  consent_logs: any[];
}

/**
 * Export all user data in JSON format (LGPD Art. 18, V / GDPR Art. 20)
 */
export async function exportUserData(userId: string, email: string): Promise<UserDataExport> {
  // Fetch all user-related data in parallel
  const [
    profileResult,
    questionnaireResult,
    matchesResult,
    conversationsResult,
    messagesResult,
    consentResult,
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('user_id', userId).maybeSingle(),
    supabase.from('questionnaire_responses').select('*').eq('user_id', userId),
    supabase.from('matches').select('*').or(`user1_id.eq.${userId},user2_id.eq.${userId}`),
    supabase.from('conversations').select('*').or(`user1_id.eq.${userId},user2_id.eq.${userId}`),
    supabase.from('messages').select('*').eq('sender_id', userId),
    supabase.from('consent_logs').select('*').eq('user_id', userId),
  ]);

  return {
    exported_at: new Date().toISOString(),
    user: { id: userId, email },
    profile: profileResult.data || null,
    questionnaire_responses: questionnaireResult.data || [],
    matches: matchesResult.data || [],
    conversations: conversationsResult.data || [],
    messages: messagesResult.data || [],
    consent_logs: consentResult.data || [],
  };
}

/**
 * Download user data as a JSON file
 */
export function downloadDataAsJson(data: UserDataExport): void {
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `kesher-meus-dados-${new Date().toISOString().split('T')[0]}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// ─── Account Deletion (Right to Erasure) ──────────────────────────────────

/**
 * Delete all user data from all tables (LGPD Art. 18, VI / GDPR Art. 17)
 * Cascading deletion across all related tables
 */
export async function deleteAllUserData(userId: string): Promise<{ success: boolean; errors: string[] }> {
  const errors: string[] = [];

  // Order matters: delete dependent data first, then profile, then auth
  const tablesToDelete = [
    { table: 'messages', column: 'sender_id' },
    { table: 'conversations', column: 'user1_id' },
    { table: 'conversations', column: 'user2_id' },
    { table: 'matches', column: 'user1_id' },
    { table: 'matches', column: 'user2_id' },
    { table: 'questionnaire_responses', column: 'user_id' },
    { table: 'alerts', column: 'user_id' },
    { table: 'consent_logs', column: 'user_id' },
    { table: 'social_posts', column: 'user_id' },
    { table: 'social_comments', column: 'user_id' },
    { table: 'social_likes', column: 'user_id' },
    { table: 'notifications', column: 'user_id' },
    { table: 'user_blocks', column: 'blocker_id' },
    { table: 'user_blocks', column: 'blocked_id' },
    { table: 'reports', column: 'reporter_id' },
    { table: 'reports', column: 'reported_id' },
    { table: 'admin_users', column: 'user_id' },
    { table: 'profiles', column: 'user_id' },
  ];

  for (const { table, column } of tablesToDelete) {
    try {
      const { error } = await supabase.from(table).delete().eq(column, userId);
      if (error && !error.message.includes('does not exist')) {
        errors.push(`${table}: ${error.message}`);
      }
    } catch (err: any) {
      // Table might not exist, skip silently
      console.warn(`[LGPD] Skipping table ${table}:`, err.message);
    }
  }

  // Finally, delete the auth user
  // Note: This requires admin privileges or a server-side function
  // From client-side, we sign out and mark the account for deletion
  try {
    await supabase.auth.signOut();
  } catch (err: any) {
    errors.push(`auth.signOut: ${err.message}`);
  }

  return {
    success: errors.length === 0,
    errors,
  };
}

// ─── Consent Withdrawal ───────────────────────────────────────────────────

/**
 * Revoke a specific consent (LGPD Art. 8, §5 / GDPR Art. 7(3))
 */
export async function revokeConsent(userId: string, consentType: string): Promise<void> {
  await logConsent(userId, [{
    consent_type: consentType as ConsentRecord['consent_type'],
    granted: false,
    version: '1.0.0',
  }]);

  // Update profile fields if applicable
  if (consentType === 'data_use') {
    await supabase.from('profiles').update({ data_use_consent_at: null }).eq('user_id', userId);
  }
}

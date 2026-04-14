/**
 * Configuração centralizada de Super Administradores
 * Este arquivo contém a lista única de emails com acesso total ao sistema
 */

export const SUPER_ADMIN_EMAILS = [
  'fabiosilva@fabiosilva.com.br',
  'admin@kesherapp.com.br',
  'fabiosilva@bariti.io',
  'fabio.silva@bariti.io',
  'ray@bariti.io',
  'admin@bariti.io',
  'ivonmatos@bariti.io',
  'kesherapp@kesherapp.com.br',
  'silvapfabio@gmail.com',
  'fpereirasilva@outlook.com'
].map(e => e.toLowerCase());

export const isSuperAdmin = (email: string | null | undefined): boolean => {
  if (!email) return false;
  return SUPER_ADMIN_EMAILS.includes(email.toLowerCase());
};

export const DEFAULT_ADMIN_PERMISSIONS = {
  full_access: true,
  can_view_alerts: true,
  can_manage_users: true,
  can_view_conversations: true,
  can_moderate_content: true,
  can_manage_announcements: true,
  can_approve_ads: true,
  can_manage_admins: true,
  can_delete_users: true,
  can_manage_subscriptions: true,
  can_view_analytics: true,
  can_manage_settings: true,
  can_export_data: true
};

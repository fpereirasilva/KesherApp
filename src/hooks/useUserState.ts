"use client";

import { useState, useEffect } from 'react';
import { useAuth, TEST_MODE } from '@/contexts/AuthContext';
import { createClient } from '@/lib/supabase/client';
import { isSuperAdmin } from '@/config/superAdmins';

export type UserState =
  | 'guest'
  | 'registered_unverified'
  | 'verified_profile_incomplete'
  | 'active_free'
  | 'active_premium'
  | 'suspended'
  | 'banned';

export type RelationshipStatus =
  | 'searching'          // Actively looking
  | 'matched'            // Has active match (< 90 days)
  | 'in_accompaniment'   // 90-day follow-up with matchmaker
  | 'engagement'         // Engaged
  | 'marriage'           // Married
  | 'ended'              // Match ended, back to searching

export interface MatchTracking {
  matchId: string | null;
  matchedUserId: string | null;
  matchedUserName: string | null;
  matchStartDate: string | null;  // ISO date
  daysSinceMatch: number;
  status: RelationshipStatus;
}

export interface UserStateInfo {
  state: UserState;
  emailVerified: boolean;
  phoneVerified: boolean;
  onboardingComplete: boolean;
  photosCount: number;
  questionnaireComplete: boolean;
  profileComplete: boolean;
  hasSubscription: boolean;
  subscriptionPlan: string | null;
  onboardingStep: number; // 0-5: which step they need to complete next
  loading: boolean;
  // 90-day tracking
  relationshipStatus: RelationshipStatus;
  matchTracking: MatchTracking;
}

const ONBOARDING_STEPS = [
  'identity',      // 0: Name, CPF, gender, birth date
  'community',     // 1: Community, rabbi, observance level
  'photos',        // 2: Upload min 3 photos
  'profile_prompts', // 3: Hinge-style prompts (about me, looking for, etc.)
  'questionnaire', // 4: Compatibility questionnaire
] as const;

const DEFAULT_MATCH_TRACKING: MatchTracking = {
  matchId: null,
  matchedUserId: null,
  matchedUserName: null,
  matchStartDate: null,
  daysSinceMatch: 0,
  status: 'searching',
};

export function useUserState(): UserStateInfo {
  const { user } = useAuth();

  const [stateInfo, setStateInfo] = useState<UserStateInfo>({
    state: 'guest',
    emailVerified: false,
    phoneVerified: false,
    onboardingComplete: false,
    photosCount: 0,
    questionnaireComplete: false,
    profileComplete: false,
    hasSubscription: false,
    subscriptionPlan: null,
    onboardingStep: 0,
    loading: true,
    relationshipStatus: 'searching',
    matchTracking: DEFAULT_MATCH_TRACKING,
  });

  useEffect(() => {
    if (!user) {
      setStateInfo(prev => ({ ...prev, state: 'guest', loading: false }));
      return;
    }

    if (TEST_MODE) {
      // In TEST_MODE, load onboarding state from localStorage
      const savedState = localStorage.getItem('kesher_onboarding_state');
      if (savedState) {
        try {
          const parsed = JSON.parse(savedState);
          setStateInfo({ ...parsed, loading: false });
          return;
        } catch { /* ignore */ }
      }

      // Default TEST_MODE: profile complete, active_free
      setStateInfo({
        state: 'active_free',
        emailVerified: true,
        phoneVerified: true,
        onboardingComplete: true,
        photosCount: 3,
        questionnaireComplete: true,
        profileComplete: true,
        hasSubscription: false,
        subscriptionPlan: null,
        onboardingStep: 5,
        loading: false,
        relationshipStatus: 'searching',
        matchTracking: DEFAULT_MATCH_TRACKING,
      });
      return;
    }

    // SuperAdmin: acesso total imediato
    if (isSuperAdmin(user.email)) {
      setStateInfo({
        state: 'active_premium',
        emailVerified: true,
        phoneVerified: true,
        onboardingComplete: true,
        photosCount: 5,
        questionnaireComplete: true,
        profileComplete: true,
        hasSubscription: true,
        subscriptionPlan: 'superadmin',
        onboardingStep: 5,
        loading: false,
        relationshipStatus: 'searching',
        matchTracking: DEFAULT_MATCH_TRACKING,
      });
      return;
    }

    loadUserState();
  }, [user]);

  const loadUserState = async () => {
    if (!user) return;

    try {
      const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (!profile) {
        setStateInfo(prev => ({
          ...prev,
          state: 'registered_unverified',
          loading: false,
        }));
        return;
      }

      const emailVerified = !!user.email_confirmed_at;
      const phoneVerified = !!profile.phone_verified;
      const questionnaireComplete = !!profile.questionnaire_completed;
      const profileComplete = !!profile.profile_completed;
      const photosCount = profile.photos_count || 0;
      const hasSubscription = !!profile.subscription_plan && profile.subscription_plan !== 'free';

      // Calculate onboarding step
      let onboardingStep = 0;
      if (profile.identity_completed) onboardingStep = 1;
      if (profile.community_completed) onboardingStep = 2;
      if (photosCount >= 3) onboardingStep = 3;
      if (profile.prompts_completed) onboardingStep = 4;
      if (questionnaireComplete) onboardingStep = 5;

      const onboardingComplete = onboardingStep >= 5;

      // Determine user state
      let state: UserState = 'registered_unverified';
      if (emailVerified) {
        if (onboardingComplete && profileComplete) {
          state = hasSubscription ? 'active_premium' : 'active_free';
        } else {
          state = 'verified_profile_incomplete';
        }
      }

      if (profile.suspended) state = 'suspended';
      if (profile.banned) state = 'banned';

      // Calculate relationship status from match tracking
      let relationshipStatus: RelationshipStatus = 'searching';
      const matchTracking: MatchTracking = { ...DEFAULT_MATCH_TRACKING };

      if (profile.match_start_date) {
        const startDate = new Date(profile.match_start_date);
        const daysSince = Math.floor((Date.now() - startDate.getTime()) / (1000 * 60 * 60 * 24));
        matchTracking.matchStartDate = profile.match_start_date;
        matchTracking.daysSinceMatch = daysSince;
        matchTracking.matchedUserId = profile.matched_user_id || null;
        matchTracking.matchedUserName = profile.matched_user_name || null;

        if (profile.relationship_status === 'marriage') {
          relationshipStatus = 'marriage';
        } else if (profile.relationship_status === 'engagement') {
          relationshipStatus = 'engagement';
        } else if (profile.relationship_status === 'ended') {
          relationshipStatus = 'ended';
        } else if (daysSince >= 90) {
          relationshipStatus = 'in_accompaniment';
        } else {
          relationshipStatus = 'matched';
        }
        matchTracking.status = relationshipStatus;
      }

      setStateInfo({
        state,
        emailVerified,
        phoneVerified,
        onboardingComplete,
        photosCount,
        questionnaireComplete,
        profileComplete,
        hasSubscription,
        subscriptionPlan: profile.subscription_plan,
        onboardingStep,
        loading: false,
        relationshipStatus,
        matchTracking,
      });
    } catch (error) {
      console.error('Error loading user state:', error);
      setStateInfo(prev => ({ ...prev, loading: false }));
    }
  };

  return stateInfo;
}

export function saveTestOnboardingState(state: Partial<UserStateInfo>) {
  const current = localStorage.getItem('kesher_onboarding_state');
  const parsed = current ? JSON.parse(current) : {};
  localStorage.setItem('kesher_onboarding_state', JSON.stringify({ ...parsed, ...state }));
}

export { ONBOARDING_STEPS };

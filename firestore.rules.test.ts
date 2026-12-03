/**
 * Dirty Dozen Security Test Matrix for firestore.rules
 * Intended for @firebase/rules-unit-testing against Firestore Emulator.
 */
export const DIRTY_DOZEN_CASES = [
  { name: '1. Unauthenticated create on site_entries', path: 'site_entries/brand_logo', expected: 'PERMISSION_DENIED' },
  { name: '2. Unverified admin email spoof', path: 'site_entries/brand_logo', expected: 'PERMISSION_DENIED' },
  { name: '3. Non-admin verified user write', path: 'site_entries/brand_logo', expected: 'PERMISSION_DENIED' },
  { name: '4. Shadow field injection on create (isVerified)', path: 'site_entries/brand_logo', expected: 'PERMISSION_DENIED' },
  { name: '5. Shadow field / createdAt mutation on update', path: 'site_entries/brand_logo', expected: 'PERMISSION_DENIED' },
  { name: '6. Document ID poisoning (>128 chars or invalid chars)', path: 'site_entries/bad..id', expected: 'PERMISSION_DENIED' },
  { name: '7. Mismatched data.id vs document ID', path: 'site_entries/brand_logo', expected: 'PERMISSION_DENIED' },
  { name: '8. Identity spoofing (updatedByUid != auth.uid)', path: 'site_entries/brand_logo', expected: 'PERMISSION_DENIED' },
  { name: '9. Timestamp forgery (client timestamp instead of request.time)', path: 'site_entries/brand_logo', expected: 'PERMISSION_DENIED' },
  { name: '10. Invalid kind enum injection', path: 'site_entries/brand_logo', expected: 'PERMISSION_DENIED' },
  { name: '11. Non-public list query without isPublic == true filter', path: 'site_entries', expected: 'PERMISSION_DENIED' },
  { name: '12. Privilege escalation on admins/{uid}', path: 'admins/attacker_uid', expected: 'PERMISSION_DENIED' },
] as const;

import { useAppStore } from '../store/useAppStore';

export function useRoleAccess() {
  const currentUser = useAppStore((s) => s.currentUser);
  const isBendahara = currentUser.role === 'Bendahara';
  const isKetua = currentUser.role === 'Ketua';

  return {
    currentUser,
    role: currentUser.role,
    isBendahara,
    isKetua,
    canMutate: isBendahara,
    canRevealNIK: isBendahara,
  };
}

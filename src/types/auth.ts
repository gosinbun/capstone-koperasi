export type UserRole = 'Bendahara' | 'Ketua';
export type AccountStatus = 'Aktif' | 'Nonaktif';

export interface User {
  id: number;
  username: string;
  nama: string;
  role: UserRole;
  status: AccountStatus;
  created_at: string;
}

export interface CreateUserDTO {
  username: string;
  nama: string;
  role: UserRole;
}

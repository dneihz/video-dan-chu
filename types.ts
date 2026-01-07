export interface Video {
  id: string;
  userId: string; // Owner of the video (hoặc system)
  title: string;
  description: string;
  driveUrl: string;
  embedUrl: string;
  thumbnailUrl?: string;
  createdAt: number;
}

export type UserRole = 'admin' | 'user';

export interface UserAccount {
  username: string;
  password?: string;
  fullName: string; // Thêm họ tên
  phoneNumber: string; // Thêm số điện thoại
  role: UserRole;
}

export enum AppView {
  LOGIN = 'LOGIN',
  REGISTER = 'REGISTER',
  DASHBOARD = 'DASHBOARD',
}
import { Video, UserAccount } from '../types';

const CURRENT_USER_KEY = 'drivestream_current_user';

// --- Fallback Data (Sử dụng khi không kết nối được Server) ---
const FALLBACK_VIDEOS: Video[] = [];

// --- Helpers ---
export const generateUUID = (): string => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

export const parseDriveUrl = (url: string): string | null => {
  const regex = /(?:file\/d\/|id=|open\?id=)([-a-zA-Z0-9_]+)/;
  const match = url.match(regex);
  if (match && match[1]) {
    return `https://drive.google.com/file/d/${match[1]}/preview`;
  }
  return null;
};

export const extractThumbnailUrl = (url: string): string | null => {
  if (!url) return null;
  const driveRegex = /(?:file\/d\/|id=|open\?id=)([-a-zA-Z0-9_]+)/;
  const driveMatch = url.match(driveRegex);
  if (driveMatch && driveMatch[1]) {
     return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w800`;
  }
  const ytRegex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const ytMatch = url.match(ytRegex);
  if (ytMatch && ytMatch[1]) {
    return `https://img.youtube.com/vi/${ytMatch[1]}/hqdefault.jpg`;
  }
  return null;
};

// --- API Service ---

export const getAllVideos = async (): Promise<Video[]> => {
  try {
    const res = await fetch(`/api/videos`);
    if (!res.ok) {
      throw new Error(`API Error: ${res.status}`);
    }
    return await res.json();
  } catch (e) {
    console.warn("Không kết nối được Server, sử dụng dữ liệu dự phòng (Offline Mode).", e);
    return FALLBACK_VIDEOS;
  }
};

export const authenticate = async (username: string, password: string): Promise<UserAccount | null> => {
  try {
    const res = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: username.trim(), password })
    });
    
    if (res.ok) {
      return await res.json();
    }
    // Nếu server trả về 401/403 nghĩa là server ĐANG CHẠY nhưng sai mật khẩu -> Trả về null
    if (res.status === 401 || res.status === 403) {
      return null;
    }
    // Các lỗi khác (500, 404, 502...) coi như lỗi kết nối -> Xuống catch để dùng Fallback
    throw new Error(`Server error: ${res.status}`);
  } catch (e) {
    console.warn("Login Server lỗi, sử dụng đăng nhập Offline.");
    
    // Fallback login cho phép trải nghiệm app khi server chết
    if (username === 'admin' && password === 'admin') {
      return { 
        username: 'admin', 
        role: 'admin', 
        fullName: 'Administrator', 
        phoneNumber: '0000000000' 
      };
    }
    // Cho phép user thường đăng nhập để test giao diện
    if (password.length > 0) {
       return {
         username: username,
         role: 'user',
         fullName: 'Người dùng Offline',
         phoneNumber: '0123456789'
       };
    }
    return null;
  }
};

export const registerUser = async (data: { username: string, password: string, fullName: string, phoneNumber: string }): Promise<{ success: boolean, message?: string, user?: UserAccount }> => {
  try {
    const res = await fetch('/api/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    const result = await res.json();
    if (res.ok && result.success) {
      return { success: true, user: result.user };
    }
    return { success: false, message: result.message || 'Đăng ký thất bại' };
  } catch (e) {
    console.warn("Register Server lỗi, giả lập đăng ký thành công.");
    // Fallback đăng ký thành công
    return { 
      success: true, 
      user: { 
        username: data.username, 
        role: 'user', 
        fullName: data.fullName, 
        phoneNumber: data.phoneNumber 
      } 
    };
  }
};

// --- Session Management ---

export const getSessionUser = (): UserAccount | null => {
  const stored = localStorage.getItem(CURRENT_USER_KEY);
  if (stored) {
    return JSON.parse(stored);
  }
  return null;
};

export const setSessionUser = (user: UserAccount | null) => {
  if (user) {
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(CURRENT_USER_KEY);
  }
};

// Deprecated functions
export const saveUserVideos = async (videos: any) => {}; 
export const getUsers = async (): Promise<UserAccount[]> => [];
export const saveUser = async (user: any) => false;
export const deleteUser = async (username: string) => false;
export const getUserVideos = async () => [];
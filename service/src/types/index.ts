export interface User {
  id: string;
  username: string;
  email: string;
  avatarIndex: number;
}

// пользователь из API
export interface ApiUser {
  id: string;
  username: string | null;
  email: string | null;
  avatar_index: number;
  is_verified: boolean;
  created_at: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
  user: ApiUser;
}

export interface Quiz {
  id: number;
  title: string;
  imageUrl: string | null;
  duration: number; // минуты или секунды пока хз
  category: string;
}

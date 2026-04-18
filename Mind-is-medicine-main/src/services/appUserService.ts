import { IAppUser, IAppUserResponse } from '@/types/appUser';

class AppUserService {
  private static baseUrl = 'https://inlbqls1kk.execute-api.us-west-1.amazonaws.com/dev/api/v1';

  // Retrieve app user (mobile) by UID from Users collection
  static async getByUid(uid: string): Promise<IAppUserResponse> {
    const authToken = (typeof window !== 'undefined' ? localStorage.getItem('authToken') : '') || '';
    const envBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL_TEST || process.env.NEXT_PUBLIC_API_BASE_URL || this.baseUrl;
    const url = `${envBaseUrl}/users?uid=${encodeURIComponent(uid)}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
    });

    if (!response.ok) {
      const message = `HTTP error! status: ${response.status}`;
      throw new Error(message);
    }

    return response.json();
  }

  // Optional: retrieve by email
  static async getByEmail(email: string): Promise<IAppUserResponse> {
    const authToken = (typeof window !== 'undefined' ? localStorage.getItem('authToken') : '') || '';
    const envBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL_TEST || process.env.NEXT_PUBLIC_API_BASE_URL || this.baseUrl;
    const url = `${envBaseUrl}/users?email=${encodeURIComponent(email)}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      },
    });

    if (!response.ok) {
      const message = `HTTP error! status: ${response.status}`;
      throw new Error(message);
    }

    return response.json();
  }
}

export default AppUserService;




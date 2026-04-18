export interface IAppUser {
  createdAt: string;
  email: string;
  fcmToken: string;
  hash: string;
  isNotificationAllowed: boolean;
  isPremium: boolean;
  profileImage: string | null;
  uid: string;
  updatedAt: string;
  userSubscriptionStatus: string;
  username: string;
  accountStatus?: 'ACTIVE' | 'INACTIVE';
}

export interface IAppUserResponse {
  success: boolean;
  data: IAppUser;
}
















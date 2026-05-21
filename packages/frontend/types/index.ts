export interface User {
  id: string;
  memberId: string;
  username: string;
  email: string;
  phone: string;
  fullName: string;
  profilePicture: string | null;
  bio: string | null;
  whatsapp: string | null;
  referralCode: string;
  sponsorId: string | null;
  role: string;
  status: string;
  rank: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  lastLoginAt: string | null;
  createdAt: string;
  wallet?: Wallet;
  qrProfile?: QRProfile;
  bankDetails?: BankDetail;
  ewalletDetails?: EWalletDetail[];
}

export interface Wallet {
  id: string;
  userId: string;
  pendingBalance: number;
  approvedBalance: number;
  totalEarned: number;
  totalWithdrawn: number;
}

export interface Commission {
  id: string;
  userId: string;
  type: string;
  amount: number;
  percentage: number | null;
  sourceUserId: string | null;
  description: string | null;
  status: string;
  createdAt: string;
}

export interface Withdrawal {
  id: string;
  userId: string;
  amount: number;
  bankName: string | null;
  accountNumber: string | null;
  accountHolder: string | null;
  ewalletType: string | null;
  ewalletAccount: string | null;
  status: string;
  processedBy: string | null;
  processedAt: string | null;
  rejectionReason: string | null;
  createdAt: string;
}

export interface Topup {
  id: string;
  userId: string;
  amount: number;
  gateway: string;
  status: string;
  transactionId: string | null;
  receiptUrl: string | null;
  createdAt: string;
}

export interface MatrixPosition {
  id: string;
  userId: string;
  level: number;
  position: number;
  parentId: string | null;
  isFilled: boolean;
  createdAt: string;
  user?: User;
}

export interface QRProfile {
  id: string;
  userId: string;
  qrImageUrl: string | null;
  qrTargetUrl: string | null;
  facebook: string | null;
  instagram: string | null;
  twitter: string | null;
  tiktok: string | null;
  telegram: string | null;
  isPublic: boolean;
}

export interface BankDetail {
  id: string;
  userId: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export interface EWalletDetail {
  id: string;
  userId: string;
  walletType: string;
  accountNumber: string;
  isPrimary: boolean;
}

export interface Announcement {
  id: string;
  title: string;
  content: string;
  isActive: boolean;
  priority: number;
  createdAt: string;
}

export interface ActivityLog {
  id: string;
  userId: string | null;
  action: string;
  entityType: string | null;
  entityId: string | null;
  ipAddress: string | null;
  userAgent: string | null;
  createdAt: string;
  user?: { id: string; username: string; fullName: string };
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

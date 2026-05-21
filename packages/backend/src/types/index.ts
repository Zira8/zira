import { User, Wallet, Commission, Withdrawal, Topup, Payment, MatrixPosition, QRProfile, BankDetail, EWalletDetail, Announcement, ActivityLog, Rank, CommissionConfig, PosterTemplate, Referral, UserRole, UserStatus, WalletStatus, PaymentStatus, WithdrawalStatus, CommissionType, RankName, PaymentGateway } from '@prisma/client';

export {
  User, Wallet, Commission, Withdrawal, Topup, Payment, MatrixPosition, QRProfile, BankDetail, EWalletDetail, Announcement, ActivityLog, Rank, CommissionConfig, PosterTemplate, Referral,
  UserRole, UserStatus, WalletStatus, PaymentStatus, WithdrawalStatus, CommissionType, RankName, PaymentGateway
};

export interface ApiResponse<T = unknown> {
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

export interface JWTPayload {
  userId: string;
  email: string;
  role: UserRole;
  iat?: number;
  exp?: number;
}

export interface AuthenticatedRequest extends Request {
  user?: User;
}

export interface MatrixTreeNode {
  id: string;
  userId: string;
  level: number;
  position: number;
  parentId: string | null;
  isFilled: boolean;
  user?: {
    id: string;
    memberId: string;
    username: string;
    fullName: string;
    profilePicture: string | null;
    rank: RankName;
    status: UserStatus;
  } | null;
  children: MatrixTreeNode[];
}

export interface CommissionBreakdown {
  type: CommissionType;
  count: number;
  totalAmount: number;
}

export interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  pendingPayments: number;
  totalRevenue: number;
  totalPayouts: number;
  totalMatrixUsers: number;
}

export interface UserMatrixStats {
  totalTeamSize: number;
  directReferrals: number;
  levelBreakdown: Record<number, { filled: number; total: number; percentage: number }>;
  completionPercentage: number;
}

export interface WalletTransaction {
  id: string;
  type: 'commission' | 'withdrawal' | 'topup';
  subtype?: string;
  amount: number;
  status: string;
  description?: string | null;
  createdAt: Date;
}

export interface PosterData {
  userName: string;
  referralCode: string;
  qrCodeDataUrl: string;
  whatsappNumber?: string;
  memberId: string;
  rank: string;
}

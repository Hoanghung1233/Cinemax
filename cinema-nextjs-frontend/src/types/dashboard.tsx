export interface DashboardOverview {
  totalMovies: number;
  totalTheaters: number;
  totalRooms: number;
  totalOrders: number;
  totalTickets: number;
  successfulPayments: number;
  totalRevenue: number;
}

export interface DashboardRevenue {
  revenueDate: string;
  revenue: number;
}

export interface DashboardRecentOrder {
  orderId: number;
  totalAmount: number;
  paymentMethod: string;
  status: string;
  createdAt: string;
}

export interface DashboardResponse {
  overview: DashboardOverview;
  revenues: DashboardRevenue[];
  recentOrders: DashboardRecentOrder[];
}

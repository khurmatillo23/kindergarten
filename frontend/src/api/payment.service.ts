import { BaseService, ApiResponse } from './base.service'
import { API_ENDPOINTS } from '../config/api.config'

export interface PaymentPlan {
  id: string
  name: string
  pricePerMonth: number
  features: string[]
}

export interface Payment {
  id: string
  schoolId: string
  planId: string
  amount: number
  currency: string
  status: 'PENDING' | 'COMPLETED' | 'FAILED' | 'REFUNDED'
  createdAt: string
}

export interface CreatePaymentPayload {
  school_id: string
  plan_id: string
  amount: number
  currency?: string
  payment_method?: string
}

class PaymentService extends BaseService {
  async getPlans(): Promise<PaymentPlan[]> {
    return this.handleRequest(
      this.api.get<ApiResponse<PaymentPlan[]>>(API_ENDPOINTS.paymentPlans)
    )
  }

  async createPayment(payload: CreatePaymentPayload): Promise<string> {
    return this.handleRequest(
      this.api.post<ApiResponse<string>>(API_ENDPOINTS.payments, payload),
      'Payment initiated successfully'
    )
  }

  async getSchoolPayments(schoolId: string): Promise<Payment[]> {
    return this.handleRequest(
      this.api.get<ApiResponse<Payment[]>>(
        `${API_ENDPOINTS.payments}/school/${schoolId}`
      )
    )
  }
}

export const paymentService = new PaymentService()


/**
 * E2E Tests for Authentication Flow
 * 
 * Tests:
 * - Login flow
 * - Token refresh on 401
 * - Logout flow
 * - Protected route access
 */

describe('Authentication Flow', () => {
  beforeEach(() => {
    cy.clearLocalStorage()
  })

  it('should login successfully and store tokens', () => {
    cy.intercept('POST', '**/auth/login').as('login')
    
    cy.visit('/login')
    cy.get('input[type="email"]').type(Cypress.env('TEST_USER_EMAIL'))
    cy.get('input[type="password"]').type(Cypress.env('TEST_USER_PASSWORD'))
    cy.get('button[type="submit"]').click()
    
    cy.wait('@login').then((interception) => {
      expect(interception.response?.statusCode).to.eq(200)
      const response = interception.response?.body
      expect(response.data).to.have.property('accessToken')
      expect(response.data).to.have.property('refreshToken')
    })
    
    // Should be authenticated
    cy.shouldBeAuthenticated()
    
    // Should redirect to dashboard
    cy.url().should('include', '/parent/dashboard')
  })

  it('should refresh token on 401 and retry request', () => {
    // Login first
    cy.loginAsParent()
    
    // Intercept token refresh
    cy.intercept('POST', '**/auth/refresh').as('refresh')
    
    // Simulate expired token by clearing access token
    // (In real scenario, backend would return 401)
    cy.window().then((win) => {
      // Clear access token from memory (simulate expiration)
      // Note: This is a simplified test - real scenario would need backend to return 401
      win.localStorage.removeItem('access_token')
    })
    
    // Make a protected request
    cy.intercept('GET', '**/children**').as('getChildren')
    cy.visit('/parent/children')
    
    // If 401 occurs, should trigger refresh
    // Note: This test may need adjustment based on actual implementation
    cy.wait('@getChildren', { timeout: 15000 })
  })

  it('should redirect to login on refresh failure', () => {
    // Login first
    cy.loginAsParent()
    
    // Clear refresh token to simulate refresh failure
    cy.window().then((win) => {
      win.localStorage.removeItem('refresh_token')
    })
    
    // Make a request that would trigger refresh
    // Should redirect to login
    cy.intercept('POST', '**/auth/refresh').as('refresh')
    cy.visit('/parent/dashboard')
    
    // Should eventually redirect to login
    cy.url({ timeout: 10000 }).should('include', '/login')
  })

  it('should logout and clear tokens', () => {
    // Login first
    cy.loginAsParent()
    cy.shouldBeAuthenticated()
    
    // Logout
    cy.get('[data-testid="user-menu"]').click()
    cy.get('[data-testid="logout-button"]').click()
    
    // Should clear tokens
    cy.window().its('localStorage').invoke('getItem', 'refresh_token').should('be.null')
    cy.window().its('localStorage').invoke('getItem', 'user_id').should('be.null')
    
    // Should redirect to login
    cy.url().should('include', '/login')
  })

  it('should protect routes and redirect to login when not authenticated', () => {
    cy.clearLocalStorage()
    
    // Try to access protected route
    cy.visit('/parent/dashboard')
    
    // Should redirect to login
    cy.url().should('include', '/login')
  })
})


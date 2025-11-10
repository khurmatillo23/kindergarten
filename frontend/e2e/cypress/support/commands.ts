/**
 * Custom Cypress commands for E2E tests
 */

/// <reference types="cypress" />

declare global {
  namespace Cypress {
    interface Chainable {
      /**
       * Login as a user
       */
      login(email: string, password: string): Chainable<void>
      
      /**
       * Login as parent
       */
      loginAsParent(): Chainable<void>
      
      /**
       * Login as school admin
       */
      loginAsSchoolAdmin(): Chainable<void>
      
      /**
       * Wait for API request to complete
       */
      waitForApi(alias: string): Chainable<void>
      
      /**
       * Check if user is authenticated
       */
      shouldBeAuthenticated(): Chainable<void>
      
      /**
       * Check if user has role
       */
      shouldHaveRole(role: string): Chainable<void>
    }
  }
}

Cypress.Commands.add('login', (email: string, password: string) => {
  cy.intercept('POST', '**/auth/login').as('loginRequest')
  
  cy.visit('/login')
  cy.get('input[type="email"]').type(email)
  cy.get('input[type="password"]').type(password)
  cy.get('button[type="submit"]').click()
  
  cy.wait('@loginRequest').then((interception) => {
    expect(interception.response?.statusCode).to.eq(200)
  })
  
  // Wait for redirect to dashboard
  cy.url().should('not.include', '/login')
})

Cypress.Commands.add('loginAsParent', () => {
  cy.login(
    Cypress.env('TEST_USER_EMAIL'),
    Cypress.env('TEST_USER_PASSWORD')
  )
})

Cypress.Commands.add('loginAsSchoolAdmin', () => {
  cy.login(
    Cypress.env('TEST_SCHOOL_ADMIN_EMAIL'),
    Cypress.env('TEST_SCHOOL_ADMIN_PASSWORD')
  )
})

Cypress.Commands.add('waitForApi', (alias: string) => {
  cy.wait(`@${alias}`, { timeout: 10000 })
})

Cypress.Commands.add('shouldBeAuthenticated', () => {
  cy.window().its('localStorage').should('have.property', 'user_id')
  cy.window().its('localStorage').should('have.property', 'refresh_token')
})

Cypress.Commands.add('shouldHaveRole', (role: string) => {
  cy.window().its('localStorage').invoke('getItem', 'user_role').should('eq', role)
})

export {}


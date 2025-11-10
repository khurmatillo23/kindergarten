/**
 * E2E Tests for Parent Flow
 * 
 * Tests:
 * - Login -> parent dashboard -> application creation
 * - Child management
 * - Application submission
 */

describe('Parent Flow', () => {
  beforeEach(() => {
    cy.clearLocalStorage()
  })

  it('should complete full parent flow: login -> dashboard -> application', () => {
    // Login
    cy.loginAsParent()
    cy.shouldBeAuthenticated()
    cy.shouldHaveRole('PARENT')
    
    // Navigate to dashboard
    cy.url().should('include', '/parent/dashboard')
    cy.get('[data-testid="parent-dashboard"]').should('exist')
    
    // Navigate to applications
    cy.intercept('GET', '**/applications**').as('getApplications')
    cy.get('[data-testid="applications-link"]').click()
    cy.wait('@getApplications')
    
    // Create new application
    cy.intercept('POST', '**/applications').as('createApplication')
    cy.get('[data-testid="create-application-button"]').click()
    
    // Fill application form
    cy.get('select[name="schoolId"]').select(1)
    cy.get('select[name="childId"]').select(1)
    cy.get('textarea[name="notes"]').type('Test application notes')
    cy.get('button[type="submit"]').click()
    
    cy.wait('@createApplication').then((interception) => {
      expect(interception.response?.statusCode).to.eq(201)
    })
    
    // Should see success message
    cy.contains('Application created successfully').should('exist')
  })

  it('should manage children', () => {
    cy.loginAsParent()
    
    // Navigate to children
    cy.intercept('GET', '**/children**').as('getChildren')
    cy.get('[data-testid="children-link"]').click()
    cy.wait('@getChildren')
    
    // Create child
    cy.intercept('POST', '**/children').as('createChild')
    cy.get('[data-testid="add-child-button"]').click()
    
    cy.get('input[name="name"]').type('Test Child')
    cy.get('input[name="birthdate"]').type('2020-01-01')
    cy.get('select[name="gender"]').select('MALE')
    cy.get('button[type="submit"]').click()
    
    cy.wait('@createChild').then((interception) => {
      expect(interception.response?.statusCode).to.eq(201)
    })
    
    // Should see new child in list
    cy.contains('Test Child').should('exist')
  })
})


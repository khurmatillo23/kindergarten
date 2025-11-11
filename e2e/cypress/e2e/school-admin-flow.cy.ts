/**
 * E2E Tests for School Admin Flow
 * 
 * Tests:
 * - Login -> school dashboard -> update school profile
 * - Manage programs and groups
 * - View enrollments
 */

describe('School Admin Flow', () => {
  beforeEach(() => {
    cy.clearLocalStorage()
  })

  it('should complete school admin flow: login -> dashboard -> update profile', () => {
    // Login as school admin
    cy.loginAsSchoolAdmin()
    cy.shouldBeAuthenticated()
    cy.shouldHaveRole('SCHOOL_ADMIN')
    
    // Navigate to dashboard
    cy.url().should('include', '/school/dashboard')
    cy.get('[data-testid="school-dashboard"]').should('exist')
    
    // Navigate to school profile
    cy.intercept('GET', '**/schools/**').as('getSchool')
    cy.get('[data-testid="school-profile-link"]').click()
    cy.wait('@getSchool')
    
    // Update school profile
    cy.intercept('PUT', '**/schools/**').as('updateSchool')
    cy.get('[data-testid="edit-school-button"]').click()
    
    cy.get('input[name="name"]').clear().type('Updated School Name')
    cy.get('textarea[name="description"]').clear().type('Updated description')
    cy.get('button[type="submit"]').click()
    
    cy.wait('@updateSchool').then((interception) => {
      expect(interception.response?.statusCode).to.eq(200)
    })
    
    // Should see updated name
    cy.contains('Updated School Name').should('exist')
  })

  it('should manage programs', () => {
    cy.loginAsSchoolAdmin()
    
    // Navigate to programs
    cy.intercept('GET', '**/programs**').as('getPrograms')
    cy.get('[data-testid="programs-link"]').click()
    cy.wait('@getPrograms')
    
    // Create program
    cy.intercept('POST', '**/programs').as('createProgram')
    cy.get('[data-testid="create-program-button"]').click()
    
    cy.get('input[name="name"]').type('New Program')
    cy.get('input[name="ageMin"]').type('3')
    cy.get('input[name="ageMax"]').type('5')
    cy.get('button[type="submit"]').click()
    
    cy.wait('@createProgram').then((interception) => {
      expect(interception.response?.statusCode).to.eq(201)
    })
    
    // Should see new program
    cy.contains('New Program').should('exist')
  })

  it('should view enrollments', () => {
    cy.loginAsSchoolAdmin()
    
    // Navigate to enrollments
    cy.intercept('GET', '**/enrollments**').as('getEnrollments')
    cy.get('[data-testid="enrollments-link"]').click()
    cy.wait('@getEnrollments')
    
    // Should see enrollments list
    cy.get('[data-testid="enrollments-list"]').should('exist')
    cy.get('[data-testid="enrollment-item"]').should('have.length.greaterThan', 0)
  })
})


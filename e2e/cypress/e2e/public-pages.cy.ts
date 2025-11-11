/**
 * E2E Tests for Public Pages
 * 
 * Tests:
 * - Schools listing works without authentication
 * - School search works without authentication
 * - Public school profile view works without authentication
 */

describe('Public Pages', () => {
  beforeEach(() => {
    // Clear auth state
    cy.clearLocalStorage()
    cy.visit('/')
  })

  it('should display schools listing without authentication', () => {
    cy.intercept('GET', '**/schools**').as('getSchools')
    
    cy.visit('/schools')
    
    cy.wait('@getSchools').then((interception) => {
      expect(interception.response?.statusCode).to.eq(200)
    })
    
    // Should see schools list
    cy.get('[data-testid="school-list"]').should('exist')
    cy.get('[data-testid="school-card"]').should('have.length.greaterThan', 0)
  })

  it('should allow searching schools without authentication', () => {
    cy.intercept('GET', '**/schools/search**').as('searchSchools')
    
    cy.visit('/schools')
    
    cy.get('input[placeholder*="search" i]').type('kindergarten')
    cy.get('button[type="submit"]').click()
    
    cy.wait('@searchSchools').then((interception) => {
      expect(interception.response?.statusCode).to.eq(200)
    })
    
    // Should see search results
    cy.get('[data-testid="school-card"]').should('exist')
  })

  it('should display public school profile without authentication', () => {
    cy.intercept('GET', '**/api/public/schools/**').as('getSchool')
    
    // First get a school ID from listing
    cy.intercept('GET', '**/schools**').as('getSchools')
    cy.visit('/schools')
    cy.wait('@getSchools')
    
    // Click on first school
    cy.get('[data-testid="school-card"]').first().click()
    
    cy.wait('@getSchool').then((interception) => {
      expect(interception.response?.statusCode).to.eq(200)
    })
    
    // Should see school details
    cy.get('[data-testid="school-name"]').should('exist')
    cy.get('[data-testid="school-description"]').should('exist')
  })

  it('should display school programs without authentication', () => {
    cy.intercept('GET', '**/api/public/schools/*/programs').as('getPrograms')
    
    // Navigate to school detail
    cy.visit('/schools')
    cy.get('[data-testid="school-card"]').first().click()
    
    // Click on programs tab
    cy.get('[data-testid="programs-tab"]').click()
    
    cy.wait('@getPrograms').then((interception) => {
      expect(interception.response?.statusCode).to.eq(200)
    })
    
    // Should see programs
    cy.get('[data-testid="program-list"]').should('exist')
  })

  it('should not require token for public endpoints', () => {
    // Verify no token in localStorage
    cy.window().its('localStorage').invoke('getItem', 'refresh_token').should('be.null')
    
    // Make request to public endpoint
    cy.intercept('GET', '**/schools**', (req) => {
      expect(req.headers).to.not.have.property('authorization')
    }).as('publicRequest')
    
    cy.visit('/schools')
    cy.wait('@publicRequest')
  })
})


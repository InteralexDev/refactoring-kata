// Starting point for your characterisation tests of the grant rules.
// Organise them however you like; this file is only a seed.
import {FundingRequest} from './funding-request.model';
import {calculateGrant} from './grant-calculator';

function request(overrides: Partial<FundingRequest> = {}): FundingRequest {
  return {
    id: 1,
    title: 'Test request',
    type: 'DEVELOPMENT',
    requestedBudget: 100000,
    deadline: '2026-06-30',
    submissionDate: '2026-06-01',
    waiver: false,
    institution: {id: 1, name: 'Test institution', type: 'NON_PROFIT'},
    ...overrides
  };
}

describe('Grant rules', () => {

  describe('Minimum budget', () => {

    it('Given a budget below 10000, When calculating the grant, Then returns 0', () => {
      //Given
      const fundingRequest = request({
        requestedBudget: 9000
      });

      //When
      const result = calculateGrant(fundingRequest);

      //Then
      expect(result).toBe(0);
    });

    it('Given a budget of 10000, When calculating the grant, Then applies the rate', () => {
      //Given
      const fundingRequest = request({
        requestedBudget: 10000
      });

      //When
      const result = calculateGrant(fundingRequest);

      //Then
      expect(result).toBe(6000);
    });

  });

  describe('Funding rates', () => {

    it('Given a NON_PROFIT institution, When calculating the grant, Then applies the 60% rate', () => {
      // Given
      const fundingRequest = request({
        requestedBudget: 100000
      });

      // When
      const result = calculateGrant(fundingRequest);

      // Then
      expect(result).toBe(60000);
    });

    it('Given a SME institution, When calculating the grant, Then applies the 70% rate', () => {
      //Given
      const fundingRequest = request({
        institution: {id: 1, name: 'Test institution', type: 'SME'},
        requestedBudget: 10000
      });

      //When
      const result = calculateGrant(fundingRequest);

      //Then
      expect(result).toBe(7000);
    });

    it('Given a UNIVERSITY institution, When calculating the grant, Then applies the 80% rate', () => {
      //Given
      const fundingRequest = request({
        institution: {id: 1, name: 'Test institution', type: 'UNIVERSITY'},
        requestedBudget: 10000
      });

      //When
      const result = calculateGrant(fundingRequest);

      //Then
      expect(result).toBe(8000);
    });

  });

  describe('Grant caps', () => {

    it('Given a default request, When calculating the grant higher than 416.666, Then applies the 250000 cap', () => {
      //Given
      const fundingRequest = request({
        institution: {id: 1, name: 'Health Network NPO', type: 'NON_PROFIT'},
        requestedBudget: 417000
      });

      //When
      const result = calculateGrant(fundingRequest);

      //Then
      expect(result).toBe(250000);
    });

    it('Given a UNIVERSITY request, When calculating the grant higher than 312.500, Then applies the 250000 cap', () => {
      //Given
      const fundingRequest = request({
        institution: {id: 1, name: 'Test institution', type: 'UNIVERSITY'},
        requestedBudget: 313000
      });

      //When
      const result = calculateGrant(fundingRequest);

      //Then
      expect(result).toBe(250000);
    });

    it('Given a SME request, When calculating the grant higher than 357.142, Then applies the 250000 cap', () => {
      //Given
      const fundingRequest = request({
        institution: {id: 1, name: 'Test institution', type: 'SME'},
        requestedBudget: 358000
      });

      //When
      const result = calculateGrant(fundingRequest);

      //Then
      expect(result).toBe(250000);
    });

    it('Given an INFRA request, When calculating the grant, Then applies the 500000 cap', () => {
      //Given
      const fundingRequest = request({
        type: 'INFRA',
        requestedBudget: 1000000
      });

      //When
      const result = calculateGrant(fundingRequest);

      //Then
      expect(result).toBe(500000);
    });

  });

  describe('INFRA SME rate', () => {
    it('Given an INFRA request from an SME, When calculating the grant, Then reduces the rate by 10 points', () => {
      //Given
      const fundingRequest = request({
        type: 'INFRA',
        institution: {id: 1, name: 'Test institution', type: 'SME'},
        requestedBudget: 100000
      });

      //When
      const result = calculateGrant(fundingRequest);

      //Then
      expect(result).toBe(60000);
    })
  })

  describe('Late submissions', () => {

    it('Given a late request without a waiver, When calculating the grant, Then returns 0', () => {
      // Given
      const fundingRequest = request({
        submissionDate: '2026-07-01'
      });

      // When
      const result = calculateGrant(fundingRequest);

      // Then
      expect(result).toBe(0);
    });

    it('Given a late RESEARCH request with a waiver, When calculating the grant, Then reduces the rate by 10 points', () => {
      // Given
      const fundingRequest = request({
        type: 'RESEARCH',
        submissionDate: '2026-07-01',
        waiver: true,
        requestedBudget: 100000,
      });

      // When
      const result = calculateGrant(fundingRequest);

      // Then
      expect(result).toBe(50000);
    });

    it('Given a late DEVELOPMENT request with a waiver, When calculating the grant, Then returns 0', () => {
      // Given
      const fundingRequest = request({
        submissionDate: '2026-07-01',
        waiver: true,
      });

      // When
      const result = calculateGrant(fundingRequest);

      // Then
      expect(result).toBe(0);
    });

  });

  describe('Grant rounding', () => {

    it('Given a fractional grant above 0.5, When calculating the grant, Then rounds up', () => {
      // Given
      const fundingRequest = request({
        requestedBudget: 10001
      });

      // When
      const result = calculateGrant(fundingRequest);

      // Then
      expect(result).toBe(6001);
    });

    it('Given a fractional grant below 0.5, When calculating the grant, Then rounds down', () => {
      // Given
      const fundingRequest = request({
        requestedBudget: 10002
      });

      // When
      const result = calculateGrant(fundingRequest);

      // Then
      expect(result).toBe(6001);
    });

  });

  describe('Consortium grant rules', () => {

    it('Given a consortium with fewer than 2 partners, When calculating the grant, Then returns 0', () => {
      // Given
      const fundingRequest = request({
        type: 'CONSORTIUM',
        partnerCount: 1,
        requestedBudget: 100000
      });

      // When
      const result = calculateGrant(fundingRequest);

      // Then
      expect(result).toBe(0);
    });

    it('Given a consortium with 2 partners, When calculating the grant, Then applies the 75% rate', () => {
      // Given
      const fundingRequest = request({
        type: 'CONSORTIUM',
        partnerCount: 2,
        requestedBudget: 100000
      });

      // When
      const result = calculateGrant(fundingRequest);

      // Then
      expect(result).toBe(75000);
    });

    it('Given a consortium exceeding the grant cap, When calculating the grant, Then returns 400000', () => {
      // Given
      const fundingRequest = request({
        type: 'CONSORTIUM',
        partnerCount: 3,
        requestedBudget: 600000
      });

      // When
      const result = calculateGrant(fundingRequest);

      // Then
      expect(result).toBe(400000);
    });

    it('Given a late consortium with a waiver, When calculating the grant, Then returns 0', () => {
      // Given
      const fundingRequest = request({
        type: 'CONSORTIUM',
        partnerCount: 2,
        requestedBudget: 100000,
        submissionDate: '2026-07-01',
        waiver: true
      });

      // When
      const result = calculateGrant(fundingRequest);

      // Then
      expect(result).toBe(0);
    });

    it('Given a consortium without partnerCount, When calculating the grant, Then returns 0', () => {
      // Given
      const fundingRequest = request({
        type: 'CONSORTIUM',
        requestedBudget: 100000
      });

      // When
      const result = calculateGrant(fundingRequest);

      // Then
      expect(result).toBe(0);
    });

  });
});

import { FundingRequest } from './funding-request.model';

export function calculateGrant(r: FundingRequest): number {
  let rate = 60;
  let cap = 250000;
  if (r.requestedBudget < 10000) {
    return 0;
  }
  if (r.institution.type == 'SME') {
    rate = 70;
  }
  if (r.institution.type == 'UNIVERSITY') {
    rate = 80;
  }
  if (r.type == 'INFRA') {
    cap = 500000;
    if (r.institution.type == 'SME') {
      rate = rate - 10;
    }
  }
  if (r.type == 'CONSORTIUM') {
    if (!r.partnerCount) {
      return 0;
    }
    if (r.partnerCount < 2) {
      return 0;
    }
    rate = 75;
    cap = 400000;
  }
  if (new Date(r.submissionDate) > new Date(r.deadline)) {
    if (r.type == 'RESEARCH' && r.waiver == true) {
      rate = rate - 10;
    } else {
      return 0;
    }
  }
  let amount = r.requestedBudget * rate / 100;
  if (amount > cap) {
    amount = cap;
  }
  return Math.round(amount);
}

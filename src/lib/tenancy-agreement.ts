/** Bump when agreement text changes so new applications must re-accept. */
export const TENANCY_AGREEMENT_VERSION = "2026-11-30";

export type TenancyAgreementSection = {
  title: string;
  paragraphs: string[];
};

export const TENANCY_AGREEMENT_TITLE =
  "Victorious Residence — Student Tenancy Agreement";

export const TENANCY_AGREEMENT_INTRO =
  "This draft agreement sets out the terms between Victorious Residence (“the Residence”) and the resident named on the booking application. By accepting, you confirm you have read and agree to these terms before paying a deposit or the full bed fee.";

export const TENANCY_AGREEMENT_SECTIONS: TenancyAgreementSection[] = [
  {
    title: "1. Booking and deposit",
    paragraphs: [
      "Selecting a room and bed creates an application only. The bed is not reserved until you submit proof of a non-refundable deposit of at least GHS 1,000 (or the full bed price, if you pay in full) and management records that proof.",
      "Deposits paid and accepted by the Residence are non-refundable, including if you later cancel, withdraw, or are rejected after payment, unless management agrees an exception offline in writing.",
      "The full bed price for your chosen room type is shown on your booking. Any balance after the deposit remains due under the Residence’s payment schedule.",
    ],
  },
  {
    title: "2. Allocation and occupation",
    paragraphs: [
      "Final bed allocation is subject to manager or admin approval after deposit proof is reviewed. Until approval, your application may remain pending.",
      "You may only occupy the assigned bed after approval. Subletting, swapping beds, or hosting another person as a long-term occupant without written permission is not allowed.",
    ],
  },
  {
    title: "3. House rules and conduct",
    paragraphs: [
      "Residents must keep shared and private spaces clean, respect quiet hours set by the Residence, and follow staff instructions on safety and access.",
      "Illegal activity, harassment, violence, theft, and wilful damage to property are grounds for immediate termination of residency and referral to authorities where appropriate.",
      "Cooking, appliances, and electrical use must follow hostel rules. Do not tamper with fire safety equipment or locks.",
    ],
  },
  {
    title: "4. Guests and visitors",
    paragraphs: [
      "Day visitors may be allowed under campus rules published by the Residence. Overnight guests require prior staff approval and may be refused.",
      "You are responsible for the behaviour of anyone you invite onto the premises.",
    ],
  },
  {
    title: "5. Damage, loss, and liability",
    paragraphs: [
      "You must report damage to your bed space, room, or shared facilities promptly. You may be charged for repair or replacement beyond fair wear and tear caused by you or your guests.",
      "The Residence is not liable for loss of personal belongings. Keep valuables secured and use locks provided.",
    ],
  },
  {
    title: "6. Cancellation, upgrade, and termination",
    paragraphs: [
      "You may withdraw an unpaid application before deposit proof is submitted. After deposit, cancellation releases the bed but does not create a right to a refund of accepted deposits.",
      "Staff may move you to another available bed (upgrade or change room) when inventory and pricing allow; any price difference will be reflected on your booking balance.",
      "The Residence may cancel or refuse an application, or end occupancy, for breach of these terms, unpaid balances, or operational necessity, with notice where reasonably practical.",
    ],
  },
  {
    title: "7. Data and communication",
    paragraphs: [
      "Contact details and documents you provide (including payment receipts and ID cards) are used to process your booking, occupancy, and related hostel operations.",
      "You agree that the Residence may email or message you about payments, approvals, and important hostel notices.",
    ],
  },
  {
    title: "8. Acknowledgement",
    paragraphs: [
      "This document is an operational draft for Victorious Residence applications. Management may update the text; new applications must accept the version in force at the time of acceptance.",
      "Accepting this agreement does not itself allocate a bed. Allocation follows deposit submission and staff approval as described above.",
    ],
  },
];

export function hasAcceptedCurrentAgreement(input: {
  agreementAcceptedAt: Date | null;
  agreementVersion: string | null;
}): boolean {
  return (
    input.agreementAcceptedAt != null &&
    input.agreementVersion === TENANCY_AGREEMENT_VERSION
  );
}

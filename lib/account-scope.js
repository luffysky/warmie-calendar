// Optional expected account is a consistency guard, never an authentication credential.
// Existing deployed clients without the header remain compatible.
export const accountHeader='X-TimeBox-Account';
export function accountMatches(req,user){const expected=req.headers.get(accountHeader);return expected===null||expected===user}

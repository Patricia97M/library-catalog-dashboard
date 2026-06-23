export interface TokenPayload {
  sub: string;
  email: string;
  role: string;
}

export interface TokenService {
  sign(payload: TokenPayload): string;
  verify(token: string): TokenPayload;
}

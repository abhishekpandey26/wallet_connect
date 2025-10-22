import {v4 as uuid} from 'uuid';

type LoginSuccess = {
  status: 'success';
  data: {
    id: string;
    walletAddress: string;
    name: string;
    token: string;
  };
};

type LoginNotFound = {
  status: 'not_found';
  message?: string;
};

type LoginError = {
  status: 'error';
  message: string;
};

export type LoginResponse = LoginSuccess | LoginNotFound | LoginError;

const mockUserDatabase: Record<
  string,
  {id: string; name: string; token: string}
> = {};

export async function mockLogin(walletAddress: string): Promise<LoginResponse> {
  await delay(500);
  const existingUser = mockUserDatabase[walletAddress];
  if (existingUser) {
    return {
      status: 'success',
      data: {
        id: existingUser.id,
        walletAddress,
        name: existingUser.name,
        token: existingUser.token,
      },
    };
  }

  return {
    status: 'not_found',
    message: 'User not found, registering new account.',
  };
}

export async function mockRegister(
  walletAddress: string,
): Promise<LoginResponse> {
  await delay(500);
  const id = uuid();
  const token = uuid();
  const name = `User-${walletAddress.slice(0, 6)}`;
  mockUserDatabase[walletAddress] = {id, name, token};
  return {
    status: 'success',
    data: {
      id,
      walletAddress,
      name,
      token,
    },
  };
}

function delay(ms: number) {
  return new Promise<void>(resolve => setTimeout(() => resolve(), ms));
}

export type CustomerAddress = {
  coordinate?: import('./catalog').Branch['coordinate'];
  id: string;
  label: string;
  recipientName?: string;
  phoneNumber?: string;
  city: string;
  area: string;
  street: string;
  floor?: string;
  building: string;
  apartment?: string;
  notes?: string;
  isDefault: boolean;
};

export type CustomerAddressInput = {
  coordinate?: CustomerAddress['coordinate'];
  label: string;
  city: string;
  area: string;
  street: string;
  building: string;
  floor?: string;
  apartment?: string;
  notes?: string;
  recipientName?: string;
  phoneNumber?: string;
  isDefault: boolean;
};

export type DeleteAddressResponse = {
  deleted: boolean;
  addresses: CustomerAddress[];
};

export type Customer = {
  id: string;
  name: string;
  phoneNumber: string;
  email: string;
  addresses: CustomerAddress[];
  createdAt: string;
};


export type RegisterRequest = {
  name: string;
  phoneNumber: string;
  email: string;
  password: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type UpdateProfileRequest = {
  name: string;
  phoneNumber: string;
  email: string;
};

export type ChangePasswordRequest = {
  currentPassword: string;
  newPassword: string;
};

export type ChangePasswordResponse = {
  passwordChanged: boolean;
};

export type AuthResponse = {
  accessToken: string;
  expiresIn: number;
  customer: Customer;
};

export type LogoutResponse = {
  loggedOut: boolean;
};

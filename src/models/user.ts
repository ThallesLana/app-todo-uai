export interface UserModel {
  _id: string
  googleId?: string
  email: string
  name: string
  role: string
  picture?: string
  createdAt: string
  lastLogin: string
}

export interface response {
  data: UserModel
  statusCode: number
  success: boolean
}
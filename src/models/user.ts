export interface IUserModel {
  _id: string
  googleId?: string
  email: string
  name: string
  role: string
  picture?: string
  createdAt: string
  lastLogin: string
}

export interface IResponse {
  data: IUserModel
  statusCode: number
  success: boolean
}
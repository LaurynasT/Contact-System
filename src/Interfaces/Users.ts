import type { Permission } from './Permissions'

export interface LoginResponse {
  token: string
  record: User
}

export interface User {
  id: string
  collectionId: string
  collectionName: string
  username: string
  verified: boolean
  emailVisibility: boolean
  email: string
  created: Date
  updated: Date
  name: string
  permissions_id: string
  avatar: string
  expand?: {
    permissions_id: Permission
  }
}

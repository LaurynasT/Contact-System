export interface Permission {
  id: string
  collectionId: string
  collectionName: string
  created: Date
  updated: Date
  edit_employees: boolean
  delete_employees: boolean
  edit_offices: boolean
  delete_offices: boolean
  edit_structure: boolean
  delete_structure: boolean
  read_permissions: boolean
  edit_permission: boolean
  delete_permissions: boolean
  edit_companies: boolean
  delete_companies: boolean
}

import type { Office } from './Offices'
import type { Structure } from './Structures'
export interface Contact {
  id: string
  name: string
  surname: string
  email: string
  position: string
  company_id: string
  phone_number: string
  office_id: string
  division_id: string
  department_id: string
  group_id: string
  photo?: string
  created: Date
  updated: Date
  expand?: {
    office_id?: Office
    company_id?: Structure
    department_id: Structure
    division_id: Structure
    group_id: Structure
  }
}
